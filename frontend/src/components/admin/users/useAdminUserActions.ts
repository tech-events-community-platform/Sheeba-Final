import { useState } from 'react';
import { api } from '../../../services/api';
import type { AttendeeRecord, DeleteModalUser, OrganizerRecord, SponsorRecord } from './adminUserTypes';

export const useAdminUserActions = (fetchUsers: () => Promise<void>) => {
  const [statusModalUser, setStatusModalUser] = useState<AttendeeRecord | OrganizerRecord | SponsorRecord | null>(null);
  const [deleteModalUser, setDeleteModalUser] = useState<DeleteModalUser | null>(null);
  const [deleteReason, setDeleteReason] = useState<string>('');
  const [deletePermanent, setDeletePermanent] = useState<boolean>(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const [reviewOrganizer, setReviewOrganizer] = useState<OrganizerRecord | null>(null);
  const [reviewOrganizerLoading, setReviewOrganizerLoading] = useState<boolean>(false);
  const [orgLogoError, setOrgLogoError] = useState<boolean>(false);
  const [reviewActionTab, setReviewActionTab] = useState<'idle' | 'reject' | 'request_info'>('idle');
  const [rejectionReasonInput, setRejectionReasonInput] = useState<string>('');
  const [requestInfoNotesInput, setRequestInfoNotesInput] = useState<string>('');

  const [reviewSponsor, setReviewSponsor] = useState<SponsorRecord | null>(null);
  const [reviewSponsorLoading, setReviewSponsorLoading] = useState<boolean>(false);
  const [sponsorLogoError, setSponsorLogoError] = useState<boolean>(false);
  const [reviewSponsorActionTab, setReviewSponsorActionTab] = useState<'idle' | 'reject'>('idle');

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);
  const [actionErrorMsg, setActionErrorMsg] = useState<string | null>(null);

  const runAction = async (id: string, fn: () => Promise<void>, fallbackErr: string) => {
    setActionLoadingId(id);
    setActionSuccessMsg(null);
    setActionErrorMsg(null);
    try {
      await fn();
    } catch (err: any) {
      setActionErrorMsg(err.message || fallbackErr);
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenOrganizerReview = async (organizer: OrganizerRecord) => {
    setReviewOrganizer(organizer);
    setOrgLogoError(false);
    setReviewActionTab('idle');
    setRejectionReasonInput('');
    setRequestInfoNotesInput('');
    setReviewOrganizerLoading(true);
    try {
      const details = await api.admin.getOrganizerDetails(organizer.id);
      if (details) setReviewOrganizer((prev) => (prev ? { ...prev, ...details } : details));
    } catch (err) {
      console.warn('Could not fetch detailed organizer record, using row data:', err);
    } finally {
      setReviewOrganizerLoading(false);
    }
  };

  const handleApproveOrganizer = (organizerId: string) =>
    runAction(organizerId, async () => {
      await api.admin.approveOrganizer(organizerId);
      setActionSuccessMsg('Organizer approved and activated successfully! An approval notification email has been dispatched.');
      if (reviewOrganizer?.id === organizerId) setReviewOrganizer(null);
      await fetchUsers();
    }, 'Failed to approve organizer.');

  const handleRejectOrganizer = async (organizerId: string) => {
    if (!rejectionReasonInput.trim()) return setActionErrorMsg('Please provide a reason for rejection.');
    await runAction(organizerId, async () => {
      await api.admin.rejectOrganizer(organizerId, rejectionReasonInput.trim());
      setActionSuccessMsg('Organizer application rejected. A notification email with the specified reason has been dispatched.');
      setReviewOrganizer(null);
      setReviewActionTab('idle');
      setRejectionReasonInput('');
      await fetchUsers();
    }, 'Failed to reject organizer.');
  };

  const handleRequestOrganizerInfo = async (organizerId: string) => {
    if (!requestInfoNotesInput.trim()) return setActionErrorMsg('Please specify what additional information is requested.');
    await runAction(organizerId, async () => {
      await api.admin.requestOrganizerInfo(organizerId, requestInfoNotesInput.trim());
      setActionSuccessMsg('Information request dispatched successfully. The applicant will be prompted to update their submission.');
      setReviewOrganizer(null);
      setReviewActionTab('idle');
      setRequestInfoNotesInput('');
      await fetchUsers();
    }, 'Failed to request additional information.');
  };

  const handleOpenSponsorReview = async (sponsor: SponsorRecord) => {
    setReviewSponsor(sponsor);
    setSponsorLogoError(false);
    setReviewSponsorActionTab('idle');
    setReviewSponsorLoading(true);
    try {
      const details = await api.admin.getSponsorDetails(sponsor.id);
      if (details) setReviewSponsor((prev) => (prev ? { ...prev, ...details } : details));
    } catch (err) {
      console.warn('Could not fetch detailed sponsor record, using row data:', err);
    } finally {
      setReviewSponsorLoading(false);
    }
  };

  const handleApproveSponsor = (sponsorId: string) =>
    runAction(sponsorId, async () => {
      await api.admin.approveSponsor(sponsorId);
      setActionSuccessMsg('Sponsor approved and activated successfully! An approval email has been dispatched.');
      if (reviewSponsor?.id === sponsorId) { setReviewSponsor(null); setReviewSponsorActionTab('idle'); }
      await fetchUsers();
    }, 'Failed to approve sponsor.');

  const handleRejectSponsor = (sponsorId: string) =>
    runAction(sponsorId, async () => {
      await api.admin.rejectSponsor(sponsorId);
      setActionSuccessMsg('Sponsor application rejected. A notification email has been dispatched.');
      if (reviewSponsor?.id === sponsorId) { setReviewSponsor(null); setReviewSponsorActionTab('idle'); }
      await fetchUsers();
    }, 'Failed to reject sponsor.');

  const handleToggleStatus = async () => {
    if (!statusModalUser) return;
    setActionLoadingId(statusModalUser.id);
    try {
      await api.admin.toggleUserStatus(statusModalUser.id);
      setStatusModalUser(null);
      await fetchUsers();
    } catch (err: any) {
      setActionErrorMsg(err.message || 'Failed to update user status.');
    } finally {
      setActionLoadingId(null);
    }
  };

  const openDeleteModal = (userObj: { id: string; name: string; email: string }, roleLabel: string) => {
    setDeleteModalUser({ id: userObj.id, name: userObj.name, email: userObj.email, roleLabel });
    setDeleteReason('');
    setDeletePermanent(false);
    setDeleteError(null);
  };

  const handleDeleteUser = async () => {
    if (!deleteModalUser) return;
    setActionLoadingId(deleteModalUser.id);
    setDeleteError(null);
    setActionErrorMsg(null);
    try {
      const res = await api.admin.deleteUser(deleteModalUser.id, { permanent: deletePermanent, reason: deleteReason });
      setDeleteModalUser(null);
      setActionSuccessMsg(
        res?.message ||
          (deletePermanent ? `User account "${deleteModalUser.name}" permanently deleted.` : `User account "${deleteModalUser.name}" moved to Recycle Bin.`)
      );
      await fetchUsers();
    } catch (err: any) {
      setDeleteError(err?.message || 'Failed to delete user account.');
    } finally {
      setActionLoadingId(null);
    }
  };

  return {
    statusModalUser, setStatusModalUser, deleteModalUser, setDeleteModalUser, deleteReason, setDeleteReason,
    deletePermanent, setDeletePermanent, deleteError, setDeleteError, reviewOrganizer, setReviewOrganizer,
    reviewOrganizerLoading, orgLogoError, setOrgLogoError, reviewActionTab, setReviewActionTab,
    rejectionReasonInput, setRejectionReasonInput, requestInfoNotesInput, setRequestInfoNotesInput,
    reviewSponsor, setReviewSponsor, reviewSponsorLoading, sponsorLogoError, setSponsorLogoError,
    reviewSponsorActionTab, setReviewSponsorActionTab, actionLoadingId, actionSuccessMsg, setActionSuccessMsg,
    actionErrorMsg, setActionErrorMsg, handleOpenOrganizerReview, handleApproveOrganizer, handleRejectOrganizer,
    handleRequestOrganizerInfo, handleOpenSponsorReview, handleApproveSponsor, handleRejectSponsor,
    handleToggleStatus, openDeleteModal, handleDeleteUser,
  };
};
