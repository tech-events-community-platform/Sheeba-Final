import { useState } from 'react';
import { api } from '../../../services/api';
import type { Event } from '../../../types/event';
import type {
  AttendeeRegistrationRecord,
  OrganizerAllowanceHistory,
  OrganizerSubscription,
  PlatformAttendee,
} from '../../../types/subscription';
import type { DeleteUserTarget } from './adminDashboardTypes';

interface RefreshFns {
  fetchDashboardMetrics: () => Promise<void>;
  fetchSubscriptions: () => Promise<void>;
  fetchPlatformAttendees: () => Promise<void>;
}

export const useAdminDashboardActions = ({
  fetchDashboardMetrics,
  fetchSubscriptions,
  fetchPlatformAttendees,
}: RefreshFns) => {
  const [selectedSubForEdit, setSelectedSubForEdit] = useState<OrganizerSubscription | null>(null);
  const [editMaxEvents, setEditMaxEvents] = useState<number>(1);
  const [editPlanName, setEditPlanName] = useState<string>('Starter (1 Event)');
  const [editPaymentStatus, setEditPaymentStatus] = useState<string>('paid');
  const [editSubStatus, setEditSubStatus] = useState<string>('active');
  const [editReason, setEditReason] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');
  const [editAgreementRef, setEditAgreementRef] = useState<string>('');
  const [savingAllowance, setSavingAllowance] = useState<boolean>(false);
  const [allowanceFeedback, setAllowanceFeedback] = useState<string | null>(null);

  const [selectedSubForHistory, setSelectedSubForHistory] = useState<OrganizerSubscription | null>(null);
  const [allowanceHistory, setAllowanceHistory] = useState<OrganizerAllowanceHistory[]>([]);
  const [loadingHistory, setLoadingHistory] = useState<boolean>(false);

  const [selectedEventRoster, setSelectedEventRoster] = useState<{ event: Event; roster: any[] } | null>(null);
  const [rosterLoading, setRosterLoading] = useState<boolean>(false);

  const [deleteUserTarget, setDeleteUserTarget] = useState<DeleteUserTarget | null>(null);
  const [deleteUserReason, setDeleteUserReason] = useState<string>('');
  const [deleteUserPermanent, setDeleteUserPermanent] = useState<boolean>(false);
  const [deletingUser, setDeletingUser] = useState<boolean>(false);
  const [deleteUserError, setDeleteUserError] = useState<string | null>(null);

  const [selectedAttendeeForHistory, setSelectedAttendeeForHistory] = useState<PlatformAttendee | null>(null);
  const [attendeeEvents, setAttendeeEvents] = useState<AttendeeRegistrationRecord[]>([]);
  const [loadingAttendeeEvents, setLoadingAttendeeEvents] = useState<boolean>(false);

  const openEditAllowance = (sub: OrganizerSubscription) => {
    setSelectedSubForEdit(sub);
    setEditMaxEvents(sub.maxEvents);
    setEditPlanName(sub.planName || 'Starter (1 Event)');
    setEditPaymentStatus(sub.paymentStatus || 'paid');
    setEditSubStatus(sub.subscriptionStatus || 'active');
    setEditNotes(sub.notes || '');
    setEditAgreementRef(sub.agreementReference || '');
    setEditReason('');
    setAllowanceFeedback(null);
  };

  const handleSaveAllowance = async () => {
    if (!selectedSubForEdit) return;
    try {
      setSavingAllowance(true);
      await api.admin.updateOrganizerAllowance(selectedSubForEdit.organizerId, {
        maxEvents: Number(editMaxEvents),
        planName: editPlanName,
        paymentStatus: editPaymentStatus,
        subscriptionStatus: editSubStatus,
        notes: editNotes,
        agreementReference: editAgreementRef,
        reason: editReason || `Allowance adjusted by administrator to ${editMaxEvents} events (${editPlanName})`,
      });
      setAllowanceFeedback(`Successfully updated event allowance for ${selectedSubForEdit.organizerName}.`);
      setTimeout(() => {
        setSelectedSubForEdit(null);
        setAllowanceFeedback(null);
      }, 1500);
      await fetchSubscriptions();
      await fetchDashboardMetrics();
    } catch (err: any) {
      alert(err.message || 'Failed to update event allowance.');
    } finally {
      setSavingAllowance(false);
    }
  };

  const handleQuickGrantCredit = async (sub: OrganizerSubscription, credits: number) => {
    if (!window.confirm(`Grant +${credits} additional event credit(s) to ${sub.organization || sub.organizerName}?`)) return;
    try {
      await api.admin.updateOrganizerAllowance(sub.organizerId, {
        grantCredits: credits,
        reason: `Administrator granted +${credits} bonus event credit(s)`,
      });
      await fetchSubscriptions();
      await fetchDashboardMetrics();
    } catch (err: any) {
      alert(err.message || 'Failed to grant event credits.');
    }
  };

  const openAllowanceHistory = async (sub: OrganizerSubscription) => {
    setSelectedSubForHistory(sub);
    try {
      setLoadingHistory(true);
      setAllowanceHistory(await api.admin.getAllowanceHistory(sub.organizerId));
    } catch (err) {
      console.error('Failed to load allowance history:', err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleToggleOrganizerAccount = async (sub: OrganizerSubscription) => {
    const action = sub.isActive ? 'suspend' : 'activate';
    if (!window.confirm(`Are you sure you want to ${action} account access for ${sub.organization}?`)) return;
    try {
      await api.admin.toggleUserStatus(sub.organizerId);
      await fetchSubscriptions();
    } catch (err: any) {
      alert(err.message || `Failed to ${action} organizer.`);
    }
  };

  const handleApproveOrganizer = async (sub: OrganizerSubscription) => {
    try {
      await api.admin.approveOrganizer(sub.organizerId);
      await fetchSubscriptions();
      await fetchDashboardMetrics();
    } catch (err: any) {
      alert(err.message || 'Approval failed.');
    }
  };

  const openDeleteUserModal = (target: DeleteUserTarget) => {
    setDeleteUserTarget(target);
    setDeleteUserReason('');
    setDeleteUserPermanent(false);
    setDeleteUserError(null);
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteUserTarget) return;
    try {
      setDeletingUser(true);
      setDeleteUserError(null);
      await api.admin.deleteUser(deleteUserTarget.id, { permanent: deleteUserPermanent, reason: deleteUserReason });
      setDeleteUserTarget(null);
      await Promise.all([fetchDashboardMetrics(), fetchSubscriptions(), fetchPlatformAttendees()]);
    } catch (err: any) {
      setDeleteUserError(err?.message || 'Failed to delete user account.');
    } finally {
      setDeletingUser(false);
    }
  };

  const openAttendeeHistory = async (attendee: PlatformAttendee) => {
    setSelectedAttendeeForHistory(attendee);
    try {
      setLoadingAttendeeEvents(true);
      setAttendeeEvents(await api.admin.getAttendeeRegistrations(attendee.id));
    } catch (err) {
      console.error('Failed to load attendee event history:', err);
    } finally {
      setLoadingAttendeeEvents(false);
    }
  };

  const openEventRoster = async (event: Event) => {
    try {
      setRosterLoading(true);
      setSelectedEventRoster({ event, roster: [] });
      const roster = await api.roster.getByEventId(event.id);
      setSelectedEventRoster({ event, roster: roster || [] });
    } catch (err) {
      console.error('Failed to load event roster:', err);
    } finally {
      setRosterLoading(false);
    }
  };

  return {
    selectedSubForEdit, setSelectedSubForEdit, editMaxEvents, setEditMaxEvents, editPlanName, setEditPlanName,
    editPaymentStatus, setEditPaymentStatus, editSubStatus, setEditSubStatus, editReason, setEditReason,
    editAgreementRef, setEditAgreementRef, savingAllowance, allowanceFeedback, selectedSubForHistory,
    setSelectedSubForHistory, allowanceHistory, loadingHistory, selectedEventRoster, setSelectedEventRoster,
    rosterLoading, deleteUserTarget, setDeleteUserTarget, deleteUserReason, setDeleteUserReason,
    deleteUserPermanent, setDeleteUserPermanent, deletingUser, deleteUserError, setDeleteUserError,
    selectedAttendeeForHistory, setSelectedAttendeeForHistory, attendeeEvents, loadingAttendeeEvents,
    openEditAllowance, handleSaveAllowance, handleQuickGrantCredit, openAllowanceHistory,
    handleToggleOrganizerAccount, handleApproveOrganizer, openDeleteUserModal, handleConfirmDeleteUser,
    openAttendeeHistory, openEventRoster,
  };
};
