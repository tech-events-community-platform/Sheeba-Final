import React from 'react';
import { Calendar, ChevronDown, Clock, MapPin } from 'lucide-react';
import type { AssignedScannerEvent } from '../../types/event';

interface ScannerEventHeaderProps {
  assignedEvents: AssignedScannerEvent[];
  selectedEventId: string;
  setSelectedEventId: (id: string) => void;
  selectedEvent?: AssignedScannerEvent;
}

export const ScannerEventHeader: React.FC<ScannerEventHeaderProps> = ({
  assignedEvents,
  selectedEventId,
  setSelectedEventId,
  selectedEvent,
}) => (
  <div className="bg-white border border-[#E8DDD7] rounded-3xl p-5 sm:p-6 shadow-xs space-y-4">
    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#FAF7F5] text-[#63474D] border border-[#E8DDD7]">
            Assigned Event
          </span>
          {selectedEvent?.isEventToday && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
              🔴 Live Today
            </span>
          )}
        </div>

        <div className="relative inline-block">
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="font-serif font-bold text-lg sm:text-xl text-[#2D1F23] bg-transparent border-b border-[#E8DDD7] pr-8 py-1 focus:outline-none focus:border-[#63474D] cursor-pointer"
          >
            {assignedEvents.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title} {ev.isEventToday ? '(Today)' : ''}
              </option>
            ))}
          </select>
          <ChevronDown className="w-4 h-4 text-[#756366] absolute right-0 top-3 pointer-events-none" />
        </div>

        {selectedEvent && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#756366] pt-1">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#63474D]" />
              {selectedEvent.date}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#63474D]" />
              {selectedEvent.timeStr || 'All Day'}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#63474D]" />
              {selectedEvent.venueName || selectedEvent.location}
            </span>
            <span className="font-semibold text-[#63474D]">
              Org: {selectedEvent.organizerName}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="bg-[#FAF7F5] border border-[#E8DDD7] px-4 py-2.5 rounded-2xl text-center">
          <span className="block text-[10px] font-bold text-[#756366] uppercase">Your Scans</span>
          <span className="font-bold text-base sm:text-lg text-[#63474D]">
            {selectedEvent?.myScannedCount || 0}
          </span>
        </div>

        <div className="bg-[#FAF7F5] border border-[#E8DDD7] px-4 py-2.5 rounded-2xl text-center">
          <span className="block text-[10px] font-bold text-[#756366] uppercase">
            Total Checked In
          </span>
          <span className="font-bold text-base sm:text-lg text-[#2D1F23]">
            {selectedEvent?.totalAttendeesCount || 0}
          </span>
        </div>
      </div>
    </div>
  </div>
);
