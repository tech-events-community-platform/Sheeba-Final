import React from 'react';
import { Calendar, MapPin } from 'lucide-react';
import type { ISponsorEventItem } from '../../../types/sponsorship';

interface SponsorReportCoverProps {
  selectedEvent: ISponsorEventItem;
  attendeesCount: number;
  recordedCount: number;
}

export const SponsorReportCover: React.FC<SponsorReportCoverProps> = ({
  selectedEvent,
  attendeesCount,
  recordedCount,
}) => (
  <div className="bg-white rounded-3xl border border-[#E8DDD7] p-8 sm:p-12 shadow-xs space-y-6 print:p-6 print:rounded-2xl print:shadow-none">
    <div className="border-b border-gray-200 pb-8 space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-stone-100 text-stone-700">
          {selectedEvent.category || 'General'}
        </span>
        <span className="text-[10px] font-mono text-gray-400 font-semibold">
          REPORT REF: SHEEBA-SPONSOR-{selectedEvent.deal_id.slice(0, 8).toUpperCase()}
        </span>
      </div>

      <div>
        <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-[#2D1F23] tracking-tight leading-tight">
          {selectedEvent.event_title}
        </h1>
        <p className="text-sm sm:text-base text-gray-600 font-medium mt-2">
          Organized by{' '}
          <strong className="text-[#2D1F23]">
            {selectedEvent.organizer?.name || 'Event Organizer'}
          </strong>
        </p>
        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-1">
          <span className="flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-stone-400" />
            <span>{selectedEvent.expected_date || 'Date TBD'}</span>
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-stone-400" />
            <span>{selectedEvent.location || 'Location TBD'}</span>
          </span>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
      <div className="p-4 rounded-2xl border border-gray-200 bg-[#FAF7F5] space-y-1">
        <span className="text-[10px] uppercase font-bold text-gray-500 block">
          Verified Check-Ins
        </span>
        <p className="font-serif text-3xl font-black text-[#2D1F23]">
          {selectedEvent.allow_attendee_sharing
            ? attendeesCount
            : selectedEvent.checked_in_count || 0}
        </p>
        <p className="text-[10px] text-gray-500 font-medium">Door check-in records</p>
      </div>

      <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/50 space-y-1">
        <span className="text-[10px] uppercase font-bold text-emerald-800 block">
          Surveys Gathered
        </span>
        <p className="font-serif text-3xl font-black text-emerald-900">{recordedCount}</p>
        <p className="text-[10px] text-emerald-700 font-medium">
          {attendeesCount > 0
            ? `${Math.round((recordedCount / attendeesCount) * 100)}% coverage`
            : 'Awaiting recordings'}
        </p>
      </div>

      <div className="p-4 rounded-2xl border border-blue-200 bg-blue-50/50 space-y-1">
        <span className="text-[10px] uppercase font-bold text-blue-800 block">Package Tier</span>
        <p className="font-serif text-lg sm:text-xl font-black text-blue-900 truncate">
          {selectedEvent.package_name || 'Title Sponsor'}
        </p>
        <p className="text-[10px] text-blue-700 font-medium">Agreed activation</p>
      </div>

      <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/50 space-y-1">
        <span className="text-[10px] uppercase font-bold text-purple-800 block">
          Pledged Amount
        </span>
        <p className="font-serif text-lg sm:text-xl font-black text-purple-900">
          {selectedEvent.pledged_amount
            ? `${selectedEvent.pledged_amount.toLocaleString()} ${selectedEvent.currency || 'ETB'}`
            : 'N/A'}
        </p>
        <p className="text-[10px] text-purple-700 font-medium">Sponsorship capital</p>
      </div>
    </div>
  </div>
);
