import React from 'react';
import { FileSpreadsheet, Printer, Sliders } from 'lucide-react';
import type { ISponsorEventItem } from '../../../types/sponsorship';

interface SponsorReportsHeaderToolbarProps {
  loading: boolean;
  events: ISponsorEventItem[];
  selectedDealId: string;
  setSelectedDealId: (id: string) => void;
  selectedEvent?: ISponsorEventItem;
  attendeesCount: number;
  onOpenQuestionnaire: () => void;
  onExportCSV: () => void;
  onPrintPDF: () => void;
}

export const SponsorReportsHeaderToolbar: React.FC<SponsorReportsHeaderToolbarProps> = ({
  loading,
  events,
  selectedDealId,
  setSelectedDealId,
  selectedEvent,
  attendeesCount,
  onOpenQuestionnaire,
  onExportCSV,
  onPrintPDF,
}) => (
  <div className="flex flex-col gap-4 border-b border-gray-200 pb-4 print:hidden">
    <div>
      <div className="flex items-center gap-2 mb-1 flex-wrap">
        <span className="text-xs font-bold uppercase tracking-wider text-[#63474D]">
          Proof-of-Performance Artifact
        </span>
        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#63474D] text-white">
          Sponsor Impact Dossier
        </span>
        {selectedEvent?.allow_attendee_sharing && (
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            Attendee Sharing Active
          </span>
        )}
      </div>
      <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23] leading-tight">
        Sheeba Event Impact Report
      </h1>
    </div>

    {!loading && events.length > 0 && (
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF7F5] p-3 rounded-2xl border border-[#E8DDD7]">
        <div className="w-full sm:w-72 md:w-80">
          <select
            value={selectedDealId}
            onChange={(e) => setSelectedDealId(e.target.value)}
            className="w-full truncate px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs font-bold text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer"
          >
            {events.map((e) => (
              <option key={e.deal_id} value={e.deal_id}>
                {e.event_title} ({e.expected_date || 'Date TBD'})
              </option>
            ))}
          </select>
        </div>

        {selectedEvent && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenQuestionnaire}
              className="px-3.5 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Sliders className="w-4 h-4 text-[#63474D]" />
              <span>Questionnaire</span>
            </button>
            <button
              type="button"
              onClick={onExportCSV}
              disabled={attendeesCount === 0}
              className="px-3.5 py-1.5 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#2A7B5F]" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={onPrintPDF}
              className="px-3.5 py-1.5 rounded-xl bg-[#63474D] hover:bg-[#4E373C] text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        )}
      </div>
    )}
  </div>
);
