import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem, BadgeCode } from '../../../types/attendance';
import { awardBadgeFormSchema, validateForm } from '../../../schemas';

interface Params {
  event: Event | null;
  setRoster: React.Dispatch<React.SetStateAction<AttendeeRosterItem[]>>;
  fetchEventData: () => Promise<void>;
}

const blockedNotice = (reason?: string | null) =>
  `Public discovery for this event has been suspended by administration due to: "${reason || 'Policy review'}". Only an administrator can restore community discovery.`;

export function useEventDetailActions({ event, setRoster, fetchEventData }: Params) {
  const navigate = useNavigate();
  const [awardSuccessMsg, setAwardSuccessMsg] = useState<string | null>(null);
  const [approvalActionMsg, setApprovalActionMsg] = useState<string | null>(null);
  const [resendingEmailId, setResendingEmailId] = useState<string | null>(null);
  const [admittingAttendeeId, setAdmittingAttendeeId] = useState<string | null>(null);
  const [awardingAttendee, setAwardingAttendee] = useState<AttendeeRosterItem | null>(null);
  const [selectedBadgeCode, setSelectedBadgeCode] = useState<BadgeCode>('participant');
  const [isSubmittingAward, setIsSubmittingAward] = useState(false);
  const [deleteConfirmToast, setDeleteConfirmToast] = useState<AttendeeRosterItem | null>(null);
  const [isDeletingAttendee, setIsDeletingAttendee] = useState(false);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [rejectingAttendee, setRejectingAttendee] = useState<AttendeeRosterItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmittingReject, setIsSubmittingReject] = useState(false);
  const [isDeleteEventModalOpen, setIsDeleteEventModalOpen] = useState(false);
  const [isDeletingEvent, setIsDeletingEvent] = useState(false);

  const flashAward = (msg: string, ms = 4000) => {
    setAwardSuccessMsg(msg);
    setTimeout(() => setAwardSuccessMsg(null), ms);
  };

  const flashApproval = (msg: string) => {
    setApprovalActionMsg(msg);
    setTimeout(() => setApprovalActionMsg(null), 5000);
  };

  const handleResendEmail = async (att: AttendeeRosterItem) => {
    const regId = att.registrationId || att.id;
    if (!event || !regId) return;
    setResendingEmailId(regId);
    try {
      const res = await api.checkIn.resendManualNotification({ eventId: event.id, registrationId: regId });
      flashAward(res.message || `Notification email resent to ${att.email}!`, 5000);
    } catch (err: any) { alert(err.message || 'Failed to resend email notification.'); }
    finally { setResendingEmailId(null); }
  };

  const handleAdmitAttendee = async (attendee: AttendeeRosterItem) => {
    if (!event) return;
    if (event.isPublicityModerated) { alert(blockedNotice(event.publicityTakedownReason)); return; }
    const attendeeId = attendee.attendeeId || attendee.id;
    setAdmittingAttendeeId(attendeeId);
    try {
      await api.checkIn.markAttended({ eventId: event.id, attendeeId });
      flashApproval(`✓ "${attendee.name}" has been admitted and marked as attended!`);
      await fetchEventData();
    } catch (err: any) { alert(err.message || 'Failed to admit attendee.'); }
    finally { setAdmittingAttendeeId(null); }
  };

  const handleAwardBadge = async () => {
    if (!event || !awardingAttendee) return;
    const attendeeId = awardingAttendee.attendeeId || awardingAttendee.id;
    if (!validateForm(awardBadgeFormSchema, { eventId: event.id, attendeeId, badgeCode: selectedBadgeCode }).success) return;
    setIsSubmittingAward(true);
    try {
      await api.badges.awardBadge({ eventId: event.id, attendeeId, badgeCode: selectedBadgeCode });
      flashAward(`Successfully awarded "${selectedBadgeCode.toUpperCase()}" badge to ${awardingAttendee.name}!`);
      setAwardingAttendee(null);
      await fetchEventData();
    } catch (err: any) { alert(err.message || 'Failed to award badge.'); }
    finally { setIsSubmittingAward(false); }
  };

  const handleConfirmDeleteAttendee = async (attendee: AttendeeRosterItem) => {
    if (!event) return;
    if (event.isPublicityModerated) { alert(blockedNotice(event.publicityTakedownReason)); return; }
    setIsDeletingAttendee(true);
    try {
      await api.events.removeAttendee(event.id, attendee.registrationId || attendee.id);
      setRoster((prev) => prev.filter((r) => r.id !== attendee.id && r.registrationId !== attendee.registrationId));
      flashAward(`"${attendee.name}" has been removed from this event.`);
      setDeleteConfirmToast(null);
    } catch (err: any) { alert(err.message || 'Failed to remove attendee.'); }
    finally { setIsDeletingAttendee(false); }
  };

  const handleApproveAttendee = async (attendee: AttendeeRosterItem) => {
    if (!event) return;
    if (event.isPublicityModerated) { alert(blockedNotice(event.publicityTakedownReason)); return; }
    const regId = attendee.registrationId || attendee.id;
    setApprovingId(regId);
    try {
      await api.roster.approveRegistration(event.id, regId);
      flashApproval(`Approved "${attendee.name}"! Entry pass issued and confirmation emailed.`);
      await fetchEventData();
    } catch (err: any) { alert(err.message || 'Failed to approve attendee.'); }
    finally { setApprovingId(null); }
  };

  const handleConfirmRejectAttendee = async () => {
    if (!event || !rejectingAttendee) return;
    setIsSubmittingReject(true);
    try {
      await api.roster.rejectRegistration(event.id, rejectingAttendee.registrationId || rejectingAttendee.id, rejectionReason.trim() || undefined);
      flashApproval(`Registration for "${rejectingAttendee.name}" has been declined.`);
      setRejectingAttendee(null);
      setRejectionReason('');
      await fetchEventData();
    } catch (err: any) { alert(err.message || 'Failed to reject attendee.'); }
    finally { setIsSubmittingReject(false); }
  };

  const handleConfirmDeleteEvent = async () => {
    if (!event) return;
    if (event.isPublicityModerated) { alert(blockedNotice(event.publicityTakedownReason)); return; }
    setIsDeletingEvent(true);
    try {
      await api.events.delete(event.id);
      navigate('/organizer');
    } catch (err: any) {
      alert(err.message || 'Failed to delete event.');
      setIsDeletingEvent(false);
    }
  };

  return {
    awardSuccessMsg, setAwardSuccessMsg, flashAward, approvalActionMsg, setApprovalActionMsg, flashApproval,
    resendingEmailId, handleResendEmail, admittingAttendeeId, handleAdmitAttendee,
    awardingAttendee, setAwardingAttendee, selectedBadgeCode, setSelectedBadgeCode, isSubmittingAward, handleAwardBadge,
    deleteConfirmToast, setDeleteConfirmToast, isDeletingAttendee, setIsDeletingAttendee, handleConfirmDeleteAttendee,
    approvingId, handleApproveAttendee, rejectingAttendee, setRejectingAttendee, rejectionReason, setRejectionReason,
    isSubmittingReject, handleConfirmRejectAttendee, isDeleteEventModalOpen, setIsDeleteEventModalOpen,
    isDeletingEvent, handleConfirmDeleteEvent,
  };
}
