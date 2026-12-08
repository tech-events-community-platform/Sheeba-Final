import { useState } from 'react';
import { api } from '../../../services/api';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem, BadgeCode } from '../../../types/attendance';

interface Params {
  event: Event | null;
  roster: AttendeeRosterItem[];
  displayedRegisteredList: AttendeeRosterItem[];
  attendedList: AttendeeRosterItem[];
  fetchEventData: () => Promise<void>;
  flashAward: (msg: string, ms?: number) => void;
  flashApproval: (msg: string) => void;
  setIsDeletingAttendee: (v: boolean) => void;
}

export function useEventDetailBulk({
  event, roster, displayedRegisteredList, attendedList, fetchEventData,
  flashAward, flashApproval, setIsDeletingAttendee,
}: Params) {
  const [selectedRegistrationIds, setSelectedRegistrationIds] = useState<string[]>([]);
  const [isBulkApproving, setIsBulkApproving] = useState(false);
  const [selectedAttendedIds, setSelectedAttendedIds] = useState<string[]>([]);
  const [isBulkAwarding, setIsBulkAwarding] = useState(false);
  const [bulkBadgeCode, setBulkBadgeCode] = useState<BadgeCode>('participant');

  const handleToggleRegistration = (regId: string) =>
    setSelectedRegistrationIds((prev) => (prev.includes(regId) ? prev.filter((x) => x !== regId) : [...prev, regId]));

  const handleSelectAllRegistrations = () => {
    const selectable = displayedRegisteredList.map((i) => i.registrationId || i.id);
    const allSelected = selectable.length > 0 && selectable.every((x) => selectedRegistrationIds.includes(x));
    setSelectedRegistrationIds(allSelected ? [] : selectable);
  };

  const handleBulkApprove = async () => {
    if (!event || selectedRegistrationIds.length === 0) return;
    setIsBulkApproving(true);
    try {
      await api.roster.bulkApproveRegistrations(event.id, selectedRegistrationIds);
      flashApproval(`Approved ${selectedRegistrationIds.length} applicant(s)! Entry passes issued and emails sent.`);
      setSelectedRegistrationIds([]);
      await fetchEventData();
    } catch (err: any) { alert(err.message || 'Failed to bulk approve applicants.'); }
    finally { setIsBulkApproving(false); }
  };

  const handleApproveAllPending = async () => {
    if (!event) return;
    if (event.isPublicityModerated) {
      alert(`Public discovery for this event has been suspended by administration due to: "${event.publicityTakedownReason || 'Policy review'}". Only an administrator can restore community discovery.`);
      return;
    }
    const pendingIds = roster.filter((r) => r.approvalStatus === 'pending').map((r) => r.registrationId || r.id);
    if (pendingIds.length === 0 || !window.confirm(`Approve all ${pendingIds.length} pending applications and issue their entry passes?`)) return;
    setIsBulkApproving(true);
    try {
      await api.roster.bulkApproveRegistrations(event.id, pendingIds);
      flashApproval(`Approved all ${pendingIds.length} pending applicant(s)! Passes issued and emails sent.`);
      setSelectedRegistrationIds([]);
      await fetchEventData();
    } catch (err: any) { alert(err.message || 'Failed to approve all pending applicants.'); }
    finally { setIsBulkApproving(false); }
  };

  const handleBulkDeleteRegistrations = async () => {
    if (!event || selectedRegistrationIds.length === 0) return;
    if (!window.confirm(`Are you sure you want to remove ${selectedRegistrationIds.length} registered attendee(s) from this event?`)) return;
    setIsDeletingAttendee(true);
    try {
      for (const regId of selectedRegistrationIds) await api.events.removeAttendee(event.id, regId);
      flashAward(`Removed ${selectedRegistrationIds.length} attendee(s) from event.`);
      setSelectedRegistrationIds([]);
      await fetchEventData();
    } catch (err: any) { alert(err.message || 'Failed to remove selected attendees.'); }
    finally { setIsDeletingAttendee(false); }
  };

  const handleToggleAttended = (attId: string) =>
    setSelectedAttendedIds((prev) => (prev.includes(attId) ? prev.filter((x) => x !== attId) : [...prev, attId]));

  const handleSelectAllAttended = () => {
    const selectable = attendedList.map((i) => i.attendeeId || i.id);
    const allSelected = selectable.length > 0 && selectable.every((x) => selectedAttendedIds.includes(x));
    setSelectedAttendedIds(allSelected ? [] : selectable);
  };

  const handleBulkAwardBadges = async () => {
    if (!event || selectedAttendedIds.length === 0) return;
    setIsBulkAwarding(true);
    try {
      await api.badges.bulkAwardBadges({ eventId: event.id, attendeeRosterIds: selectedAttendedIds, badgeCode: bulkBadgeCode });
      flashAward(`Successfully awarded "${bulkBadgeCode.toUpperCase()}" badge to ${selectedAttendedIds.length} attendee(s)!`, 5000);
      setSelectedAttendedIds([]);
      await fetchEventData();
    } catch (err: any) { alert(err.message || 'Failed to bulk award badges.'); }
    finally { setIsBulkAwarding(false); }
  };

  return {
    selectedRegistrationIds, setSelectedRegistrationIds, isBulkApproving,
    handleToggleRegistration, handleSelectAllRegistrations, handleBulkApprove,
    handleApproveAllPending, handleBulkDeleteRegistrations,
    selectedAttendedIds, setSelectedAttendedIds, isBulkAwarding,
    bulkBadgeCode, setBulkBadgeCode, handleToggleAttended,
    handleSelectAllAttended, handleBulkAwardBadges,
  };
}
