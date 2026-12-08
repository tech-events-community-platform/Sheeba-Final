import { useEffect, useRef, useState } from 'react';
import { api } from '../../../services/api';
import type {
  ISponsorCheckedInAttendeeItem,
  ISponsorEventItem,
  ISponsorQuestionnaire,
} from '../../../types/sponsorship';

export function useSponsorReports() {
  const [events, setEvents] = useState<ISponsorEventItem[]>([]);
  const [selectedDealId, setSelectedDealId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);

  const [attendees, setAttendees] = useState<ISponsorCheckedInAttendeeItem[]>([]);
  const [questionnaire, setQuestionnaire] = useState<ISponsorQuestionnaire | null>(null);
  const [attendeeSearch, setAttendeeSearch] = useState('');

  const [selectedAttendeeForRecording, setSelectedAttendeeForRecording] =
    useState<ISponsorCheckedInAttendeeItem | null>(null);
  const [isRecordModalOpen, setIsRecordModalOpen] = useState(false);
  const [isQuestionnaireBuilderOpen, setIsQuestionnaireBuilderOpen] = useState(false);

  const reportContainerRef = useRef<HTMLDivElement>(null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const allEvents = await api.sponsorship.getSponsorMyEvents();
      const activeEvents = allEvents.filter(
        (e) => e.deal_status === 'DEAL_ACCEPTED' || e.allow_attendee_sharing
      );
      setEvents(activeEvents.length > 0 ? activeEvents : allEvents);

      if (activeEvents.length > 0) {
        setSelectedDealId(activeEvents[0].deal_id);
      } else if (allEvents.length > 0) {
        setSelectedDealId(allEvents[0].deal_id);
      }
    } catch (err: any) {
      console.error('Failed to load sponsor events for reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEventReport = async (dealId: string) => {
    if (!dealId) {
      setAttendees([]);
      setQuestionnaire(null);
      return;
    }

    setReportLoading(true);
    try {
      const [attendeesRes, qRes] = await Promise.allSettled([
        api.sponsorship.getSponsorCheckedInAttendees(dealId),
        api.sponsorship.getSponsorQuestionnaire(dealId),
      ]);

      setAttendees(attendeesRes.status === 'fulfilled' ? attendeesRes.value.attendees || [] : []);
      setQuestionnaire(qRes.status === 'fulfilled' ? qRes.value : null);
    } catch (err: any) {
      console.warn('Error loading event report details:', err);
    } finally {
      setReportLoading(false);
    }
  };

  useEffect(() => {
    if (selectedDealId) {
      loadEventReport(selectedDealId);
    }
  }, [selectedDealId]);

  const selectedEvent = events.find((e) => e.deal_id === selectedDealId);

  const handlePrintPDF = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!selectedEvent || attendees.length === 0) return;
    const headers = ['Attendee Name', 'Check-In Timestamp', 'Record Status'];
    const rows = attendees.map((a) => [
      `"${a.attendee_name.replace(/"/g, '""')}"`,
      `"${a.checked_in_at ? new Date(a.checked_in_at).toLocaleString() : ''}"`,
      `"${a.is_recorded || a.record_status === 'RECORDED' ? 'Recorded' : 'Not Recorded'}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `${selectedEvent.event_title.replace(/\s+/g, '_')}_Attendees_Report.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const markAttendeeRecorded = (attendeeId: string) => {
    setAttendees((prev) =>
      prev.map((a) =>
        a.attendee_id === attendeeId ? { ...a, is_recorded: true, record_status: 'RECORDED' } : a
      )
    );
  };

  const recordedCount = attendees.filter(
    (a) => a.is_recorded || a.record_status === 'RECORDED'
  ).length;
  const filteredAttendees = attendees.filter((a) =>
    a.attendee_name.toLowerCase().includes(attendeeSearch.toLowerCase().trim())
  );

  return {
    events,
    selectedDealId,
    setSelectedDealId,
    loading,
    reportLoading,
    attendees,
    questionnaire,
    attendeeSearch,
    setAttendeeSearch,
    selectedAttendeeForRecording,
    setSelectedAttendeeForRecording,
    isRecordModalOpen,
    setIsRecordModalOpen,
    isQuestionnaireBuilderOpen,
    setIsQuestionnaireBuilderOpen,
    reportContainerRef,
    selectedEvent,
    recordedCount,
    filteredAttendees,
    loadEventReport,
    handlePrintPDF,
    handleExportCSV,
    markAttendeeRecorded,
  };
}
