import { useState, useEffect, useCallback } from 'react';
import { api } from '../../../services/api';

export const useAdminSponsorshipApps = () => {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedApp, setSelectedApp] = useState<any | null>(null);
  const [detailLoading, setDetailLoading] = useState<boolean>(false);

  const [isApproving, setIsApproving] = useState<boolean>(false);
  const [isRejecting, setIsRejecting] = useState<boolean>(false);
  const [approvalNotes, setApprovalNotes] = useState<string>('');
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [actionSubmitting, setActionSubmitting] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.admin.getSponsorshipApplications({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        search: searchQuery.trim() || undefined,
        limit: 50,
      });
      setApplications(res.applications || []);
    } catch (err: any) {
      console.error('Failed to load sponsorship applications:', err);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const openDetail = async (dealId: string) => {
    try {
      setDetailLoading(true);
      setActionError(null);
      const detail = await api.admin.getSponsorshipApplicationDetail(dealId);
      setSelectedApp(detail);
    } catch (err: any) {
      console.error('Failed to load application detail:', err);
      alert(err.message || 'Unable to load application detail.');
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setSelectedApp(null);
    setIsApproving(false);
    setIsRejecting(false);
    setActionError(null);
  };

  const handleApprove = async () => {
    if (!selectedApp) return;
    try {
      setActionSubmitting(true);
      setActionError(null);
      await api.admin.approveSponsorshipApplication(selectedApp.id, approvalNotes.trim() || undefined);
      setSuccessToast(`Application for ${selectedApp.pitch.eventTitle} approved! Notifications dispatched.`);
      setIsApproving(false);
      setApprovalNotes('');
      setSelectedApp(null);
      fetchApplications();
      setTimeout(() => setSuccessToast(null), 5000);
    } catch (err: any) {
      setActionError(err.message || 'Failed to approve application.');
    } finally {
      setActionSubmitting(false);
    }
  };

  const handleReject = async () => {
    if (!selectedApp) return;
    if (!rejectionReason.trim() || rejectionReason.trim().length < 5) {
      setActionError('A clear rejection reason of at least 5 characters is required.');
      return;
    }
    try {
      setActionSubmitting(true);
      setActionError(null);
      await api.admin.rejectSponsorshipApplication(selectedApp.id, rejectionReason.trim());
      setSuccessToast(`Application rejected. Feedback sent to ${selectedApp.sponsor.companyName}.`);
      setIsRejecting(false);
      setRejectionReason('');
      setSelectedApp(null);
      fetchApplications();
      setTimeout(() => setSuccessToast(null), 5000);
    } catch (err: any) {
      setActionError(err.message || 'Failed to reject application.');
    } finally {
      setActionSubmitting(false);
    }
  };

  return {
    applications, loading, statusFilter, setStatusFilter, searchQuery, setSearchQuery,
    selectedApp, detailLoading, isApproving, setIsApproving, isRejecting, setIsRejecting,
    approvalNotes, setApprovalNotes, rejectionReason, setRejectionReason, actionSubmitting,
    actionError, setActionError, successToast,
    pendingCount: applications.filter((a) => a.status === 'PENDING').length,
    approvedCount: applications.filter((a) => a.status === 'APPROVED').length,
    rejectedCount: applications.filter((a) => a.status === 'REJECTED').length,
    fetchApplications, openDetail, closeDetail, handleApprove, handleReject,
  };
};
