import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, X } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { Event } from '../../types/event';
import type { AttendeeRosterItem, BadgeCode } from '../../types/attendance';
import { AttendeeBadgeTable } from '../../components/organizer/attendee-list/AttendeeBadgeTable';
import { AttendeeIssueBadgeModal } from '../../components/organizer/attendee-list/AttendeeIssueBadgeModal';

export const AttendeeListPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>(id || '');
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null);
  const [roster, setRoster] = useState<AttendeeRosterItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isAwardModalOpen, setIsAwardModalOpen] = useState(false);
  const [targetAttendee, setTargetAttendee] = useState<AttendeeRosterItem | null>(null);
  const [badgeToAward, setBadgeToAward] = useState<BadgeCode>('participant');
  const [badgeDomain, setBadgeDomain] = useState('Frontend Architecture & Modern Web');
  const [endorsementNote, setEndorsementNote] = useState('Demonstrated practical technical proficiency and completed hands-on project milestone.');
  const [isAwarding, setIsAwarding] = useState(false);
  const [awardSuccessMsg, setAwardSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    api.events.getAll(user?.id).then((evts) => {
      const myEvents = user?.role === 'ADMIN' ? evts : evts.filter((e) => e.organizerId === user?.id || !user?.id);
      setEvents(myEvents);
      if (id) setSelectedEventId(id);
      else if (myEvents.length > 0 && !selectedEventId) setSelectedEventId(myEvents[0].id);
    }).catch((err) => console.error('Failed to load events:', err));
  }, [id, user?.id, user?.role]);

  const loadRoster = async (eventId: string) => {
    setLoading(true);
    try {
      setCurrentEvent((await api.events.getById(eventId)) || null);
      setRoster(await api.roster.getByEventId(eventId));
    } catch (e) { console.error('Failed to load roster:', e); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (selectedEventId) loadRoster(selectedEventId);
  }, [selectedEventId]);

  const filtered = roster.filter((att) =>
    (att.name.toLowerCase().includes(searchQuery.toLowerCase()) || att.email.toLowerCase().includes(searchQuery.toLowerCase())) &&
    (statusFilter === 'All' || att.status === statusFilter),
  );

  const handleConfirmAwardBadges = async () => {
    if (!selectedEventId || selectedIds.length === 0) return;
    setIsAwarding(true);
    try {
      const res = await api.badges.bulkAwardBadges({ eventId: selectedEventId, attendeeRosterIds: selectedIds, badgeCode: badgeToAward, awardedByOrganizerId: user?.id || 'demo-organizer-001' });
      setIsAwardModalOpen(false); setSelectedIds([]); setTargetAttendee(null);
      setAwardSuccessMsg(`Successfully approved & issued "${badgeToAward.toUpperCase()}" badge (${badgeDomain}) to ${res.awardedCount} attendee(s)!`);
      setTimeout(() => setAwardSuccessMsg(null), 5000);
      loadRoster(selectedEventId);
    } catch (e: any) { alert(e.message || 'Badge approval failed.'); }
    finally { setIsAwarding(false); }
  };

  return (
    <div className="space-y-6 pb-20 max-w-6xl mx-auto">
      <div className="border-b border-gray-100 pb-4">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#0e0622]">Give & Approve Badges</h1>
            <p className="text-xs text-gray-600 font-light mt-0.5">Select an event to review attendees, verify participation, and issue digital organizer badges.</p>
          </div>
          <span className="text-xs font-semibold text-[#C84B18] bg-[#FAF7F5] px-3 py-1 rounded-xl border border-gray-200 shrink-0">{user?.organization || 'GDG Addis'} • Authorized Issuer</span>
        </div>
      </div>

      {awardSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-2xs animate-fade-in">
          <div className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /><span>{awardSuccessMsg}</span></div>
          <button onClick={() => setAwardSuccessMsg(null)} className="p-1 hover:text-emerald-950"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="space-y-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 block">Select Event to Manage Attendees</span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {events.map((evt) => (
            <button key={evt.id} type="button" onClick={() => { setSelectedEventId(evt.id); setSelectedIds([]); navigate(`/organizer/badges/${evt.id}`); }} className={`p-3.5 rounded-2xl text-left transition-all border cursor-pointer ${selectedEventId === evt.id ? 'bg-[#fcf7f8] border-2 border-[#C84B18] shadow-xs' : 'bg-white border-gray-200 hover:border-gray-300 hover:bg-gray-50'}`}>
              <div className="flex items-center justify-between text-[10px] uppercase font-mono font-bold text-[#C84B18]"><span>{evt.type}</span><span className="text-gray-400 font-sans">{evt.date}</span></div>
              <h3 className="font-serif font-bold text-sm text-[#0e0622] truncate mt-1">{evt.title}</h3>
              <p className="text-[11px] text-gray-500 font-light mt-0.5">{evt.checkedInCount} checked in / {evt.registeredCount} registered</p>
            </button>
          ))}
        </div>
      </div>

      <AttendeeBadgeTable
        loading={loading} filtered={filtered} searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        statusFilter={statusFilter} setStatusFilter={setStatusFilter} selectedIds={selectedIds}
        onToggleSelectAll={() => setSelectedIds(selectedIds.length === filtered.length ? [] : filtered.map((a) => a.id))}
        onToggleSelectOne={(rId) => setSelectedIds((p) => (p.includes(rId) ? p.filter((x) => x !== rId) : [...p, rId]))}
        onOpenBulkAward={() => { if (selectedIds.length) { setTargetAttendee(null); setIsAwardModalOpen(true); } }}
        onOpenIndividualAward={(att) => { setTargetAttendee(att); setSelectedIds([att.id]); setIsAwardModalOpen(true); }}
      />

      <AttendeeIssueBadgeModal
        isOpen={isAwardModalOpen} onClose={() => setIsAwardModalOpen(false)} targetAttendee={targetAttendee}
        selectedCount={selectedIds.length} eventTitle={currentEvent?.title} badgeToAward={badgeToAward} setBadgeToAward={setBadgeToAward}
        badgeDomain={badgeDomain} setBadgeDomain={setBadgeDomain} endorsementNote={endorsementNote} setEndorsementNote={setEndorsementNote}
        isAwarding={isAwarding} onConfirm={handleConfirmAwardBadges}
      />
    </div>
  );
};
