import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PlusCircle, Store } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { Event } from '../../types/event';
import { EventExhibitorsTab } from '../../components/organizer/EventExhibitorsTab';
import { Button } from '../../components/ui/Button';
import { ExhibitorsEventDetailHeader } from '../../components/organizer/exhibitors-page/ExhibitorsEventDetailHeader';
import { ExhibitorsEventCardGrid, type EventWithCallData } from '../../components/organizer/exhibitors-page/ExhibitorsEventCardGrid';

export const OrganizerExhibitorsPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [eventsWithCall, setEventsWithCall] = useState<EventWithCallData[]>([]);
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'open' | 'not_open'>('open');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const fetchAllEventsAndCalls = async () => {
      setLoading(true);
      try {
        const evts = await api.events.getAll(user?.id);
        const myEvents = user?.role === 'ADMIN' ? evts : evts.filter((e) => e.organizerId === user?.id || !user?.id);
        const rank = { ongoing: 1, upcoming: 2, past: 3 };
        const sorted = [...myEvents].sort((a, b) => {
          const rDiff = rank[api.getEventTimeStatus(a)] - rank[api.getEventTimeStatus(b)];
          return rDiff !== 0 ? rDiff : new Date(b.date).getTime() - new Date(a.date).getTime();
        });
        const callResults = await Promise.all(
          sorted.map(async (evt) => {
            try {
              const call = await api.exhibitors.getCall(evt.id);
              return { event: evt, call, isOpen: Boolean(call && call.isEnabled && call.status === 'open') };
            } catch { return { event: evt, call: null, isOpen: false }; }
          }),
        );
        setEventsWithCall(callResults);
        setCurrentEvent(id ? sorted.find((e) => e.id === id) || null : null);
      } catch (err) { console.error('Failed to load events for exhibitors management:', err); }
      finally { setLoading(false); }
    };
    fetchAllEventsAndCalls();
  }, [user?.id, user?.role, id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-pulse py-8">
        <div className="h-8 bg-gray-200 rounded-xl w-64" /><div className="h-24 bg-gray-100 rounded-3xl" /><div className="h-96 bg-gray-100 rounded-3xl" />
      </div>
    );
  }

  if (!eventsWithCall.length) {
    return (
      <div className="max-w-4xl mx-auto py-16 text-center space-y-4">
        <div className="w-16 h-16 bg-[#63474D]/10 text-[#63474D] rounded-3xl flex items-center justify-center mx-auto"><Store className="w-8 h-8" /></div>
        <h2 className="font-serif font-bold text-2xl text-[#2D1F23]">No Events Created Yet</h2>
        <p className="text-sm text-gray-500 max-w-md mx-auto">Create your first event on Sheeba to enable exhibitor applications, configure booth space, and manage vendors.</p>
        <Button variant="primary" onClick={() => navigate('/organizer/events/create')} icon={<PlusCircle className="w-4 h-4" />}>Create Event</Button>
      </div>
    );
  }

  if (id && currentEvent) {
    return (
      <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
        <ExhibitorsEventDetailHeader
          currentEvent={currentEvent} selectedId={id} allEvents={eventsWithCall.map((x) => x.event)}
          onBack={() => navigate('/organizer/exhibitors')} onSelectEvent={(evId) => navigate(`/organizer/exhibitors/${evId}`)}
        />
        <EventExhibitorsTab eventId={id} eventTitle={currentEvent.title} />
      </div>
    );
  }

  const openEvents = eventsWithCall.filter((item) => item.isOpen);
  const notOpenEvents = eventsWithCall.filter((item) => !item.isOpen);
  const filteredList = (activeTab === 'open' ? openEvents : notOpenEvents).filter(({ event }) => {
    const q = searchQuery.trim().toLowerCase();
    return !q || event.title.toLowerCase().includes(q) || (event.location && event.location.toLowerCase().includes(q)) || (event.venueName && event.venueName.toLowerCase().includes(q));
  });

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in pb-12">
      <div className="bg-white border border-[#E8DDD7] rounded-3xl p-6 shadow-2xs space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <span className="p-2 bg-[#63474D]/10 text-[#63474D] rounded-2xl"><Store className="w-6 h-6" /></span>
              <h1 className="font-serif font-bold text-2xl text-[#2D1F23] tracking-tight">Exhibitors & Booth Management</h1>
            </div>
            <p className="text-xs text-gray-500">Select an event below to configure booth space, set pricing per square meter, review vendor applications, and manage exhibition rosters.</p>
          </div>
          <Button variant="primary" onClick={() => navigate('/organizer/events/create')} icon={<PlusCircle className="w-4 h-4" />} className="shrink-0">Create Event</Button>
        </div>
      </div>

      <ExhibitorsEventCardGrid
        activeTab={activeTab} setActiveTab={setActiveTab} searchQuery={searchQuery} setSearchQuery={setSearchQuery}
        openCount={openEvents.length} notOpenCount={notOpenEvents.length} filteredList={filteredList}
        onSelectEvent={(evId) => navigate(`/organizer/exhibitors/${evId}`)}
      />
    </div>
  );
};
