import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../../../services/api';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem } from '../../../types/attendance';

export function useEventDetail(id?: string) {
  const [event, setEvent] = useState<Event | null>(null);
  const [roster, setRoster] = useState<AttendeeRosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeredSearch, setRegisteredSearch] = useState('');
  const [attendedSearch, setAttendedSearch] = useState('');
  const [activeMainTab, setActiveMainTab] = useState<'attendees' | 'exhibitors' | 'scanners'>('attendees');
  const [approvalTab, setApprovalTab] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [copiedLink, setCopiedLink] = useState(false);
  const [togglingPublicize, setTogglingPublicize] = useState(false);

  const fetchEventData = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const evt = await api.events.getById(id);
      setEvent(evt || null);
      const rosterData = await api.roster.getByEventId(id);
      setRoster(rosterData);
    } catch (err) {
      console.error('Failed to load event details:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchEventData();
  }, [fetchEventData]);

  const handleCopyLink = () => {
    if (!event) return;
    if (event.isPublicityModerated) {
      alert(`Public discovery for this event has been suspended by administration due to: "${event.publicityTakedownReason || 'Policy review'}". Only an administrator can restore community discovery.`);
      return;
    }
    navigator.clipboard.writeText(`${window.location.origin}/e/${event.shareLinkToken}`);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleTogglePublicize = async () => {
    if (!event) return;
    if (event.isPublicityModerated) {
      alert(`Public discovery for this event was suspended by administration due to: "${event.publicityTakedownReason || 'Policy review'}". Only an administrator can restore community discovery.`);
      return;
    }
    setTogglingPublicize(true);
    try {
      const nextStatus = !event.isPublicized;
      const updated = await api.events.update(event.id, { isPublicized: nextStatus });
      setEvent((prev) => (prev ? { ...prev, isPublicized: nextStatus } : updated));
    } catch (err: any) {
      console.error('Failed to toggle publicize status:', err);
      alert(err.message || 'Failed to update discovery status.');
    } finally {
      setTogglingPublicize(false);
    }
  };

  const registeredList = useMemo(() => roster.filter((item) => {
    const q = registeredSearch.toLowerCase().trim();
    return !q || item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q);
  }), [roster, registeredSearch]);

  const pendingCount = useMemo(() => roster.filter((r) => r.approvalStatus === 'pending').length, [roster]);
  const approvedCount = useMemo(() => roster.filter((r) => !r.approvalStatus || r.approvalStatus === 'approved').length, [roster]);
  const rejectedCount = useMemo(() => roster.filter((r) => r.approvalStatus === 'rejected').length, [roster]);

  const displayedRegisteredList = useMemo(() => registeredList.filter((item) => {
    if (approvalTab === 'pending') return item.approvalStatus === 'pending';
    if (approvalTab === 'approved') return !item.approvalStatus || item.approvalStatus === 'approved';
    if (approvalTab === 'rejected') return item.approvalStatus === 'rejected';
    return true;
  }), [registeredList, approvalTab]);

  const attendedList = useMemo(() => roster.filter((item) => {
    const isAttended = item.status === 'Checked in' || item.badges?.includes('attended');
    if (!isAttended) return false;
    const q = attendedSearch.toLowerCase().trim();
    return !q || item.name.toLowerCase().includes(q) || item.email.toLowerCase().includes(q);
  }), [roster, attendedSearch]);

  const totalAttendedCount = useMemo(
    () => roster.filter((r) => r.status === 'Checked in' || r.badges?.includes('attended')).length,
    [roster],
  );

  return {
    event, setEvent, roster, setRoster, loading, fetchEventData,
    registeredSearch, setRegisteredSearch, attendedSearch, setAttendedSearch,
    activeMainTab, setActiveMainTab, approvalTab, setApprovalTab,
    copiedLink, handleCopyLink, togglingPublicize, handleTogglePublicize,
    registeredList, pendingCount, approvedCount, rejectedCount,
    displayedRegisteredList, attendedList, totalAttendedCount,
  };
}
