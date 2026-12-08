import { useState, useEffect, useCallback } from 'react';
import {
  Activity, Award, Calendar, HandCoins, Lock, ShieldAlert, Ticket, Trash2, Users,
} from 'lucide-react';
import { api } from '../../../services/api';

export interface AuditLogRecord {
  id: string;
  action: string;
  category: string;
  entityType: string;
  entityId: string;
  entityTitle?: string;
  performedBy?: string;
  performedByName: string;
  performedByEmail?: string;
  performedByRole?: string;
  details?: string;
  metadata: Record<string, any>;
  createdAt: string;
}

export const AUDIT_CATEGORIES = [
  { key: 'ALL', label: 'All Categories', icon: Activity },
  { key: 'USER_MANAGEMENT', label: 'Users & Organizers', icon: Users },
  { key: 'BADGES', label: 'Badges & Credentials', icon: Award },
  { key: 'MODERATION', label: 'Content Moderation', icon: ShieldAlert },
  { key: 'EVENTS', label: 'Events', icon: Calendar },
  { key: 'REGISTRATIONS', label: 'Registrations', icon: Ticket },
  { key: 'ORGANIZER_SPONSOR', label: 'Sponsors & Exhibitors', icon: HandCoins },
  { key: 'RECYCLE_BIN', label: 'Recycle Bin', icon: Trash2 },
  { key: 'AUTH_SECURITY', label: 'Auth & Security', icon: Lock },
];

export const getActionBadgeColor = (action: string) => {
  const act = action.toUpperCase();
  if (act.includes('APPROVED') || act.includes('ACTIVATED') || act.includes('RESTORE') || act.includes('REINSTATED') || act.includes('SETTLED')) {
    return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  }
  if (act.includes('REJECTED') || act.includes('DEACTIVATED') || act.includes('TAKEDOWN') || act.includes('REVOKED') || act.includes('DELETED')) {
    return 'bg-red-50 text-red-800 border-red-200';
  }
  if (act.includes('PENDING') || act.includes('REQUESTED') || act.includes('SOFT_DELETE')) {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  if (act.includes('LOGIN') || act.includes('REGISTERED') || act.includes('PASSWORD')) {
    return 'bg-blue-50 text-blue-800 border-blue-200';
  }
  return 'bg-stone-50 text-stone-800 border-stone-200';
};

export const useAdminAuditLogs = () => {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalRecords, setTotalRecords] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedSearch, setDebouncedSearch] = useState<string>('');
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [viewDetailsLog, setViewDetailsLog] = useState<AuditLogRecord | null>(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const fetchLogs = useCallback(async (currentPage: number, cat: string, queryText: string) => {
    setLoading(true);
    try {
      const res = await api.admin.getAuditLogs({ page: currentPage, limit: 15, category: cat, search: queryText });
      if (res) {
        setLogs(res.logs || []);
        if (res.pagination) {
          setPage(res.pagination.page);
          setTotalPages(res.pagination.totalPages);
          setTotalRecords(res.pagination.total);
        }
        if (res.categoryCounts) setCategoryCounts(res.categoryCounts);
      }
    } catch (err) {
      console.error('Failed to load system audit logs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs(page, selectedCategory, debouncedSearch);
  }, [page, selectedCategory, debouncedSearch, fetchLogs]);

  return {
    logs, loading, page, setPage, totalPages, totalRecords, selectedCategory, setSelectedCategory,
    searchQuery, setSearchQuery, debouncedSearch, categoryCounts, viewDetailsLog, setViewDetailsLog,
    fetchLogs,
  };
};
