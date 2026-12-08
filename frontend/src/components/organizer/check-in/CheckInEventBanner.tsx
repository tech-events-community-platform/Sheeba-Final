import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Camera, Clock, MapPin, X } from 'lucide-react';
import type { Event } from '../../../types/event';
import { api } from '../../../services/api';

interface CheckInEventBannerProps {
  currentEvent: Event | null;
  checkedInCount: number;
  totalCount: number;
  lastActionToast: { type: 'checkin' | 'undo' | 'registered'; name: string; attendeeId: string } | null;
  onDismissToast: () => void;
}

export const CheckInEventBanner: React.FC<CheckInEventBannerProps> = ({
  currentEvent, checkedInCount, totalCount, lastActionToast, onDismissToast,
}) => {
  const timeState = currentEvent ? api.getEventTimeStatus(currentEvent) : null;

  return (
    <>
      {currentEvent && (
        <div className="bg-[#63474D] text-white p-5 rounded-3xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-serif text-lg font-bold text-white truncate max-w-lg block">{currentEvent.title}</span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${timeState === 'ongoing' ? 'bg-amber-100 text-amber-900 border border-amber-300 animate-pulse' : timeState === 'upcoming' ? 'bg-emerald-100 text-emerald-900 border border-emerald-300' : 'bg-gray-100 text-gray-700 border border-gray-200'}`}>
                {timeState === 'ongoing' ? '● Live Today — Check-in Active' : timeState === 'upcoming' ? `⏳ Scheduled for ${currentEvent.date}` : `📁 Past Event (${currentEvent.date})`}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#E8DDD7]">
              <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#FFA686]" />Event Date: {currentEvent.date}</span>
              <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#FFA686]" />{currentEvent.time || `${currentEvent.startTime} - ${currentEvent.endTime}`}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#FFA686]" />{currentEvent.location}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link to={`/organizer/events/${currentEvent.id}/scanner`} className="inline-flex items-center gap-2 bg-[#F45866] hover:bg-[#e04553] text-white px-4 py-3 rounded-2xl font-bold text-xs shadow-md transition-all shrink-0 hover:scale-105">
              <Camera className="w-4 h-4" /><span>Open QR Scanner</span>
            </Link>
            <div className="bg-white/10 px-5 py-2.5 rounded-2xl border border-white/20 text-center shrink-0">
              <span className="text-[10px] font-bold uppercase text-[#FFA686] block tracking-wider">Door Turnout ({currentEvent.date})</span>
              <span className="text-xl font-serif font-black text-white">{checkedInCount} <span className="text-xs font-normal text-[#E8DDD7]">/ {totalCount}</span></span>
            </div>
          </div>
        </div>
      )}

      {lastActionToast && (
        <div className={`p-4 rounded-2xl border text-xs font-semibold flex items-center justify-between shadow-2xs animate-fade-in ${lastActionToast.type === 'checkin' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : lastActionToast.type === 'registered' ? 'bg-purple-50 border-purple-200 text-purple-800' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
          <div className="flex items-center gap-2">
            <img src="/tick.webp" alt="Success" className="w-4 h-4 object-contain shrink-0" />
            <span>
              {lastActionToast.type === 'checkin'
                ? `✓ Marked "${lastActionToast.name}" Attended for event date (${currentEvent?.date || 'Today'}) & issued verified badge.`
                : lastActionToast.type === 'registered'
                  ? `✓ Registered "${lastActionToast.name}". Click "Mark Attended" or scan QR code to admit.`
                  : `↩ Reverted check-in for "${lastActionToast.name}".`}
            </span>
          </div>
          <button type="button" onClick={onDismissToast} className="p-1 hover:opacity-75"><X className="w-4 h-4" /></button>
        </div>
      )}
    </>
  );
};
