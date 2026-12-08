import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem, BadgeCode } from '../../../types/attendance';
import { validateForm } from '../../../utils/validation';
import { awardBadgeFormSchema, bulkAwardBadgeFormSchema } from '../../../schemas/badge.schema';

export function useBadgesPage(id?: string) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState(id || '');
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null);
  const [attendedAttendees, setAttendedAttendees] = useState<AttendeeRosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'needs-participant' | 'needs-winner' | 'needs-speaker'>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'single' | 'bulk'>('single');
  const [targetAttendee, setTargetAttendee] = useState<AttendeeRosterItem | null>(null);
  const [selectedBadgeCode, setSelectedBadgeCode] = useState<BadgeCode>('participant');
  const [organizerNote, setOrganizerNote] = useState('');
  const [isSubmittingAward, setIsSubmittingAward] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const evts = await api.events.getAll(user?.id);
        const myEvents = user?.role === 'ADMIN' ? evts : evts.filter((e) => e.organizerId === user?.id || !user?.id);
        const rank = { ongoing: 1, upcoming: 2, past: 3 };
        const sorted = [...myEvents].sort((a, b) => {
          const sA = api.getEventTimeStatus(a), sB = api.getEventTimeStatus(b);
          if (rank[sA] !== rank[sB]) return rank[sA] - rank[sB];
          const dA = new Date(a.date).getTime(), dB = new Date(b.date).getTime();
          return sA === 'past' ? dB - dA : dA - dB;
        });
        setEvents(sorted);
        if (id) setSelectedEventId(id);
        else if (sorted.length > 0) setSelectedEventId(sorted[0].id);
      } catch (err) { console.error('Failed to load events:', err); }
      finally { setLoading(false); }
    };
    fetchEvents();
  }, [id, user?.id, user?.role]);

  const loadAttendedHolders = async (eventId: string) => {
    if (!eventId) return;
    setLoading(true);
    try {
      setCurrentEvent((await api.events.getById(eventId)) || null);
      setAttendedAttendees(await api.badges.getAttendedHolders(eventId));
      setSelectedIds([]);
    } catch (err) { console.error('Failed to load attended holders:', err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (selectedEventId) loadAttendedHolders(selectedEventId);
  }, [selectedEventId]);

  const filteredHolders = useMemo(() => {
    let list = attendedAttendees;
    if (badgeFilter === 'needs-participant') list = list.filter((a) => !(a.badges || []).includes('participant'));
    else if (badgeFilter === 'needs-winner') list = list.filter((a) => !(a.badges || []).includes('winner'));
    else if (badgeFilter === 'needs-speaker') list = list.filter((a) => !(a.badges || []).includes('speaker'));
    const q = searchQuery.toLowerCase().trim();
    return q ? list.filter((a) => a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)) : list;
  }, [attendedAttendees, badgeFilter, searchQuery]);

  const isAllFilteredSelected = filteredHolders.length > 0 && filteredHolders.every((h) => selectedIds.includes(h.attendeeId || h.id));
  const isAllTotalSelected = attendedAttendees.length > 0 && selectedIds.length === attendedAttendees.length;
  const isPartiallySelected = selectedIds.length > 0 && !isAllFilteredSelected;

  const toggleSelectAllFiltered = () => {
    const filteredIds = filteredHolders.map((h) => h.attendeeId || h.id);
    if (isAllFilteredSelected) {
      const s = new Set(filteredIds);
      setSelectedIds((p) => p.filter((x) => !s.has(x)));
    } else {
      setSelectedIds((p) => Array.from(new Set([...p, ...filteredIds])));
    }
  };

  const openSingleAwardModal = (attendee: AttendeeRosterItem) => {
    setModalError(null); setOrganizerNote(''); setTargetAttendee(attendee); setModalMode('single');
    const held = attendee.badges || [];
    setSelectedBadgeCode(!held.includes('participant') ? 'participant' : !held.includes('winner') ? 'winner' : !held.includes('speaker') ? 'speaker' : 'participant');
    setIsModalOpen(true);
  };

  const openBulkAwardModal = () => {
    if (!selectedIds.length) return;
    setModalError(null); setOrganizerNote(''); setTargetAttendee(null); setModalMode('bulk');
    setSelectedBadgeCode('participant'); setIsModalOpen(true);
  };

  const handleConfirmAward = async () => {
    if (modalMode === 'single') {
      const v = validateForm(awardBadgeFormSchema, { eventId: selectedEventId, attendeeId: targetAttendee?.attendeeId || targetAttendee?.id || '', selectedBadgeCode, notes: organizerNote.trim() || undefined });
      if (!v.success) { setModalError(v.error || 'Please select an event, attendee, and badge type.'); return; }
    } else {
      const v = validateForm(bulkAwardBadgeFormSchema, { eventId: selectedEventId, selectedIds, selectedBadgeCode, notes: organizerNote.trim() || undefined });
      if (!v.success) { setModalError(v.error || 'Please select attendees and badge type.'); return; }
    }
    setIsSubmittingAward(true); setModalError(null);
    try {
      if (modalMode === 'single' && targetAttendee) {
        await api.badges.awardBadge({ eventId: selectedEventId, attendeeId: targetAttendee.attendeeId || targetAttendee.id, badgeCode: selectedBadgeCode, notes: organizerNote.trim() || undefined });
        setSuccessToast(`Awarded "${selectedBadgeCode.toUpperCase()}" badge to ${targetAttendee.name}.`);
      } else if (modalMode === 'bulk') {
        const res = await api.badges.bulkAwardBadges({ eventId: selectedEventId, attendeeRosterIds: selectedIds, badgeCode: selectedBadgeCode, awardedByOrganizerId: user?.id || 'current', notes: organizerNote.trim() || undefined });
        setSuccessToast(`Successfully approved "${selectedBadgeCode.toUpperCase()}" badge for ${res?.awardedCount ?? selectedIds.length} attendee(s)!`);
        setSelectedIds([]);
      }
      setIsModalOpen(false);
      await loadAttendedHolders(selectedEventId);
      setTimeout(() => setSuccessToast(null), 5000);
    } catch (err: any) { setModalError(err.message || 'Failed to award badge.'); }
    finally { setIsSubmittingAward(false); }
  };

  const selectedAttendeesList = useMemo(
    () => (modalMode === 'single' && targetAttendee ? [targetAttendee] : attendedAttendees.filter((a) => selectedIds.includes(a.attendeeId || a.id))),
    [modalMode, targetAttendee, attendedAttendees, selectedIds],
  );

  return {
    events, selectedEventId, handleSelectEvent: (evId: string) => { setSelectedEventId(evId); navigate(`/organizer/badges/${evId}`); },
    currentEvent, attendedAttendees, filteredHolders, loading, searchQuery, setSearchQuery,
    badgeFilter, setBadgeFilter, selectedIds, isAllFilteredSelected, isAllTotalSelected, isPartiallySelected,
    toggleSelectAttendee: (attId: string) => setSelectedIds((p) => (p.includes(attId) ? p.filter((x) => x !== attId) : [...p, attId])),
    toggleSelectAllFiltered, handleSelectAllTotalUsers: () => setSelectedIds(attendedAttendees.map((h) => h.attendeeId || h.id)),
    handleDeselectAll: () => setSelectedIds([]),
    isModalOpen, setIsModalOpen, modalMode, targetAttendee, selectedBadgeCode, setSelectedBadgeCode,
    organizerNote, setOrganizerNote, isSubmittingAward, modalError, successToast, setSuccessToast,
    openSingleAwardModal, openBulkAwardModal, handleConfirmAward, selectedAttendeesList,
  };
}
