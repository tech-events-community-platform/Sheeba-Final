import { useState, useEffect, useCallback } from 'react';
import { api } from '../../../services/api';
import type {
  AdminUserTab,
  AttendeeRecord,
  OrganizerRecord,
  ReviewSubTab,
  SponsorRecord,
  UsersSummaryStats,
} from './adminUserTypes';

const INITIAL_PAGES: Record<string, number> = {
  organizer_pending: 1,
  organizer_approved: 1,
  organizer_rejected: 1,
  sponsor_pending: 1,
  sponsor_approved: 1,
  sponsor_rejected: 1,
  attendee_all: 1,
};

const INITIAL_SUMMARY: UsersSummaryStats = {
  organizersTotal: 0,
  organizersPending: 0,
  organizersApproved: 0,
  organizersRejected: 0,
  sponsorsTotal: 0,
  sponsorsPending: 0,
  sponsorsApproved: 0,
  sponsorsRejected: 0,
  attendeesTotal: 0,
};

export const useAdminUsers = () => {
  const [attendees, setAttendees] = useState<AttendeeRecord[]>([]);
  const [organizers, setOrganizers] = useState<OrganizerRecord[]>([]);
  const [sponsors, setSponsors] = useState<SponsorRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<AdminUserTab>('ORGANIZERS');
  const [organizerSubTab, setOrganizerSubTab] = useState<ReviewSubTab>('pending');
  const [sponsorSubTab, setSponsorSubTab] = useState<ReviewSubTab>('pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [pages, setPages] = useState<Record<string, number>>(INITIAL_PAGES);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [statusCounts, setStatusCounts] = useState<{
    pending: number;
    approved: number;
    rejected: number;
    more_info_needed?: number;
    total: number;
  }>({ pending: 0, approved: 0, rejected: 0, total: 0 });
  const [summaryStats, setSummaryStats] = useState<UsersSummaryStats>(INITIAL_SUMMARY);

  const getCurrentKey = useCallback(() => {
    if (activeTab === 'ORGANIZERS') return `organizer_${organizerSubTab}`;
    if (activeTab === 'SPONSORS') return `sponsor_${sponsorSubTab}`;
    return 'attendee_all';
  }, [activeTab, organizerSubTab, sponsorSubTab]);

  const currentPage = pages[getCurrentKey()] || 1;

  const handlePageChange = (newPage: number) => {
    const key = getCurrentKey();
    setPages((prev) => ({ ...prev, [key]: newPage }));
  };

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const key = getCurrentKey();
    setPages((prev) => ({ ...prev, [key]: 1 }));
  }, [debouncedSearch]);

  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const role = activeTab === 'ORGANIZERS' ? 'organizer' : activeTab === 'SPONSORS' ? 'sponsor' : 'attendee';
      const status = activeTab === 'ORGANIZERS' ? organizerSubTab : activeTab === 'SPONSORS' ? sponsorSubTab : 'all';
      const pageToFetch = pages[getCurrentKey()] || 1;

      const data = await api.admin.getUsers({
        role,
        status,
        search: debouncedSearch,
        page: pageToFetch,
        limit: 15,
      });

      if (data) {
        if (role === 'organizer') {
          setOrganizers(data.records || data.organizers || []);
        } else if (role === 'sponsor') {
          setSponsors(data.records || data.sponsors || []);
        } else if (role === 'attendee') {
          setAttendees(data.records || data.attendees || []);
        }
        setTotalRecords(data.total ?? 0);
        setTotalPages(data.totalPages ?? 1);
        if (data.counts) setStatusCounts(data.counts);
        if (data.summary) setSummaryStats(data.summary);
      }
    } catch (err: any) {
      console.error('Failed to load users from backend:', err);
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, organizerSubTab, sponsorSubTab, debouncedSearch, currentPage]);

  useEffect(() => {
    fetchUsers();
  }, [activeTab, organizerSubTab, sponsorSubTab, debouncedSearch, currentPage]);

  return {
    attendees,
    organizers,
    sponsors,
    isLoading,
    activeTab,
    setActiveTab,
    organizerSubTab,
    setOrganizerSubTab,
    sponsorSubTab,
    setSponsorSubTab,
    searchQuery,
    setSearchQuery,
    setPages,
    currentPage,
    totalRecords,
    totalPages,
    statusCounts,
    summaryStats,
    handlePageChange,
    fetchUsers,
  };
};
