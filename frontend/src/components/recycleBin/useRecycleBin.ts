import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../services/api';
import type {
  RecycleBinAuditLog,
  RecycleBinItem,
  RecycleBinStats,
} from '../../types/recycleBin';
import type { RecycleBinRole } from './recycleBinConfig';

export function useRecycleBin(role: RecycleBinRole) {
  const [items, setItems] = useState<RecycleBinItem[]>([]);
  const [stats, setStats] = useState<RecycleBinStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [actionLoading, setActionLoading] = useState<boolean>(false);
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'days_asc' | 'days_desc' | 'deleted_desc' | 'title'>(
    'days_asc'
  );

  const [restoreItemModal, setRestoreItemModal] = useState<RecycleBinItem | null>(null);
  const [permanentDeleteItemModal, setPermanentDeleteItemModal] =
    useState<RecycleBinItem | null>(null);
  const [purgeModalOpen, setPurgeModalOpen] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [adminActiveTab, setAdminActiveTab] = useState<'items' | 'audit'>('items');
  const [auditLogs, setAuditLogs] = useState<RecycleBinAuditLog[]>([]);
  const [auditLoading, setAuditLoading] = useState<boolean>(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [itemsData, statsData] = await Promise.all([
        api.recycleBin.getItems(selectedType, searchQuery),
        api.recycleBin.getStats(),
      ]);
      setItems(itemsData);
      setStats(statsData);
    } catch (err: any) {
      console.error('Failed to load recycle bin:', err);
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to fetch Recycle Bin items.',
      });
    } finally {
      setLoading(false);
    }
  }, [selectedType, searchQuery]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fetchAuditLogs = useCallback(async () => {
    if (role !== 'ADMIN') return;
    setAuditLoading(true);
    try {
      const logs = await api.recycleBin.getAuditLogs(100, 0);
      setAuditLogs(logs);
    } catch (err: any) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setAuditLoading(false);
    }
  }, [role]);

  useEffect(() => {
    if (adminActiveTab === 'audit' && role === 'ADMIN') {
      fetchAuditLogs();
    }
  }, [adminActiveTab, role, fetchAuditLogs]);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => {
      if (sortBy === 'days_asc') return a.daysRemaining - b.daysRemaining;
      if (sortBy === 'days_desc') return b.daysRemaining - a.daysRemaining;
      if (sortBy === 'deleted_desc')
        return new Date(b.deletedAt).getTime() - new Date(a.deletedAt).getTime();
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return 0;
    });
  }, [items, sortBy]);

  const handleConfirmRestore = async () => {
    if (!restoreItemModal) return;
    setActionLoading(true);
    setStatusMessage(null);
    try {
      await api.recycleBin.restore(restoreItemModal.entityType, restoreItemModal.id);
      setStatusMessage({
        type: 'success',
        text: `"${restoreItemModal.title}" has been restored successfully.`,
      });
      setRestoreItemModal(null);
      await fetchData();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to restore item.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmPermanentDelete = async () => {
    if (!permanentDeleteItemModal) return;
    setActionLoading(true);
    setStatusMessage(null);
    try {
      await api.recycleBin.deletePermanent(
        permanentDeleteItemModal.entityType,
        permanentDeleteItemModal.id
      );
      setStatusMessage({
        type: 'success',
        text: `"${permanentDeleteItemModal.title}" was permanently deleted.`,
      });
      setPermanentDeleteItemModal(null);
      await fetchData();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Permanent deletion failed.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmPurge = async () => {
    if (role !== 'ADMIN') return;
    setActionLoading(true);
    setStatusMessage(null);
    try {
      const res = await api.recycleBin.purgeExpired();
      setStatusMessage({
        type: 'success',
        text: `Retention purge complete. Removed ${res.purgedCount} expired record(s).`,
      });
      setPurgeModalOpen(false);
      await fetchData();
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Purge failed.' });
    } finally {
      setActionLoading(false);
    }
  };

  return {
    stats,
    loading,
    actionLoading,
    selectedType,
    setSelectedType,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    restoreItemModal,
    setRestoreItemModal,
    permanentDeleteItemModal,
    setPermanentDeleteItemModal,
    purgeModalOpen,
    setPurgeModalOpen,
    statusMessage,
    setStatusMessage,
    adminActiveTab,
    setAdminActiveTab,
    auditLogs,
    auditLoading,
    sortedItems,
    fetchAuditLogs,
    handleConfirmRestore,
    handleConfirmPermanentDelete,
    handleConfirmPurge,
  };
}
