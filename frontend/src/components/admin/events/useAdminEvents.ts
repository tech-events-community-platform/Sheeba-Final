import { useState, useEffect, useCallback, useMemo } from 'react';
import { api } from '../../../services/api';
import type { Event } from '../../../types/event';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

export const useAdminEvents = () => {
  const [activeTab, setActiveTab] = useState<'events' | 'pitches'>('events');
  const [events, setEvents] = useState<Event[]>([]);
  const [pitches, setPitches] = useState<ISponsorshipApplication[]>([]);
  const [eventsLoading, setEventsLoading] = useState(true);
  const [pitchesLoading, setPitchesLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [pitchCategoryFilter, setPitchCategoryFilter] = useState<string>('All');

  const [pitchToTakeDown, setPitchToTakeDown] = useState<ISponsorshipApplication | null>(null);
  const [takingDown, setTakingDown] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const fetchEvents = useCallback(async () => {
    try {
      setEventsLoading(true);
      const data = await api.events.getAll();
      setEvents(data);
    } catch (err) {
      console.error('Failed to load platform events:', err);
    } finally {
      setEventsLoading(false);
    }
  }, []);

  const fetchPitches = useCallback(async () => {
    try {
      setPitchesLoading(true);
      const data = await api.admin.getSponsorshipPitches();
      setPitches(data || []);
    } catch (err) {
      console.error('Failed to load sponsorship pitches:', err);
    } finally {
      setPitchesLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEvents();
    fetchPitches();
  }, [fetchEvents, fetchPitches]);

  const handleConfirmTakeDown = async () => {
    if (!pitchToTakeDown) return;
    try {
      setTakingDown(true);
      await api.admin.takeDownSponsorshipPitch(pitchToTakeDown.id);
      setPitches((prev) => prev.filter((p) => p.id !== pitchToTakeDown.id));
      setFeedbackMessage(`Sponsorship pitch "${pitchToTakeDown.event_title}" was successfully taken down.`);
      setPitchToTakeDown(null);
      setTimeout(() => setFeedbackMessage(null), 5000);
    } catch (err: any) {
      alert(err.message || 'Failed to take down sponsorship pitch.');
    } finally {
      setTakingDown(false);
    }
  };

  const filteredEvents = useMemo(
    () =>
      events.filter((evt) => {
        const matchesStatus =
          statusFilter === 'All'
            ? true
            : statusFilter === 'Public Discovery'
            ? Boolean(evt.isPublicized)
            : evt.status === statusFilter;
        const matchesSearch =
          evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          evt.organizerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          evt.location.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesStatus && matchesSearch;
      }),
    [events, statusFilter, searchQuery]
  );

  const filteredPitches = useMemo(
    () =>
      pitches.filter((pitch) => {
        const matchesCategory = pitchCategoryFilter === 'All' || pitch.category === pitchCategoryFilter;
        const q = searchQuery.toLowerCase().trim();
        const matchesSearch =
          !q ||
          pitch.event_title.toLowerCase().includes(q) ||
          (pitch.organizer_name && pitch.organizer_name.toLowerCase().includes(q)) ||
          (pitch.organizer_organization && pitch.organizer_organization.toLowerCase().includes(q)) ||
          (pitch.location && pitch.location.toLowerCase().includes(q)) ||
          (pitch.category && pitch.category.toLowerCase().includes(q));
        return matchesCategory && matchesSearch;
      }),
    [pitches, pitchCategoryFilter, searchQuery]
  );

  const uniquePitchCategories = useMemo(
    () => Array.from(new Set(pitches.map((p) => p.category).filter(Boolean))),
    [pitches]
  );

  return {
    activeTab, setActiveTab, events, eventsLoading, pitches, pitchesLoading, searchQuery, setSearchQuery,
    statusFilter, setStatusFilter, pitchCategoryFilter, setPitchCategoryFilter, pitchToTakeDown,
    setPitchToTakeDown, takingDown, feedbackMessage, setFeedbackMessage, fetchPitches,
    handleConfirmTakeDown, filteredEvents, filteredPitches, uniquePitchCategories,
  };
};
