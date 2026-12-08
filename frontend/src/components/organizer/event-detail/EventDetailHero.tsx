import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, BarChart3, Check, Clock, Edit, Image, QrCode, Trash2 } from 'lucide-react';
import type { Event } from '../../../types/event';
import { Button } from '../../ui/Button';
import { getCalendarTile } from '../../../utils/date';
import { api } from '../../../services/api';

interface EventDetailHeroProps {
  event: Event;
  rosterCount: number;
  totalAttendedCount: number;
  pendingCount: number;
  awardSuccessMsg: string | null;
  isBulkApproving: boolean;
  onOpenEditEvent: () => void;
  onOpenDeleteEvent: () => void;
  onReviewPending: () => void;
  onApproveAllPending: () => void;
}

export const EventDetailHero: React.FC<EventDetailHeroProps> = ({
  event, rosterCount, totalAttendedCount, pendingCount, awardSuccessMsg,
  isBulkApproving, onOpenEditEvent, onOpenDeleteEvent, onReviewPending, onApproveAllPending,
}) => {
  const timeState = api.getEventTimeStatus(event);
  const banner = event.posterImageUrl || event.bannerUrl;
  const tile = getCalendarTile(event.date);

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link to="/organizer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63474D] hover:underline">
          <ArrowLeft className="w-4 h-4" /><span>Back to Dashboard</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={onOpenEditEvent} icon={<Edit className="w-4 h-4 text-[#63474D]" />}>Edit Form</Button>
          <Link to={`/organizer/check-in/${event.id}`}>
            <Button variant="accent" size="sm" icon={<QrCode className="w-4 h-4" />}>Door Check-in</Button>
          </Link>
          <Link to={`/organizer/reports/${event.id}`}>
            <Button variant="outline" size="sm" icon={<BarChart3 className="w-4 h-4" />}>View Report</Button>
          </Link>
          <Button variant="outline" size="sm" onClick={onOpenDeleteEvent} className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300" icon={<Trash2 className="w-4 h-4 text-red-600" />}>
            Delete Event
          </Button>
        </div>
      </div>

      {awardSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center justify-between shadow-2xs animate-fade-in">
          <div className="flex items-center gap-2">
            <img src="/tick.webp" alt="Success" className="w-4 h-4 object-contain shrink-0" />
            <span>{awardSuccessMsg}</span>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex flex-col md:flex-row gap-6 items-start">
          {banner ? (
            <div className="relative w-auto max-w-full md:max-w-md h-44 sm:h-48 bg-[#FAF7F5] border border-gray-200/80 rounded-2xl shrink-0 overflow-hidden shadow-2xs flex items-center justify-center">
              <img src={banner} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-35 select-none pointer-events-none" />
              <img src={banner} alt={event.title} className="relative z-10 h-full w-auto max-w-full object-contain rounded-2xl" />
            </div>
          ) : (
            <div className="w-44 sm:w-48 h-44 sm:h-48 bg-[#FAF7F5] border border-gray-200/80 rounded-2xl flex items-center justify-center text-gray-400 shrink-0">
              <Image className="w-8 h-8" />
            </div>
          )}

          <div className="space-y-2.5 flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-bold uppercase tracking-wider text-[#63474D]">{event.type}</span>
              <span className="text-gray-300">•</span>
              <span className={`font-semibold uppercase text-[11px] tracking-wider ${timeState === 'ongoing' ? 'text-amber-700 font-bold' : timeState === 'upcoming' ? 'text-emerald-700 font-bold' : 'text-gray-500'}`}>
                {timeState === 'ongoing' ? 'Ongoing Today' : timeState === 'upcoming' ? 'Upcoming' : 'Past Event'}
              </span>
              <span className="text-gray-300">•</span>
              <span className="font-bold text-[#2D1F23]">{event.isPaid ? `${event.ticketPrice} ETB` : 'FREE ADMISSION'}</span>
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#2D1F23]">{event.title}</h1>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-1.5 text-xs text-[#756366]">
              <span className="flex items-center gap-1.5">
                <img src="/calendar.webp" alt="Calendar" className="w-4 h-4 object-contain shrink-0" />
                {tile.weekday ? `${tile.weekday}, ${tile.fullDate}` : event.date}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#AA767C]" />
                {event.time || `${event.startTime} - ${event.endTime}`}
              </span>
              <span className="flex items-center gap-1.5">
                <img src="/location.webp" alt="Location" className="w-4 h-4 object-contain shrink-0" />
                {event.location} {event.venueName && `(${event.venueName})`}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Registered</span>
                <span className="font-bold text-lg text-[#2D1F23]">{event.registeredCount || rosterCount}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Checked In</span>
                <span className="font-bold text-lg text-[#2A7B5F]">{totalAttendedCount}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block">Capacity</span>
                <span className="font-bold text-lg text-[#63474D]">{event.capacity}</span>
              </div>
              {event.requiresApproval && (
                <div>
                  <span className="text-[10px] uppercase font-bold text-amber-600 block">Pending Review</span>
                  <span className="font-bold text-lg text-amber-700">{pendingCount}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {event.requiresApproval && pendingCount > 0 && (
          <div className="bg-amber-50/90 border border-amber-200/90 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-amber-100 text-amber-800 rounded-xl shrink-0"><Clock className="w-4 h-4" /></div>
              <div>
                <p className="text-xs font-bold text-amber-900">
                  {pendingCount} Attendee Application{pendingCount === 1 ? '' : 's'} Awaiting Organizer Approval
                </p>
                <p className="text-[11px] text-amber-700 mt-0.5">
                  Review applicant questionnaire responses and approve or decline registrations before issuing entry passes.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-start sm:self-auto">
              <button type="button" onClick={onReviewPending} className="px-3.5 py-1.5 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold cursor-pointer shadow-2xs transition-colors">
                Review ({pendingCount})
              </button>
              <button type="button" disabled={isBulkApproving} onClick={onApproveAllPending} className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-2xs transition-colors inline-flex items-center gap-1.5" title="Approve all pending applications and issue passes">
                <Check className="w-3.5 h-3.5" /><span>{isBulkApproving ? 'Approving...' : `Approve All (${pendingCount})`}</span>
              </button>
            </div>
          </div>
        )}

        {event.description && (
          <div className="space-y-1 pt-2 border-t border-gray-100">
            <h3 className="font-serif font-bold text-sm text-[#2D1F23]">Description</h3>
            <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{event.description}</p>
          </div>
        )}
      </div>
    </>
  );
};
