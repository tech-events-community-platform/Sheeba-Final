import { useState, useEffect, useCallback } from 'react';
import { api } from '../../../services/api';
import type { ISponsorshipApplication, IContentModerationLog } from '../../../types/sponsorship';

export const extractDeckUrls = (pitchDeckUrl?: string): string[] => {
  if (!pitchDeckUrl) return [];
  return pitchDeckUrl
    .split(',')
    .map((u) => u.trim())
    .filter((u) => u.startsWith('http://') || u.startsWith('https://'));
};

export const useAdminModeration = () => {
  const [activeTab, setActiveTab] = useState<'events' | 'pitches' | 'history'>('events');
  const [toastMsg, setToastMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 5000);
  };

  const [events, setEvents] = useState<any[]>([]);
  const [eventsLoading, setEventsLoading] = useState<boolean>(true);
  const [eventStatusFilter, setEventStatusFilter] = useState<string>('ALL');
  const [eventSearch, setEventSearch] = useState<string>('');
  const [previewEvent, setPreviewEvent] = useState<any | null>(null);
  const [takedownEventTarget, setTakedownEventTarget] = useState<any | null>(null);
  const [eventTakedownReason, setEventTakedownReason] = useState<string>('');
  const [eventActionLoading, setEventActionLoading] = useState<boolean>(false);
  const [restoreEventTarget, setRestoreEventTarget] = useState<any | null>(null);
  const [eventRestoreReason, setEventRestoreReason] = useState<string>('');

  const [pitches, setPitches] = useState<ISponsorshipApplication[]>([]);
  const [pitchesLoading, setPitchesLoading] = useState<boolean>(true);
  const [pitchStatusFilter, setPitchStatusFilter] = useState<string>('ALL');
  const [pitchSearch, setPitchSearch] = useState<string>('');
  const [previewPitch, setPreviewPitch] = useState<ISponsorshipApplication | null>(null);
  const [copiedLinkIndex, setCopiedLinkIndex] = useState<number | null>(null);
  const [takedownPitchTarget, setTakedownPitchTarget] = useState<ISponsorshipApplication | null>(null);
  const [pitchTakedownReason, setPitchTakedownReason] = useState<string>('');
  const [pitchActionLoading, setPitchActionLoading] = useState<boolean>(false);
  const [restorePitchTarget, setRestorePitchTarget] = useState<ISponsorshipApplication | null>(null);
  const [pitchRestoreReason, setPitchRestoreReason] = useState<string>('');

  const [historyLogs, setHistoryLogs] = useState<IContentModerationLog[]>([]);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [historyFilter, setHistoryFilter] = useState<string>('ALL');

  const fetchEvents = useCallback(async () => {
    try {
      setEventsLoading(true);
      const res = await api.admin.getPublicizedEventsForModeration({
        status: eventStatusFilter,
        search: eventSearch.trim() || undefined,
        limit: 50,
      });
      setEvents(res.events || []);
    } catch (err: any) {
      console.error('Failed to load events for moderation:', err);
      showToast(err.message || 'Failed to load publicized events.', 'error');
    } finally {
      setEventsLoading(false);
    }
  }, [eventStatusFilter, eventSearch]);

  const fetchPitches = useCallback(async () => {
    try {
      setPitchesLoading(true);
      const res = await api.admin.getOrganizerPitchesForModeration({
        status: pitchStatusFilter,
        search: pitchSearch.trim() || undefined,
        limit: 50,
      });
      setPitches(res.pitches || []);
    } catch (err: any) {
      console.error('Failed to load pitches for moderation:', err);
      showToast(err.message || 'Failed to load organizer pitches.', 'error');
    } finally {
      setPitchesLoading(false);
    }
  }, [pitchStatusFilter, pitchSearch]);

  const fetchHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      const res = await api.admin.getContentModerationHistory({
        contentType: historyFilter === 'ALL' ? undefined : historyFilter,
        limit: 100,
      });
      setHistoryLogs(res || []);
    } catch (err: any) {
      console.error('Failed to load moderation history:', err);
      showToast(err.message || 'Failed to load moderation history.', 'error');
    } finally {
      setHistoryLoading(false);
    }
  }, [historyFilter]);

  useEffect(() => {
    if (activeTab === 'events') fetchEvents();
    else if (activeTab === 'pitches') fetchPitches();
    else if (activeTab === 'history') fetchHistory();
  }, [activeTab, eventStatusFilter, pitchStatusFilter, historyFilter]);

  const handleConfirmEventTakedown = async () => {
    if (!takedownEventTarget) return;
    if (!eventTakedownReason.trim() || eventTakedownReason.trim().length < 5) {
      showToast('A clear takedown reason (at least 5 characters) is required.', 'error');
      return;
    }
    try {
      setEventActionLoading(true);
      await api.admin.takedownEventPublicity(takedownEventTarget.id, eventTakedownReason.trim());
      showToast(`Event "${takedownEventTarget.title}" taken down from Community Discovery. Organizer notified.`);
      setTakedownEventTarget(null);
      setEventTakedownReason('');
      fetchEvents();
    } catch (err: any) {
      showToast(err.message || 'Failed to take down event from discovery.', 'error');
    } finally {
      setEventActionLoading(false);
    }
  };

  const handleConfirmEventRestore = async () => {
    if (!restoreEventTarget) return;
    try {
      setEventActionLoading(true);
      await api.admin.restoreEventPublicity(restoreEventTarget.id, eventRestoreReason.trim() || undefined);
      showToast(`Public discovery restored for "${restoreEventTarget.title}".`);
      setRestoreEventTarget(null);
      setEventRestoreReason('');
      fetchEvents();
    } catch (err: any) {
      showToast(err.message || 'Failed to restore event discovery.', 'error');
    } finally {
      setEventActionLoading(false);
    }
  };

  const handleConfirmPitchTakedown = async () => {
    if (!takedownPitchTarget) return;
    if (!pitchTakedownReason.trim() || pitchTakedownReason.trim().length < 5) {
      showToast('A clear reason (at least 5 characters) is required for pitch takedown.', 'error');
      return;
    }
    try {
      setPitchActionLoading(true);
      await api.admin.takedownOrganizerPitch(takedownPitchTarget.id, pitchTakedownReason.trim());
      showToast(`Sponsorship pitch "${takedownPitchTarget.event_title}" taken down. Organizer notified.`);
      setTakedownPitchTarget(null);
      setPitchTakedownReason('');
      fetchPitches();
    } catch (err: any) {
      showToast(err.message || 'Failed to take down pitch.', 'error');
    } finally {
      setPitchActionLoading(false);
    }
  };

  const handleConfirmPitchRestore = async () => {
    if (!restorePitchTarget) return;
    try {
      setPitchActionLoading(true);
      await api.admin.restoreOrganizerPitch(restorePitchTarget.id, pitchRestoreReason.trim() || undefined);
      showToast(`Sponsorship pitch "${restorePitchTarget.event_title}" reinstated to marketplace.`);
      setRestorePitchTarget(null);
      setPitchRestoreReason('');
      fetchPitches();
    } catch (err: any) {
      showToast(err.message || 'Failed to reinstate pitch.', 'error');
    } finally {
      setPitchActionLoading(false);
    }
  };

  const handleCopyLink = (url: string, index: number) => {
    navigator.clipboard.writeText(url);
    setCopiedLinkIndex(index);
    setTimeout(() => setCopiedLinkIndex(null), 2000);
  };

  return {
    activeTab, setActiveTab, toastMsg, events, eventsLoading, eventStatusFilter, setEventStatusFilter,
    eventSearch, setEventSearch, previewEvent, setPreviewEvent, takedownEventTarget, setTakedownEventTarget,
    eventTakedownReason, setEventTakedownReason, eventActionLoading, restoreEventTarget, setRestoreEventTarget,
    eventRestoreReason, setEventRestoreReason, pitches, pitchesLoading, pitchStatusFilter, setPitchStatusFilter,
    pitchSearch, setPitchSearch, previewPitch, setPreviewPitch, copiedLinkIndex, takedownPitchTarget,
    setTakedownPitchTarget, pitchTakedownReason, setPitchTakedownReason, pitchActionLoading, restorePitchTarget,
    setRestorePitchTarget, pitchRestoreReason, setPitchRestoreReason, historyLogs, historyLoading, historyFilter,
    setHistoryFilter, fetchEvents, fetchPitches, fetchHistory, handleConfirmEventTakedown,
    handleConfirmEventRestore, handleConfirmPitchTakedown, handleConfirmPitchRestore, handleCopyLink,
  };
};
