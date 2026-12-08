import { useCallback, useEffect, useState } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { AssignedScannerEvent } from '../../types/event';
import {
  extractTicketTokenOrCode,
  playScannerAudioFeedback,
  type ScannerAttendanceData,
  type VerifiedScannerResult,
} from './scannerUtils';

export function useScannerPortal() {
  const { user } = useAuth();
  const [assignedEvents, setAssignedEvents] = useState<AssignedScannerEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [activeTab, setActiveTab] = useState<'camera' | 'paste' | 'history'>('camera');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [manualCodeInput, setManualCodeInput] = useState('');
  const [verifiedResult, setVerifiedResult] = useState<VerifiedScannerResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isUndoing, setIsUndoing] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [isUndoModalOpen, setIsUndoModalOpen] = useState(false);
  const [undoReason, setUndoReason] = useState('Accidental check-in scan');
  const [attendanceData, setAttendanceData] = useState<ScannerAttendanceData | null>(null);
  const [historySearch, setHistorySearch] = useState('');

  const selectedEvent = assignedEvents.find((e) => e.id === selectedEventId);

  const loadMyEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    try {
      const events: AssignedScannerEvent[] = await api.scanners.getMyAssignedEvents();
      setAssignedEvents(events || []);
      if (events && events.length > 0) {
        const todayEvt = events.find((e) => e.isEventToday);
        setSelectedEventId(todayEvt ? todayEvt.id : events[0].id);
      }
    } catch (err) {
      console.error('Failed to load assigned scanner events:', err);
    } finally {
      setIsLoadingEvents(false);
    }
  }, []);

  useEffect(() => { loadMyEvents(); }, [loadMyEvents]);

  const loadAttendance = useCallback(async (eventId: string) => {
    if (!eventId) return;
    try {
      setAttendanceData(await api.scanners.getScannerEventAttendance(eventId));
    } catch (err) {
      console.error('Failed to load attendance:', err);
    }
  }, []);

  useEffect(() => {
    if (selectedEventId) {
      loadAttendance(selectedEventId);
      setVerifiedResult(null);
      setErrorNotice(null);
      setSuccessNotice(null);
    }
  }, [selectedEventId, loadAttendance]);

  const handleVerify = useCallback(
    async (tokenOrCode: string) => {
      const cleanTarget = extractTicketTokenOrCode(tokenOrCode);
      if (!selectedEventId || !cleanTarget) return;
      setIsVerifying(true);
      setErrorNotice(null);
      setSuccessNotice(null);
      try {
        const data = await api.checkIn.verifyTicket(selectedEventId, cleanTarget);
        setVerifiedResult(data);
        if (data.canCheckIn) playScannerAudioFeedback('success', soundEnabled);
        else if (data.ticket?.status === 'CHECKED_IN') playScannerAudioFeedback('duplicate', soundEnabled);
        else playScannerAudioFeedback('error', soundEnabled);
      } catch (err: any) {
        playScannerAudioFeedback('error', soundEnabled);
        setErrorNotice(err?.message || 'Invalid or unrecognizable ticket code.');
        setVerifiedResult(null);
      } finally {
        setIsVerifying(false);
      }
    },
    [selectedEventId, soundEnabled]
  );

  const handleCheckIn = async () => {
    if (!selectedEventId || !verifiedResult?.attendee?.id) return;
    setIsCheckingIn(true);
    setErrorNotice(null);
    try {
      const res = await api.checkIn.markAttended({ eventId: selectedEventId, attendeeId: verifiedResult.attendee.id });
      playScannerAudioFeedback('success', soundEnabled);
      setSuccessNotice(`Checked in ${verifiedResult.attendee.name}!`);
      setVerifiedResult((prev) =>
        prev
          ? {
              ...prev, canCheckIn: false, canUndo: true, hasAttendedBadge: true,
              ticket: { ...prev.ticket, status: 'CHECKED_IN' },
              checkIn: { id: (res as any)?.checkInId || (res as any)?.checkIn?.id || `ci_${Date.now()}`, approvedAt: new Date().toISOString(), approvedBy: user?.name || 'Gate Scanner' },
            }
          : null
      );
      setAssignedEvents((prev) => prev.map((e) => (e.id === selectedEventId ? { ...e, myScannedCount: e.myScannedCount + 1 } : e)));
      loadAttendance(selectedEventId);
    } catch (err: any) {
      playScannerAudioFeedback('error', soundEnabled);
      setErrorNotice(err?.message || 'Check-in failed. Please try again.');
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleUndoCheckIn = async () => {
    if (!selectedEventId || !verifiedResult?.attendee?.id) return;
    setIsUndoing(true);
    setErrorNotice(null);
    try {
      await api.checkIn.undo({ eventId: selectedEventId, attendeeId: verifiedResult.attendee.id, reason: undoReason });
      playScannerAudioFeedback('success', soundEnabled);
      setSuccessNotice(`Reverted check-in for ${verifiedResult.attendee.name}.`);
      setIsUndoModalOpen(false);
      setVerifiedResult((prev) =>
        prev ? { ...prev, canCheckIn: true, canUndo: false, hasAttendedBadge: false, ticket: { ...prev.ticket, status: 'ISSUED' }, checkIn: null } : null
      );
      setAssignedEvents((prev) =>
        prev.map((e) => (e.id === selectedEventId ? { ...e, myScannedCount: Math.max(0, e.myScannedCount - 1) } : e))
      );
      loadAttendance(selectedEventId);
    } catch (err: any) {
      playScannerAudioFeedback('error', soundEnabled);
      setErrorNotice(err?.message || 'Failed to undo check-in.');
    } finally {
      setIsUndoing(false);
    }
  };

  const filteredHistory = (attendanceData?.attendees || []).filter((att) => {
    if (!historySearch.trim()) return true;
    const q = historySearch.toLowerCase();
    return att.attendeeName.toLowerCase().includes(q) || Boolean(att.ticketCode?.toLowerCase().includes(q)) || Boolean(att.attendeeEmail?.toLowerCase().includes(q));
  });

  return {
    assignedEvents, selectedEventId, setSelectedEventId, selectedEvent, isLoadingEvents,
    activeTab, setActiveTab, soundEnabled, setSoundEnabled, manualCodeInput, setManualCodeInput,
    verifiedResult, isVerifying, isCheckingIn, isUndoing, errorNotice, successNotice,
    isUndoModalOpen, setIsUndoModalOpen, undoReason, setUndoReason, attendanceData,
    historySearch, setHistorySearch, filteredHistory, loadMyEvents, handleVerify,
    handleCheckIn, handleUndoCheckIn,
  };
}
