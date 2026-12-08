import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import type { ISponsorEventItem } from '../../../types/sponsorship';

export type SponsorEventStatusFilter = 'INTERESTED' | 'DEAL_ACCEPTED' | 'DECLINED';

const isAccepted = (st?: string) => st === 'DEAL_ACCEPTED' || st === 'APPROVED';
const isInterested = (st?: string) => st === 'INTERESTED' || st === 'PENDING';
const isDeclined = (st?: string) => st === 'DECLINED' || st === 'REJECTED' || st === 'WITHDRAWN';

export function useSponsorEvents() {
  const [events, setEvents] = useState<ISponsorEventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState<SponsorEventStatusFilter>('INTERESTED');
  const [search, setSearch] = useState('');
  const [selectedEventForAttendees, setSelectedEventForAttendees] =
    useState<ISponsorEventItem | null>(null);
  const [isAttendeesModalOpen, setIsAttendeesModalOpen] = useState(false);
  const [selectedEventForQuestionnaire, setSelectedEventForQuestionnaire] =
    useState<ISponsorEventItem | null>(null);
  const [isQuestionnaireOpen, setIsQuestionnaireOpen] = useState(false);
  const [actionLoadingDealId, setActionLoadingDealId] = useState<string | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [eventToWithdraw, setEventToWithdraw] = useState<ISponsorEventItem | null>(null);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const loadEvents = async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await api.sponsorship.getSponsorMyEvents(isManualRefresh);
      setEvents(data || []);
      if (isManualRefresh) {
        setFeedbackMessage('Events list refreshed successfully.');
        setTimeout(() => setFeedbackMessage(null), 3500);
      }
    } catch (err: any) {
      console.error('Failed to load sponsor events:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const confirmWithdraw = async () => {
    if (!eventToWithdraw) return;
    try {
      setIsWithdrawing(true);
      await api.sponsorship.withdrawDeal(eventToWithdraw.deal_id);
      setEvents((prev) =>
        prev.map((e) =>
          e.deal_id === eventToWithdraw.deal_id ? { ...e, deal_status: 'WITHDRAWN' } : e
        )
      );
      setEventToWithdraw(null);
      setFeedbackMessage('Interest withdrawn successfully.');
      setTimeout(() => setFeedbackMessage(null), 4000);
    } catch (err: any) {
      setFeedbackMessage(err.message || 'Failed to withdraw interest.');
    } finally {
      setIsWithdrawing(false);
    }
  };

  const handleReExpressInterest = async (eventItem: ISponsorEventItem) => {
    try {
      setActionLoadingDealId(eventItem.deal_id);
      await api.sponsorship.expressInterestOrDecline({
        applicationId: eventItem.application_id,
        status: 'INTERESTED',
        package_name: eventItem.package_name || undefined,
        pledged_amount: eventItem.pledged_amount != null ? Number(eventItem.pledged_amount) : undefined,
      });
      setEvents((prev) =>
        prev.map((e) =>
          e.deal_id === eventItem.deal_id ? { ...e, deal_status: 'INTERESTED' } : e
        )
      );
      setFeedbackMessage('Marked as interested! The organizer will review your interest.');
      setTimeout(() => setFeedbackMessage(null), 4000);
    } catch (err: any) {
      setFeedbackMessage(err.message || 'Failed to update interest.');
    } finally {
      setActionLoadingDealId(null);
    }
  };

  const handleOpenAttendees = (eventItem: ISponsorEventItem) => {
    setSelectedEventForAttendees(eventItem);
    setIsAttendeesModalOpen(true);
  };

  const activeDealsCount = events.filter((e) => isAccepted(e.deal_status)).length;
  const sharingGrantedCount = events.filter(
    (e) => isAccepted(e.deal_status) && e.allow_attendee_sharing
  ).length;
  const pendingCount = events.filter((e) => isInterested(e.deal_status)).length;
  const declinedCount = events.filter((e) => isDeclined(e.deal_status)).length;
  const totalCheckedIn = events.reduce((sum, e) => sum + (e.checked_in_count || 0), 0);

  const filteredEvents = events.filter((e) => {
    if (statusFilter === 'DEAL_ACCEPTED' && !isAccepted(e.deal_status)) return false;
    if (statusFilter === 'INTERESTED' && !isInterested(e.deal_status)) return false;
    if (statusFilter === 'DECLINED' && !isDeclined(e.deal_status)) return false;

    if (search.trim()) {
      const q = search.toLowerCase().trim();
      return (
        e.event_title.toLowerCase().includes(q) ||
        Boolean(e.location?.toLowerCase().includes(q)) ||
        Boolean(e.organizer?.name?.toLowerCase().includes(q)) ||
        Boolean(e.category?.toLowerCase().includes(q))
      );
    }

    return true;
  });

  return {
    events,
    filteredEvents,
    loading,
    refreshing,
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    selectedEventForAttendees,
    isAttendeesModalOpen,
    setIsAttendeesModalOpen,
    selectedEventForQuestionnaire,
    setSelectedEventForQuestionnaire,
    isQuestionnaireOpen,
    setIsQuestionnaireOpen,
    actionLoadingDealId,
    feedbackMessage,
    setFeedbackMessage,
    eventToWithdraw,
    setEventToWithdraw,
    isWithdrawing,
    activeDealsCount,
    sharingGrantedCount,
    pendingCount,
    declinedCount,
    totalCheckedIn,
    loadEvents,
    confirmWithdraw,
    handleReExpressInterest,
    handleOpenAttendees,
  };
}
