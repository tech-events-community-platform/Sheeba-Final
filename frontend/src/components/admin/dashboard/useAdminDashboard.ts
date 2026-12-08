import { useState, useEffect, useMemo, useCallback } from 'react';
import { api } from '../../../services/api';
import type { Event } from '../../../types/event';
import type { OrganizerSubscription, PlatformAttendee } from '../../../types/subscription';
import type { AdminTab } from './adminDashboardTypes';

export const useAdminDashboard = (currentTab: AdminTab) => {
  const [dashboardMetrics, setDashboardMetrics] = useState<any>(null);
  const [metricsLoading, setMetricsLoading] = useState<boolean>(true);
  const [events, setEvents] = useState<Event[]>([]);

  const [subscriptions, setSubscriptions] = useState<OrganizerSubscription[]>([]);
  const [subsLoading, setSubsLoading] = useState<boolean>(false);
  const [subsSearch, setSubsSearch] = useState<string>('');
  const [subsStatusFilter, setSubsStatusFilter] = useState<string>('All');
  const [subsPaymentFilter, setSubsPaymentFilter] = useState<string>('All');
  const [subsPage, setSubsPage] = useState<number>(1);
  const [subsTotalPages, setSubsTotalPages] = useState<number>(1);
  const [subsTotal, setSubsTotal] = useState<number>(0);

  const [eventsSearch, setEventsSearch] = useState<string>('');
  const [eventStatusFilter, setEventStatusFilter] = useState<string>('All');
  const [eventOrganizerFilter, setEventOrganizerFilter] = useState<string>('All');

  const [attendees, setAttendees] = useState<PlatformAttendee[]>([]);
  const [attendeesLoading, setAttendeesLoading] = useState<boolean>(false);
  const [attendeesSearch, setAttendeesSearch] = useState<string>('');
  const [attendeesPage, setAttendeesPage] = useState<number>(1);
  const [attendeesTotalPages, setAttendeesTotalPages] = useState<number>(1);
  const [attendeesTotal, setAttendeesTotal] = useState<number>(0);

  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [logsLoading, setLogsLoading] = useState<boolean>(false);
  const [logsSearch, setLogsSearch] = useState<string>('');
  const [logsCategory, setLogsCategory] = useState<string>('ALL');
  const [logsPage, setLogsPage] = useState<number>(1);
  const [logsTotalPages, setLogsTotalPages] = useState<number>(1);
  const [logsTotal, setLogsTotal] = useState<number>(0);

  const fetchDashboardMetrics = useCallback(async () => {
    try {
      setMetricsLoading(true);
      const [m, evts] = await Promise.all([api.admin.getDashboard(), api.events.getAll()]);
      setDashboardMetrics(m);
      setEvents(evts);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
    } finally {
      setMetricsLoading(false);
    }
  }, []);

  const fetchSubscriptions = useCallback(async () => {
    try {
      setSubsLoading(true);
      const res = await api.admin.getSubscriptions({
        search: subsSearch,
        status: subsStatusFilter,
        paymentStatus: subsPaymentFilter,
        page: subsPage,
        limit: 15,
      });
      if (res && res.subscriptions) {
        setSubscriptions(res.subscriptions);
        setSubsTotal(res.pagination.total);
        setSubsTotalPages(res.pagination.totalPages);
      }
    } catch (err) {
      console.error('Failed to load subscriptions:', err);
    } finally {
      setSubsLoading(false);
    }
  }, [subsSearch, subsStatusFilter, subsPaymentFilter, subsPage]);

  const fetchPlatformAttendees = useCallback(async () => {
    try {
      setAttendeesLoading(true);
      const res = await api.admin.getPlatformAttendees({
        search: attendeesSearch,
        page: attendeesPage,
        limit: 15,
      });
      if (res && res.attendees) {
        setAttendees(res.attendees);
        setAttendeesTotal(res.pagination.total);
        setAttendeesTotalPages(res.pagination.totalPages);
      }
    } catch (err) {
      console.error('Failed to load platform attendees:', err);
    } finally {
      setAttendeesLoading(false);
    }
  }, [attendeesSearch, attendeesPage]);

  const fetchAuditLogs = useCallback(async () => {
    try {
      setLogsLoading(true);
      const res = await api.admin.getAuditLogs({
        page: logsPage,
        limit: 15,
        search: logsSearch,
        category: logsCategory,
      });
      if (res && res.logs) {
        setAuditLogs(res.logs);
        setLogsTotal(res.pagination.total);
        setLogsTotalPages(res.pagination.totalPages);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLogsLoading(false);
    }
  }, [logsPage, logsSearch, logsCategory]);

  useEffect(() => {
    fetchDashboardMetrics();
  }, [fetchDashboardMetrics]);

  useEffect(() => {
    if (currentTab === 'organizers' || currentTab === 'plans' || currentTab === 'access') {
      fetchSubscriptions();
    } else if (currentTab === 'attendees') {
      fetchPlatformAttendees();
    } else if (currentTab === 'activity') {
      fetchAuditLogs();
    }
  }, [currentTab, subsPage, subsStatusFilter, subsPaymentFilter, attendeesPage, logsPage, logsCategory]);

  useEffect(() => {
    const t = setTimeout(() => {
      if (currentTab === 'organizers' || currentTab === 'plans' || currentTab === 'access') {
        setSubsPage(1);
        fetchSubscriptions();
      } else if (currentTab === 'attendees') {
        setAttendeesPage(1);
        fetchPlatformAttendees();
      } else if (currentTab === 'activity') {
        setLogsPage(1);
        fetchAuditLogs();
      }
    }, 350);
    return () => clearTimeout(t);
  }, [subsSearch, attendeesSearch, logsSearch]);

  const organizerNames = useMemo(() => {
    const set = new Set<string>();
    events.forEach((e) => {
      if (e.organizerName) set.add(e.organizerName);
    });
    return Array.from(set).sort();
  }, [events]);

  const filteredEvents = useMemo(
    () =>
      events.filter((e) => {
        const matchesSearch =
          !eventsSearch ||
          e.title.toLowerCase().includes(eventsSearch.toLowerCase()) ||
          e.location.toLowerCase().includes(eventsSearch.toLowerCase()) ||
          (e.organizerName && e.organizerName.toLowerCase().includes(eventsSearch.toLowerCase()));
        const matchesStatus = eventStatusFilter === 'All' || e.status.toLowerCase() === eventStatusFilter.toLowerCase();
        const matchesOrg = eventOrganizerFilter === 'All' || e.organizerName === eventOrganizerFilter;
        return matchesSearch && matchesStatus && matchesOrg;
      }),
    [events, eventsSearch, eventStatusFilter, eventOrganizerFilter]
  );

  const totalRegistrations = events.reduce((acc, curr) => acc + curr.registeredCount, 0);
  const totalCheckIns = events.reduce((acc, curr) => acc + curr.checkedInCount, 0);
  const turnoutRate = totalRegistrations > 0 ? ((totalCheckIns / totalRegistrations) * 100).toFixed(1) : '0';

  return {
    dashboardMetrics, metricsLoading, events, subscriptions, subsLoading, subsSearch, setSubsSearch,
    subsStatusFilter, setSubsStatusFilter, subsPaymentFilter, setSubsPaymentFilter, subsPage, setSubsPage,
    subsTotalPages, subsTotal, eventsSearch, setEventsSearch, eventStatusFilter, setEventStatusFilter,
    eventOrganizerFilter, setEventOrganizerFilter, organizerNames, filteredEvents, attendees, attendeesLoading,
    attendeesSearch, setAttendeesSearch, attendeesPage, setAttendeesPage, attendeesTotalPages, attendeesTotal,
    auditLogs, logsLoading, logsSearch, setLogsSearch, logsCategory, setLogsCategory, logsPage, setLogsPage,
    logsTotalPages, logsTotal, totalRegistrations, totalCheckIns, turnoutRate,
    pendingOrganizersCount: dashboardMetrics?.pendingOrganizers || 0,
    activeSubscriptionsCount: subscriptions.filter((s) => s.subscriptionStatus === 'active').length,
    fetchDashboardMetrics, fetchSubscriptions, fetchPlatformAttendees, fetchAuditLogs,
  };
};
