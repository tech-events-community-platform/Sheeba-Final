import React from 'react';
import { ArrowLeft, Calendar, ChevronDown, Clock, MapPin, Store } from 'lucide-react';
import type { Event } from '../../../types/event';
import { Button } from '../../ui/Button';

interface ExhibitorsEventDetailHeaderProps {
  currentEvent: Event;
  selectedId: string;
  allEvents: Event[];
  onBack: () => void;
  onSelectEvent: (eventId: string) => void;
}

export const ExhibitorsEventDetailHeader: React.FC<ExhibitorsEventDetailHeaderProps> = ({
  currentEvent, selectedId, allEvents, onBack, onSelectEvent,
}) => (
  <div className="bg-white border border-[#E8DDD7] rounded-3xl p-5 sm:p-6 shadow-2xs space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-1 min-w-0">
        <div className="flex items-center gap-3">
          <Button variant="secondary" size="sm" onClick={onBack} icon={<ArrowLeft className="w-4 h-4" />} className="!px-3 !py-1.5 text-xs font-semibold text-[#63474D] border-[#E8DDD7] hover:bg-[#FAF7F5]">
            Back to All Events
          </Button>
          <div className="h-4 w-px bg-gray-200" />
          <div className="flex items-center gap-2 min-w-0">
            <span className="p-1.5 bg-[#63474D]/10 text-[#63474D] rounded-xl shrink-0"><Store className="w-4 h-4" /></span>
            <h1 className="font-serif font-bold text-lg sm:text-xl text-[#2D1F23] tracking-tight truncate">{currentEvent.title}</h1>
          </div>
        </div>
      </div>

      <div className="relative shrink-0 sm:w-64">
        <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">Switch Event</label>
        <div className="relative">
          <select value={selectedId} onChange={(e) => onSelectEvent(e.target.value)} className="w-full appearance-none px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs font-bold text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] pr-9 cursor-pointer truncate">
            {allEvents.map((event) => <option key={event.id} value={event.id}>{event.title} ({event.date})</option>)}
          </select>
          <ChevronDown className="w-4 h-4 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>
    </div>

    <div className="pt-3 border-t border-gray-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#756366]">
      <span className="flex items-center gap-1.5 font-medium"><Calendar className="w-3.5 h-3.5 text-[#AA767C]" /><span>{currentEvent.date}</span></span>
      {currentEvent.location && (
        <span className="flex items-center gap-1.5 font-medium"><MapPin className="w-3.5 h-3.5 text-[#AA767C]" /><span>{currentEvent.location} {currentEvent.venueName ? `(${currentEvent.venueName})` : ''}</span></span>
      )}
      <span className="flex items-center gap-1.5 font-medium"><Clock className="w-3.5 h-3.5 text-[#AA767C]" /><span>{currentEvent.time || `${currentEvent.startTime} - ${currentEvent.endTime}`}</span></span>
    </div>
  </div>
);
