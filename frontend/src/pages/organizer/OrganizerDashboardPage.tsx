import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import type { Event } from '../../types/event';
import { Button } from '../../components/ui/Button';
import { OrganizerProfileBanner } from '../../components/organizer/dashboard/OrganizerProfileBanner';
import { DeleteOrganizerEventModal, OrganizerEventRowCard } from '../../components/organizer/dashboard/OrganizerEventRowCard';

export const OrganizerDashboardPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteEventTarget, setDeleteEventTarget] = useState<Event | null>(null);
  const [isDeletingEvent, setIsDeletingEvent] = useState(false);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api.events.getAll(user?.id).then(setEvents).catch((err) => console.error('Failed to load events:', err)).finally(() => setLoading(false));
  }, [user?.id]);

  const handleCopyLink = (token: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${window.location.origin}/e/${token}`);
    setCopiedId(token);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleConfirmDeleteEvent = async () => {
    if (!deleteEventTarget) return;
    setIsDeletingEvent(true);
    try {
      await api.events.delete(deleteEventTarget.id);
      setEvents((prev) => prev.filter((e) => e.id !== deleteEventTarget.id));
      setDeleteSuccessMsg(`Event "${deleteEventTarget.title}" was successfully deleted.`);
      setTimeout(() => setDeleteSuccessMsg(null), 4000);
      setDeleteEventTarget(null);
    } catch (err: any) { alert(err.message || 'Failed to delete event.'); }
    finally { setIsDeletingEvent(false); }
  };

  const sortedEvents = [...events].sort((a, b) => {
    const sA = api.getEventTimeStatus(a), sB = api.getEventTimeStatus(b);
    const rank = { ongoing: 1, upcoming: 2, past: 3 };
    if (rank[sA] !== rank[sB]) return rank[sA] - rank[sB];
    const dA = new Date(a.date).getTime(), dB = new Date(b.date).getTime();
    return sA === 'past' ? dB - dA : dA - dB;
  });

  const getCountLabel = (evt: Event, state: 'ongoing' | 'upcoming' | 'past') => {
    const reg = evt.registeredCount || 0, checked = evt.checkedInCount || 0;
    if (state === 'upcoming') return `${reg} registered`;
    return state === 'ongoing' ? `${reg} registered · ${checked} checked in` : `${reg} registered · ${checked} attended`;
  };

  const activeEvents = events.filter((e) => {
    const st = api.getEventTimeStatus(e);
    return st === 'ongoing' || st === 'upcoming';
  }).length;
  const totalRegistrations = events.reduce((acc, curr) => acc + (curr.registeredCount || 0), 0);
  const totalCheckIns = events.reduce((acc, curr) => acc + (curr.checkedInCount || 0), 0);

  return (
    <div className="space-y-6 pb-16 w-full">
      <DeleteOrganizerEventModal target={deleteEventTarget} isDeleting={isDeletingEvent} onCancel={() => setDeleteEventTarget(null)} onConfirm={handleConfirmDeleteEvent} />

      {deleteSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-2xs animate-fade-in">
          <div className="flex items-center gap-2"><img src="/tick.webp" alt="Success" className="w-4 h-4 object-contain shrink-0" /><span>{deleteSuccessMsg}</span></div>
        </div>
      )}

      <OrganizerProfileBanner user={user} />

      <div className="flex flex-col lg:flex-row items-start gap-8">
        <div className="flex-1 min-w-0 space-y-4 w-full">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-bold text-[#2D1F23]">Your Events</h2>
            <span className="text-xs text-gray-500 font-medium">{sortedEvents.length} event{sortedEvents.length === 1 ? '' : 's'} (Sorted: Ongoing → Upcoming → Past)</span>
          </div>

          {loading ? (
            <div className="space-y-3 animate-pulse">{[1, 2, 3].map((i) => <div key={i} className="h-32 bg-gray-100 rounded-2xl" />)}</div>
          ) : sortedEvents.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] text-center space-y-4 shadow-xs">
              <div className="w-14 h-14 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto"><img src="/calendar.webp" alt="Calendar" className="w-7 h-7 object-contain" /></div>
              <div className="space-y-1">
                <h3 className="font-serif font-bold text-lg text-[#2D1F23]">No Events Created Yet</h3>
                <p className="text-xs text-[#756366] max-w-sm mx-auto">Create your first single-day workshop, hackathon, or meetup to accept registrations, check people in, and award badges.</p>
              </div>
              <Link to="/organizer/events/create"><Button variant="primary" icon={<PlusCircle className="w-4 h-4" />}>Create Your First Event</Button></Link>
            </div>
          ) : (
            <div className="space-y-3.5">
              {sortedEvents.map((evt) => {
                const state = api.getEventTimeStatus(evt);
                return (
                  <OrganizerEventRowCard
                    key={evt.id} evt={evt} state={state} countLabel={getCountLabel(evt, state)} copiedId={copiedId}
                    onNavigate={(id) => navigate(`/organizer/events/${id}`)} onCopyLink={handleCopyLink} onRequestDelete={setDeleteEventTarget}
                  />
                );
              })}
            </div>
          )}
        </div>

        <div className="w-full lg:w-48 xl:w-56 shrink-0 pt-1">
          <div className="grid grid-cols-[max-content_auto] gap-x-2.5 gap-y-2 text-xs items-baseline">
            <span className="text-[#756366] font-medium">Total events:</span><span className="font-bold text-[#2D1F23] text-sm">{events.length}</span>
            <span className="text-[#756366] font-medium">Upcoming:</span><span className="font-bold text-[#2D1F23] text-sm">{activeEvents}</span>
            <span className="text-[#756366] font-medium">Total Registrations:</span><span className="font-bold text-[#2D1F23] text-sm">{totalRegistrations}</span>
            <span className="text-[#756366] font-medium">Verified attendance:</span><span className="font-bold text-[#2A7B5F] text-sm">{totalCheckIns}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
