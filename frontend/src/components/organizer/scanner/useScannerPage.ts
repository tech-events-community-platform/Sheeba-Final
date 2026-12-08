import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import type { Event } from '../../../types/event';
import { extractTicketTokenOrCode, type SearchAttendeeItem, type VerifiedScannerResult } from './scannerTypes';
import { useScannerCameraAndAudio } from './useScannerCameraAndAudio';

export function useScannerPage(eventId?: string) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [activeTab, setActiveTab] = useState<'camera' | 'paste' | 'search'>('camera');
  const [manualCodeInput, setManualCodeInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchAttendeeItem[]>([]);
  const [isSearchingAttendees, setIsSearchingAttendees] = useState(false);
  const [verifiedResult, setVerifiedResult] = useState<VerifiedScannerResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [isUndoing, setIsUndoing] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);
  const [isVoidModalOpen, setIsVoidModalOpen] = useState(false);
  const [voidReason, setVoidReason] = useState('Accidental check-in scan');
  const audioRef = useRef<(type: 'success' | 'duplicate' | 'error') => void>(() => {});

  const handleVerify = useCallback(async (tokenOrCode: string) => {
    const cleanTarget = extractTicketTokenOrCode(tokenOrCode);
    if (!eventId || !cleanTarget) return;
    setIsVerifying(true); setErrorNotice(null); setSuccessNotice(null);
    try {
      const data = await api.checkin.verifyTicket(eventId, cleanTarget);
      setVerifiedResult(data);
      audioRef.current(data.canCheckIn ? 'success' : data.ticket?.status === 'CHECKED_IN' ? 'duplicate' : 'error');
    } catch (err: any) {
      audioRef.current('error');
      setErrorNotice(err.data?.message || err.message || 'Ticket verification failed.');
      setVerifiedResult(null);
    } finally { setIsVerifying(false); }
  }, [eventId]);

  const cam = useScannerCameraAndAudio(eventId, activeTab, handleVerify);
  useEffect(() => { audioRef.current = cam.playAudioFeedback; }, [cam.playAudioFeedback]);

  useEffect(() => {
    if (!eventId) return;
    api.events.getById(eventId).then((ev) => setEvent(ev || null)).catch((err) => console.error('Failed to load event details:', err));
  }, [eventId]);

  useEffect(() => {
    if (activeTab !== 'search' || !searchQuery.trim() || !eventId) { setSearchResults([]); return; }
    const timer = setTimeout(async () => {
      setIsSearchingAttendees(true);
      try { setSearchResults(await api.checkin.searchAttendees(eventId, searchQuery)); }
      catch (err) { console.error('Failed to search attendees:', err); }
      finally { setIsSearchingAttendees(false); }
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery, activeTab, eventId]);

  const handleConfirmCheckIn = async () => {
    if (!verifiedResult || !eventId) return;
    setIsCheckingIn(true); setErrorNotice(null); setSuccessNotice(null);
    try {
      const res = await api.checkin.markAttended({ eventId, attendeeId: verifiedResult.attendee.id });
      cam.playAudioFeedback('success');
      setSuccessNotice(`Check-in confirmed! Attended badge awarded to ${verifiedResult.attendee.name}.`);
      const now = new Date();
      setVerifiedResult((prev) => prev ? {
        ...prev,
        ticket: { ...prev.ticket, status: 'CHECKED_IN', rawStatus: 'CHECKED_IN' },
        checkIn: { id: res.checkInId || res.data?.checkInId || 'ci-new', approvedAt: now.toISOString(), approvedBy: user?.name || 'Organizer' },
        hasAttendedBadge: true, canCheckIn: false, canUndo: true,
      } : null);
      if (event) setEvent({ ...event, checkedInCount: (event.checkedInCount || 0) + 1 });
      const targetAttendeeId = verifiedResult.attendee.id;
      setTimeout(() => { navigate(`/profile/${targetAttendeeId}`); }, 900);
    } catch (err: any) {
      cam.playAudioFeedback('error');
      setErrorNotice(err.data?.message || err.message || 'Failed to complete check-in.');
    } finally { setIsCheckingIn(false); }
  };

  const handleConfirmSoftVoid = async () => {
    if (!verifiedResult || !eventId) return;
    setIsUndoing(true); setErrorNotice(null); setSuccessNotice(null);
    try {
      await api.checkin.undo({ eventId, attendeeId: verifiedResult.attendee.id, reason: voidReason });
      cam.playAudioFeedback('success');
      setSuccessNotice(`Check-in soft-voided for ${verifiedResult.attendee.name}. Ticket status reset to ISSUED.`);
      setIsVoidModalOpen(false);
      setVerifiedResult((prev) => prev ? {
        ...prev,
        ticket: { ...prev.ticket, status: 'ISSUED', rawStatus: 'ISSUED' },
        checkIn: null, hasAttendedBadge: false, canCheckIn: !prev.isExpired && !prev.isCancelled, canUndo: false,
      } : null);
      if (event && (event.checkedInCount || 0) > 0) setEvent({ ...event, checkedInCount: (event.checkedInCount || 1) - 1 });
    } catch (err: any) {
      cam.playAudioFeedback('error');
      setErrorNotice(err.data?.message || err.message || 'Failed to undo check-in.');
    } finally { setIsUndoing(false); }
  };

  const handleResetForNext = () => {
    setVerifiedResult(null); setErrorNotice(null); setSuccessNotice(null); setManualCodeInput(''); cam.clearLastToken();
  };

  return {
    event, activeTab, setActiveTab, manualCodeInput, setManualCodeInput, searchQuery, setSearchQuery,
    searchResults, isSearchingAttendees, verifiedResult, isVerifying, isCheckingIn, isUndoing,
    errorNotice, setErrorNotice, successNotice, isVoidModalOpen, setIsVoidModalOpen, voidReason, setVoidReason,
    handleVerify, handleConfirmCheckIn, handleConfirmSoftVoid, handleResetForNext, ...cam,
  };
}
