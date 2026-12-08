import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import { sponsorDealNotesSchema, validateForm } from '../../../schemas';
import type { ISponsorshipDeal, SponsorshipDealStatus } from '../../../types/sponsorship';

export type DealTabType = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'INTERESTED' | 'DECLINED';

export function useSponsorDeals() {
  const [activeTab, setActiveTab] = useState<DealTabType>('ALL');
  const [deals, setDeals] = useState<ISponsorshipDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const loadDeals = async () => {
    try {
      setLoading(true);
      const filter = activeTab === 'ALL' ? undefined : activeTab;
      const data = await api.sponsorship.getMyDeals(filter);
      setDeals(data);
    } catch (err: any) {
      console.error('Failed to load deals', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeals();
  }, [activeTab]);

  const handleUpdateStatus = async (dealId: string, newStatus: 'INTERESTED' | 'DECLINED') => {
    try {
      setUpdatingId(dealId);
      await api.sponsorship.updateDeal(dealId, { status: newStatus });
      setDeals((prev) =>
        prev.map((d) => (d.id === dealId ? { ...d, status: newStatus } : d))
      );
      if (activeTab !== 'ALL' && activeTab !== newStatus) {
        setDeals((prev) => prev.filter((d) => d.id !== dealId));
      }
    } catch (err: any) {
      alert(err.message || 'Failed to update deal status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveNotes = async (dealId: string, currentStatus: SponsorshipDealStatus) => {
    const validation = validateForm(sponsorDealNotesSchema, {
      status: currentStatus,
      sponsor_notes: notesDraft,
    });
    if (!validation.success) {
      const firstError = Object.values(validation.errors)[0] || 'Invalid notes.';
      alert(firstError);
      return;
    }

    try {
      setUpdatingId(dealId);
      await api.sponsorship.updateDeal(dealId, { sponsor_notes: notesDraft });
      setDeals((prev) =>
        prev.map((d) => (d.id === dealId ? { ...d, sponsor_notes: notesDraft } : d))
      );
      setEditingNotesId(null);
    } catch (err: any) {
      alert(err.message || 'Failed to save notes.');
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = deals.filter((d) => d.status === 'PENDING').length;
  const approvedCount = deals.filter((d) => d.status === 'APPROVED').length;
  const rejectedCount = deals.filter((d) => d.status === 'REJECTED').length;
  const totalPledged = deals
    .filter((d) => d.status === 'APPROVED' || d.status === 'PENDING' || d.status === 'INTERESTED')
    .reduce((acc, deal) => acc + (deal.pledged_amount || 0), 0);

  return {
    activeTab,
    setActiveTab,
    deals,
    loading,
    editingNotesId,
    setEditingNotesId,
    notesDraft,
    setNotesDraft,
    updatingId,
    pendingCount,
    approvedCount,
    rejectedCount,
    totalPledged,
    handleUpdateStatus,
    handleSaveNotes,
  };
}
