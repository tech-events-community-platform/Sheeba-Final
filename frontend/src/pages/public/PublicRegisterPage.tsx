import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Clock, AlertCircle } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import type { Event } from '../../types/event';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { getCalendarTile, isEventPassed } from '../../utils/date';
import { EventPublicExhibitorsSection } from '../../components/public/EventPublicExhibitorsSection';
import { PublicEventPosterColumn } from '../../components/public/PublicEventPosterColumn';
import { PublicEventRegistrationBlock } from '../../components/public/PublicEventRegistrationBlock';

export const PublicRegisterPage: React.FC = () => {
  const { token, id } = useParams<{ token?: string; id?: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAlreadyRegistered, setIsAlreadyRegistered] = useState(false);

  useEffect(() => {
    const fetchEventAndStatus = async () => {
      setLoading(true);
      try {
        let fetched: Event | null = null;
        if (token) {
          fetched = await api.events.getByShareToken(token);
        } else if (id) {
          fetched = await api.events.getById(id);
        }
        setEvent(fetched);

        if (fetched && user) {
          try {
            const ticket = await api.registration.getTicketByEvent(fetched.id, user.id);
            if (ticket) setIsAlreadyRegistered(true);
          } catch {
            // Not registered
          }
        }
      } catch (e) {
        console.error('Failed to load event:', e);
      } finally {
        setLoading(false);
      }
    };

    fetchEventAndStatus();
  }, [token, id, user]);

  const organizerSocials = React.useMemo(() => {
    if (event?.organizerSocials) return event.organizerSocials;
    try {
      const stored =
        (event?.organizerId && localStorage.getItem(`sheeba_organizer_socials_${event.organizerId}`)) ||
        localStorage.getItem('sheeba_organizer_socials');
      if (stored) return JSON.parse(stored);
    } catch {
      // ignore
    }
    return null;
  }, [event]);

  const hasSocials = Boolean(
    organizerSocials &&
      (organizerSocials.telegram || organizerSocials.x || organizerSocials.tiktok || organizerSocials.youtube)
  );

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-20 px-4">
        <div className="animate-pulse space-y-6">
          <div className="h-10 bg-[#E8DDD7]/50 w-2/3 rounded-xl"></div>
          <div className="h-64 bg-[#E8DDD7]/50 rounded-3xl"></div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-[#AA767C] mx-auto" />
        <h2 className="font-serif text-2xl font-bold text-[#2D1F23]">Event Not Found</h2>
        <p className="text-xs text-[#756366]">
          This event link may be invalid, closed, or the event was removed by the organizer.
        </p>
        <Link to="/login">
          <Button variant="outline" size="sm">Sign In to Sheba</Button>
        </Link>
      </div>
    );
  }

  const isPassed = Boolean(event.isPassed || isEventPassed(event.date || (event as any).rawDate));
  const isFull = Boolean(
    isPassed || event.isFull || (event.capacity > 0 && event.registeredCount >= event.capacity) || event.status === 'closed' || event.status === 'completed'
  );

  const posterImage =
    event.posterImageUrl ||
    event.bannerUrl ||
    'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80';

  const cal = getCalendarTile(event.date);
  const displayOrganization =
    event.organizationName ||
    (event as any).organizer_organization ||
    (event as any).organizerOrganization ||
    (user && (user.role === 'ORGANIZER' || user.id === event.organizerId) && user.organization ? user.organization : '') ||
    (event.organizerName && event.organizerName !== user?.name ? event.organizerName : '') ||
    user?.organization ||
    event.organizerName ||
    'Organization';

  return (
    <div className="w-full pt-2 sm:pt-4 pb-12 px-3 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-7">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-6 order-2 lg:order-1">
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="primary" className="uppercase font-mono text-xs sm:text-sm py-1.5 px-4 rounded-xl shadow-xs font-bold">
                {event.type}
              </Badge>
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#2D1F23] tracking-tight leading-tight">
              {event.title}
            </h1>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 pt-1">
              <div className="flex items-start gap-3.5">
                <div className="flex flex-col items-center justify-center shrink-0 text-center w-10 pt-0.5">
                  <span className="text-[11px] font-bold text-[#63474D] uppercase leading-tight tracking-wider">{cal.month}</span>
                  <span className="text-xl font-extrabold text-[#2D1F23] leading-tight">{cal.day}</span>
                </div>
                <div className="space-y-1">
                  <p className="text-xs sm:text-sm font-bold text-[#2D1F23]">
                    {cal.weekday ? `${cal.weekday}, ${cal.fullDate}` : event.date}
                  </p>
                  <p className="text-xs text-[#756366] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#AA767C] shrink-0" />
                    <span>{event.time || `${event.startTime} - ${event.endTime}`}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-6 flex items-center justify-center shrink-0 pt-0.5">
                  <img src="/location.webp" alt="Location" className="w-5 h-5 object-contain" />
                </div>
                <div className="space-y-0.5 min-w-0">
                  <p className="text-xs sm:text-sm font-bold text-[#2D1F23] break-words">
                    {event.venueName || event.location}
                  </p>
                  {event.venueName && event.location && event.venueName !== event.location && (
                    <p className="text-xs text-[#756366] break-words leading-relaxed">{event.location}</p>
                  )}
                </div>
              </div>
            </div>

            <PublicEventRegistrationBlock
              eventId={event.id}
              isPassed={isPassed}
              isFull={isFull}
              isAlreadyRegistered={isAlreadyRegistered}
              isAuthenticated={isAuthenticated}
              user={user}
              onRegisterClick={() => {
                const targetUrl = token ? `/e/${token}/register` : `/events/${event.id}/register/form`;
                navigate(targetUrl);
              }}
            />

            <div className="pt-2">
              <div className="rounded-2xl overflow-hidden border border-white/25 shadow-sm max-w-3xl">
                <div className="bg-[#63474D] px-6 py-3.5 rounded-t-2xl">
                  <h2 className="font-serif font-bold text-base sm:text-lg text-white">About Event</h2>
                </div>
                <div className="bg-white/20 backdrop-blur-md p-6 border-x border-b border-white/25 rounded-b-2xl">
                  <p className="text-xs sm:text-sm text-black font-medium leading-relaxed whitespace-pre-line">
                    {event.description}
                  </p>
                </div>
              </div>
            </div>

            <EventPublicExhibitorsSection eventId={event.id} />
          </div>

          <PublicEventPosterColumn
            title={event.title}
            posterImage={posterImage}
            displayOrganization={displayOrganization}
            eventMonthYear={cal.monthYear}
            organizerSocials={organizerSocials}
            hasSocials={hasSocials}
          />
        </div>
      </div>
    </div>
  );
};
