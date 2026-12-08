import React from 'react';
import { Activity, FileSpreadsheet, RefreshCw, Users } from 'lucide-react';
import type { IExhibitorBooth, IExhibitorBoothVisitor } from '../../../types/exhibitor';
import { BoothVisitorsTable } from './BoothVisitorsTable';

interface BoothTurnoutSectionProps {
  booth: IExhibitorBooth;
  inlineVisitors: IExhibitorBoothVisitor[] | undefined;
  isLoading: boolean;
  deletingVisitorId: string | null;
  onExportCSV: (booth: IExhibitorBooth) => void;
  onDeleteVisitor: (boothId: string, visitorId: string) => void;
}

export const BoothTurnoutSection: React.FC<BoothTurnoutSectionProps> = ({
  booth,
  inlineVisitors,
  isLoading,
  deletingVisitorId,
  onExportCSV,
  onDeleteVisitor,
}) => {
  if (booth.status !== 'confirmed') return null;

  return (
    <div className="p-4 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-bold text-[#63474D] flex items-center gap-1.5 uppercase tracking-wider">
          <Activity className="w-3.5 h-3.5 text-[#63474D]" />Event Turnout &amp; Booth Metrics
        </span>
        <span className="text-[10px] text-gray-400">Exhibitor View (attendee PII protected)</span>
      </div>

      <div className="grid grid-cols-3 gap-3 pt-1">
        <div className="bg-white p-3 rounded-xl border border-gray-100 text-center">
          <span className="text-[10px] uppercase font-bold text-gray-400 block">Registered Attendees</span>
          <strong className="text-base text-[#2D1F23] font-serif">{(booth.turnout?.totalRegistered || 0).toLocaleString()}</strong>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-100 text-center">
          <span className="text-[10px] uppercase font-bold text-gray-400 block">Verified Check-Ins</span>
          <strong className="text-base text-emerald-700 font-serif">{(booth.turnout?.totalCheckedIn || 0).toLocaleString()}</strong>
        </div>
        <div className="bg-white p-3 rounded-xl border border-gray-100 text-center">
          <span className="text-[10px] uppercase font-bold text-gray-400 block">Booth Visitors Logged</span>
          <strong className="text-base text-[#63474D] font-serif">{(booth.turnout?.totalVisitorsLogged || 0).toLocaleString()}</strong>
        </div>
      </div>

      {(booth.turnout?.totalVisitorsLogged || 0) > 0 && (
        <div className="pt-3 border-t border-[#E8DDD7]/70 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[#63474D]" />
              <h4 className="text-xs font-bold text-[#2D1F23]">
                Logged Booth Visitors ({inlineVisitors?.length ?? booth.turnout?.totalVisitorsLogged ?? 0})
              </h4>
            </div>
            <button
              type="button"
              onClick={() => onExportCSV(booth)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg border border-emerald-200 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />Export CSV
            </button>
          </div>

          {isLoading && !inlineVisitors ? (
            <div className="py-4 text-center text-xs text-gray-400">
              <RefreshCw className="w-4 h-4 animate-spin mx-auto text-[#63474D] mb-1" />Loading visitors table...
            </div>
          ) : inlineVisitors && inlineVisitors.length > 0 ? (
            <BoothVisitorsTable
              visitors={inlineVisitors}
              deletingVisitorId={deletingVisitorId}
              onDelete={(vId) => onDeleteVisitor(booth.id, vId)}
            />
          ) : null}
        </div>
      )}
    </div>
  );
};
