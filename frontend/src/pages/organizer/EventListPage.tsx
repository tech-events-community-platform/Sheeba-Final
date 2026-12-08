import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import type { Event } from '../../types/event';
import { Button } from '../../components/ui/Button';
import { EventDetailModal } from '../../components/organizer/EventDetailModal';
import { EventDeleteModal, OrganizerEventListRow } from '../../components/organizer/events-list/OrganizerEventListRow';

export const EventListPage: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedModalEvent, setSelectedModalEvent] = useState<Event | null>(null);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState<string | null>(null);

  const fetchEvents = async () => {
    setLoading(true);
    setEvents(await api.events.getAll(user?.id));
    setLoading(false);
  };

  useEffect(() => { fetchEvents(); }, [user?.id]);

  const handleCopyLink = (token: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(`${window.location.origin}/e/${token}`);
    setCopiedId(token);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleConfirmDelete = async () => {
    if (!eventToDelete) return;
    setIsDeleting(true);
    try {
      await api.events.delete(eventToDelete.id);
      setDeleteSuccessMsg(`"${eventToDelete.title}" has been permanently deleted.`);
      setTimeout(() => setDeleteSuccessMsg(null), 5000);
      setEventToDelete(null);
      await fetchEvents();
    } catch (err: any) { alert(err.message || 'Failed to delete event.'); }
    finally { setIsDeleting(false); }
  };

  const filteredEvents = events.filter((evt) =>
    (statusFilter === 'All' || evt.status === statusFilter) &&
    (evt.title.toLowerCase().includes(searchQuery.toLowerCase()) || evt.location.toLowerCase().includes(searchQuery.toLowerCase())),
  );

  return (
    <div className="space-y-6 pb-16 max-w-5xl mx-auto">
      {deleteSuccessMsg && (
        <div className="bg-[#2A7B5F]/10 border border-[#2A7B5F]/30 p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-semibold text-[#2A7B5F] animate-fade-in">
          <span>{deleteSuccessMsg}</span>
          <button type="button" onClick={() => setDeleteSuccessMsg(null)} className="p-1 hover:bg-[#2A7B5F]/20 rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">My Events</h1>
          <p className="text-xs text-gray-500 font-light">Overview of your single-day events, share links, and check-in rosters. Click any card to inspect full details.</p>
        </div>
        <Link to="/organizer/events/create"><Button variant="primary" icon={<PlusCircle className="w-4 h-4" />}>Create New Event</Button></Link>
      </div>

      <div className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search events by title or location..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
        <div className="flex gap-1.5 overflow-x-auto">
          {['All', 'open', 'completed', 'closed'].map((status) => (
            <button key={status} onClick={() => setStatusFilter(status)} className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${statusFilter === status ? 'bg-[#63474D] text-white shadow-2xs' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>
              {status === 'open' ? 'Active' : status}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">{[1, 2, 3].map((i) => <div key={i} className="h-28 bg-gray-100 rounded-2xl" />)}</div>
      ) : filteredEvents.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-gray-200 space-y-3 shadow-2xs">
          <img src="/calendar.webp" alt="Calendar" className="w-10 h-10 object-contain mx-auto" />
          <h3 className="font-serif text-base font-bold text-[#2D1F23]">No events found</h3>
          <p className="text-xs text-gray-500 font-light">Set up registration, door QR scanner, and sponsor reports.</p>
          <Link to="/organizer/events/create"><Button variant="primary" icon={<PlusCircle className="w-4 h-4" />}>Create Event Now</Button></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredEvents.map((evt) => (
            <OrganizerEventListRow
              key={evt.id} evt={evt} copiedId={copiedId} onSelect={setSelectedModalEvent}
              onCopyLink={handleCopyLink} onRequestDelete={(ev, e) => { e.stopPropagation(); setEventToDelete(ev); }}
            />
          ))}
        </div>
      )}

      <EventDetailModal
        event={selectedModalEvent} isOpen={!!selectedModalEvent} onClose={() => setSelectedModalEvent(null)}
        onDeleteClick={(ev) => setEventToDelete(ev)}
        onEventUpdated={(updated) => { setEvents((p) => p.map((e) => (e.id === updated.id ? updated : e))); setSelectedModalEvent(updated); }}
      />

      <EventDeleteModal eventToDelete={eventToDelete} isDeleting={isDeleting} onClose={() => setEventToDelete(null)} onConfirm={handleConfirmDelete} />
    </div>
  );
};
