import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import type {
  ISponsorCheckedInAttendeeItem,
  ISponsorEventItem,
} from '../../../types/sponsorship';

export function useCheckedInAttendeesModal(
  isOpen: boolean,
  eventItem: ISponsorEventItem | null,
  onClose: () => void
) {
  const [attendees, setAttendees] = useState<ISponsorCheckedInAttendeeItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [selectedAttendeeForRecording, setSelectedAttendeeForRecording] =
    useState<ISponsorCheckedInAttendeeItem | null>(null);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isQuestionnaireBuilderOpen, setIsQuestionnaireBuilderOpen] = useState(false);

  const loadAttendees = async (isManualRefresh = false) => {
    if (!eventItem) return;
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const data = await api.sponsorship.getSponsorCheckedInAttendees(eventItem.deal_id);
      setAttendees(data.attendees || []);
    } catch (err: any) {
      setError(
        err.message ||
          'Failed to load checked-in attendees. Please verify attendee-sharing permissions with the organizer.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (isOpen && eventItem) {
      loadAttendees();
      setSearchTerm('');
    } else {
      setAttendees([]);
      setError(null);
    }
  }, [isOpen, eventItem?.deal_id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const markRecorded = (attendeeId: string) => {
    setAttendees((prev) =>
      prev.map((a) =>
        a.attendee_id === attendeeId ? { ...a, is_recorded: true, record_status: 'RECORDED' } : a
      )
    );
  };

  const filteredAttendees = attendees.filter((a) =>
    a.attendee_name.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return {
    attendees,
    filteredAttendees,
    loading,
    refreshing,
    error,
    searchTerm,
    setSearchTerm,
    selectedAttendeeForRecording,
    setSelectedAttendeeForRecording,
    isRecordModalOpen,
    setIsRecordModalOpen,
    isQuestionnaireBuilderOpen,
    setIsQuestionnaireBuilderOpen,
    loadAttendees,
    markRecorded,
  };
}
