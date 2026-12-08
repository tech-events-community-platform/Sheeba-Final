import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, ExternalLink } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import type { RegisteredEventEntry } from './useMyEvents';

export const PastRegistrationsTab: React.FC<{ pastEvents: RegisteredEventEntry[] }> = ({
  pastEvents,
}) => (
  <div className="space-y-4">
    {pastEvents.length === 0 ? (
      <div className="bg-white rounded-3xl p-10 text-center border border-[#E8DDD7] space-y-3 shadow-xs">
        <Clock className="w-10 h-10 text-[#AA767C] mx-auto" />
        <h3 className="font-serif text-base font-bold text-[#2D1F23]">No Past Events</h3>
        <p className="text-xs text-[#756366] font-light max-w-md mx-auto">
          Once events you have registered for pass their scheduled dates, they will automatically appear here with your turnout records and badges.
        </p>
      </div>
    ) : (
      <div className="grid grid-cols-1 gap-4">
        {pastEvents.map(({ ticket, event, isAttended }) => (
          <div
            key={ticket.id}
            className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8DDD7] transition-all shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5"
          >
            <div className="space-y-2.5 flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="primary" className="uppercase font-mono text-[10px]">
                  {event.type || ticket.eventType}
                </Badge>
                {isAttended ? (
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1b4332] bg-[#1b4332]/10 px-2.5 py-0.5 rounded-full border border-[#1b4332]/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified Attended</span>
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold text-stone-700 bg-stone-100 px-2.5 py-0.5 rounded-full border border-stone-300">
                    <Clock className="w-3.5 h-3.5 text-stone-500" />
                    <span>Event Concluded • Pass Expired</span>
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
              {isAttended && (
                <Link to="/app/badges" className="w-full md:w-auto">
                  <Button type="button" variant="primary" size="sm" className="w-full md:w-auto">
                    View Badges
                  </Button>
                </Link>
              )}

              <Link to={`/app/ticket/${ticket.eventId}`} className="w-full md:w-auto">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  icon={<ExternalLink className="w-3.5 h-3.5" />}
                  className="w-full md:w-auto"
                >
                  Pass Record
                </Button>
              </Link>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);
