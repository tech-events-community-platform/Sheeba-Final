import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import { useAuth } from '../../../context/AuthContext';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem } from '../../../types/attendance';

export function useCheckInPage(id?: string) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>(id || '');
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null);
  const [roster, setRoster] = useState<AttendeeRosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [actionInProgressId, setActionInProgressId] = useState<string | null>(null);
  const [lastActionToast, setLastActionToast] = useState<{
    type: 'checkin' | 'undo' | 'registered'; name: string; attendeeId: string;
  } | null>(null);
  const [noteModalAttendee, setNoteModalAttendee] = useState<AttendeeRosterItem | null>(null);
  const [organizerNoteInput, setOrganizerNoteInput] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [isSubmittingNote, setIsSubmittingNote] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const loadEvents = async () => {
      setLoading(true);
      try {
        const evts = await api.events.getAll(user?.id);
        const myEvents = user?.role === 'ADMIN' ? evts : evts.filter((e) => e.organizerId === user?.id || !user?.id);
        setEvents(myEvents);
        if (id) setSelectedEventId(id);
        else if (myEvents.length > 0) {
          const ongoing = myEvents.find((e) => api.getEventTimeStatus(e) === 'ongoing');
          if (ongoing) setSelectedEventId(ongoing.id);
          else {
            const upcoming = myEvents.filter((e) => api.getEventTimeStatus(e) === 'upcoming').sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setSelectedEventId(upcoming.length > 0 ? upcoming[0].id : myEvents[0].id);
          }
        }
      } catch (err) { console.error('Failed to load events for check-in:', err); }
      finally { setLoading(false); }
    };
    loadEvents();
  }, [id, user?.id, user?.role]);

  const loadRoster = async (eventId: string) => {
    if (!eventId) return;
    try {
      setCurrentEvent((await api.events.getById(eventId)) || null);
      setRoster(await api.roster.getByEventId(eventId));
    } catch (err) { console.error('Failed to load roster:', err); }
  };

  useEffect(() => {
    if (selectedEventId) loadRoster(selectedEventId);
  }, [selectedEventId]);

  const handleSelectEvent = (eventId: string) => {
    setSelectedEventId(eventId);
    navigate(`/organizer/check-in/${eventId}`);
    setSearchQuery('');
    searchInputRef.current?.focus();
  };

  const handleMarkAttended = async (attendee: AttendeeRosterItem, note?: string) => {
    if (!selectedEventId) return;
    const attId = attendee.attendeeId || attendee.id;
    setActionInProgressId(attId);
    setRoster((prev) => prev.map((r) => (r.id === attendee.id || r.attendeeId === attendee.attendeeId ? {
      ...r, status: 'Checked in',
      checkInTime: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ' EAT',
      badges: r.badges?.includes('attended') ? r.badges : [...(r.badges || []), 'attended'],
    } : r)));
    try {
      await api.checkIn.markAttended({ eventId: selectedEventId, attendeeId: attId, notes: note });
      setLastActionToast({ type: 'checkin', name: attendee.name, attendeeId: attId });
      setTimeout(() => setLastActionToast(null), 5000);
    } catch (err: any) {
      console.error('Mark attended error:', err);
      alert(err.message || 'Failed to mark attended. Reverting.');
      loadRoster(selectedEventId);
    } finally { setActionInProgressId(null); }
  };

  const handleUndoCheckIn = async (attendee: AttendeeRosterItem) => {
    if (!selectedEventId) return;
    const attId = attendee.attendeeId || attendee.id;
    setActionInProgressId(attId);
    setRoster((prev) => prev.map((r) => (r.id === attendee.id || r.attendeeId === attendee.attendeeId ? {
      ...r, status: 'Registered', checkInTime: undefined, badges: (r.badges || []).filter((b) => b !== 'attended'),
    } : r)));
    try {
      await api.checkIn.undo({ eventId: selectedEventId, attendeeId: attId });
      setLastActionToast({ type: 'undo', name: attendee.name, attendeeId: attId });
      setTimeout(() => setLastActionToast(null), 5000);
    } catch (err: any) {
      console.error('Undo error:', err);
      alert(err.message || 'Failed to undo check-in.');
      loadRoster(selectedEventId);
    } finally { setActionInProgressId(null); }
  };

  const filteredRoster = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return q ? roster.filter((r) => r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q) || (r.registrationId && r.registrationId.toLowerCase().includes(q))) : roster;
  }, [roster, searchQuery]);

  const checkedInCount = roster.filter((r) => r.status === 'Checked in' || r.badges?.includes('attended')).length;

  return {
    events, selectedEventId, currentEvent, loading, searchQuery, setSearchQuery, searchInputRef,
    isAddModalOpen, setIsAddModalOpen, actionInProgressId, lastActionToast, setLastActionToast,
    noteModalAttendee, setNoteModalAttendee, organizerNoteInput, setOrganizerNoteInput, noteError, setNoteError,
    isSubmittingNote, setIsSubmittingNote, handleSelectEvent, loadRoster, handleMarkAttended, handleUndoCheckIn,
    filteredRoster, checkedInCount, totalCount: roster.length,
  };
}
