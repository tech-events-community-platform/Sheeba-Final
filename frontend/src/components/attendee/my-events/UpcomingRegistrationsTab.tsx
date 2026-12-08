import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, ExternalLink, QrCode, Sparkles, X } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import type { RegisteredEventEntry } from './useMyEvents';

interface UpcomingRegistrationsTabProps {
  upcomingEvents: RegisteredEventEntry[];
  pastEventsCount: number;
  onDiscover: () => void;
  onViewPast: () => void;
  onViewTicketQr: (ticketId: string) => void;
}

export const UpcomingRegistrationsTab: React.FC<UpcomingRegistrationsTabProps> = ({
  upcomingEvents,
  pastEventsCount,
  onDiscover,
  onViewPast,
  onViewTicketQr,
}) => (
  <div className="space-y-4">
    {upcomingEvents.length === 0 ? (
      <div className="bg-white rounded-3xl p-10 text-center border border-[#E8DDD7] space-y-3 shadow-xs">
        <img src="/calendar.webp" alt="Calendar" className="w-10 h-10 object-contain mx-auto" />
        <h3 className="font-serif text-base font-bold text-[#2D1F23]">No Upcoming Registrations</h3>
        <p className="text-xs text-[#756366] font-light max-w-md mx-auto">
          You haven't registered for any upcoming events yet. Discover verified hackathons, workshops, and meetups happening in Ethiopia.
        </p>
        <div className="pt-2 flex flex-wrap justify-center gap-2">
          <Button
            variant="accent"
            size="sm"
            onClick={onDiscover}
            icon={<Sparkles className="w-3.5 h-3.5" />}
          >
            Explore Sheeba Events
          </Button>
          {pastEventsCount > 0 && (
            <Button variant="outline" size="sm" onClick={onViewPast}>
              View Past Events ({pastEventsCount})
            </Button>
          )}
        </div>
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-4">
        {upcomingEvents.map(({ ticket, event, isPending, isRejected }) => (
          <div
            key={ticket.id}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8DDD7] hover:border-[#63474D] transition-all shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5"
          >
            <div className="space-y-2.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" className="uppercase font-mono text-[10px]">
                  {event.type || ticket.eventType}
                </Badge>
                {isPending ? (
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Pending Organizer Approval</span>
                  </div>
                ) : isRejected ? (
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-red-700 bg-red-50 border border-red-200 px-2.5 py-0.5 rounded-full">
                    <X className="w-3.5 h-3.5 text-red-600" />
                    <span>Application Declined</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2A7B5F] bg-[#2A7B5F]/10 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Registration Confirmed</span>
                  </div>
                )}
                <span className="font-mono text-[10px] text-[#756366] bg-[#FAF7F5] border border-[#E8DDD7] px-2 py-0.5 rounded">
                  Pass: {ticket.id}
                </span>
              </div>

              <div>
                <h3 className="font-serif font-bold text-lg text-[#2D1F23] leading-snug">
                  {event.title || ticket.eventTitle}
                </h3>
                {event.organizerName && (
                  <p className="text-xs font-semibold text-[#AA767C] mt-0.5">
                    Hosted by {event.organizerName}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#756366] pt-1">
                <div className="flex items-center gap-1.5">
                  <img
                    src="/calendar.webp"
                    alt="Calendar"
                    className="w-3.5 h-3.5 object-contain shrink-0"
                  />
                  <span className="font-medium text-[#2D1F23]">
                    {event.date || ticket.eventDate}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#63474D]" />
                  <span>{event.time || ticket.eventTime}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <img
                    src="/location.webp"
                    alt="Location"
                    className="w-3.5 h-3.5 object-contain shrink-0"
                  />
                  <span className="truncate">
                    {event.venueName || event.location || ticket.eventLocation}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-row md:flex-col items-center sm:items-end gap-2 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-[#E8DDD7]">
              {isPending ? (
                <Link to={`/app/ticket/${ticket.eventId}`} className="w-full md:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    icon={<Clock className="w-3.5 h-3.5 text-amber-700" />}
                    className="w-full md:w-auto border-amber-200 bg-amber-50/50 text-amber-900"
                  >
                    Check Status
                  </Button>
                </Link>
              ) : isRejected ? (
                <Link to={`/e/${ticket.eventId}`} className="w-full md:w-auto">
                  <Button type="button" variant="outline" size="sm" className="w-full md:w-auto">
                    Event Info
                  </Button>
                </Link>
              ) : (
                <>
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => onViewTicketQr(ticket.id)}
                    icon={<QrCode className="w-4 h-4" />}
                    className="w-full md:w-auto"
                  >
                    View QR Pass
                  </Button>
                  <Link to={`/app/ticket/${ticket.eventId}`} className="w-full md:w-auto">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      icon={<ExternalLink className="w-3.5 h-3.5" />}
                      className="w-full md:w-auto"
                    >
                      Pass View
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
