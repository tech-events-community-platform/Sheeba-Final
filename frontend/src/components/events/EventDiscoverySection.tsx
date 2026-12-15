import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Filter, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { DEFAULT_LANDING_CONTENT } from '../../config/landingDefaults';
import { api } from '../../services/api';
import type { Event } from '../../types/event';
import type { ExploreEventsSectionContent } from '../../types/landing';
import type { Ticket } from '../../types/ticket';
import { DiscoveryEventCard } from './DiscoveryEventCard';

interface EventDiscoverySectionProps {
  onViewTicket?: (ticket: Ticket) => void;
  registeredEventIds?: string[];
  limit?: number;
  showHeader?: boolean;
  content?: ExploreEventsSectionContent;
  disableNavigation?: boolean;
}

export const EventDiscoverySection: React.FC<EventDiscoverySectionProps> = ({
  registeredEventIds = [],
  limit,
  showHeader = true,
  content = DEFAULT_LANDING_CONTENT.exploreEvents,
  disableNavigation = false,
}) => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchPublicized = async () => {
      setLoading(true);
      try {
        const data = await api.events.getDiscoveryEvents();
        const activeEvents = data.filter((e) => !e.isPassed && e.status !== 'canceled');
        setEvents(activeEvents);
      } catch (err) {
        console.error('Failed to load discovery events:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPublicized();
  }, []);

  const handleCopyLink = (token: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = `${window.location.origin}/e/${token}`;
    navigator.clipboard.writeText(url);
    setCopiedId(token);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleRegisterClick = (event: Event) => {
    if (disableNavigation) return;
    const registerPath = `/e/${event.shareLinkToken}/register`;
    if (!isAuthenticated) {
      navigate(`/register?redirect=${encodeURIComponent(registerPath)}`);
    } else {
      navigate(registerPath);
    }
  };

  const filteredEvents = events.filter((evt) => {
    const matchesSearch =
      searchTerm.trim() === '' ||
      evt.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      evt.organizerName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType =
      selectedType === 'All' || evt.type?.toLowerCase() === selectedType.toLowerCase();

    return matchesSearch && matchesType;
  });

  const displayedEvents = limit ? filteredEvents.slice(0, limit) : filteredEvents;

  return (
    <div className="space-y-6">
      {showHeader && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8DDD7] pb-5">
          <div className="space-y-1">
            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">
              {content.heading}
            </h2>
            <p className="text-xs sm:text-sm text-[#756366] max-w-xl">
              {content.subtitle}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#AA767C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={content.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] placeholder-[#AA767C] focus:outline-none focus:ring-2 focus:ring-[#63474D] shadow-2xs"
            />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-bold text-[#756366] flex items-center gap-1 mr-1">
          <Filter className="w-3.5 h-3.5" />
          Filter:
        </span>
        {['All', 'Workshop', 'Hackathon', 'Meetup', 'Summit'].map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setSelectedType(type)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
              selectedType === type
                ? 'bg-[#63474D] text-white shadow-2xs scale-105'
                : 'bg-white text-[#756366] border border-[#E8DDD7] hover:bg-[#FAF7F5]'
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] overflow-hidden min-h-[340px] p-6 flex flex-col justify-between animate-pulse"
            >
              <div className="flex justify-between">
                <div className="h-6 w-24 bg-[#E8DDD7] rounded-full" />
                <div className="h-6 w-16 bg-[#E8DDD7] rounded-full" />
              </div>
              <div className="space-y-3">
                <div className="h-4 bg-[#E8DDD7] rounded-md w-1/3" />
                <div className="h-6 bg-[#E8DDD7] rounded-md w-3/4" />
                <div className="h-3 bg-[#E8DDD7] rounded-md w-1/2" />
                <div className="h-10 bg-[#E8DDD7] rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : displayedEvents.length === 0 ? (
        <div className="bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#F5ECE8] text-[#AA767C] flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg font-bold text-[#2D1F23]">{content.emptyTitle}</h3>
          <p className="text-xs text-[#756366] max-w-md mx-auto leading-relaxed">
            {searchTerm || selectedType !== 'All'
              ? 'No publicized events matched your search filter. Try clearing filters.'
              : content.emptyDescription}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {displayedEvents.map((evt) => (
            <DiscoveryEventCard
              key={evt.id}
              event={evt}
              isRegistered={registeredEventIds.includes(evt.id)}
              isAuthenticated={isAuthenticated}
              copiedId={copiedId}
              onRegisterClick={handleRegisterClick}
              onCopyLink={handleCopyLink}
            />
          ))}
        </div>
      )}
    </div>
  );
};
