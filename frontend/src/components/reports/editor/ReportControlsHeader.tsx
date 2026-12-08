import React from 'react';
import { AlertCircle, Edit3, FileSpreadsheet, Printer, RotateCcw } from 'lucide-react';
import type { Event } from '../../../types/event';
import type { IReportSectionItem, SponsorReportData } from '../../../types/attendance';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { DEFAULT_STANDARD_SECTIONS } from '../sections/reportMarkdownUtils';
import { NarrativeProvenancePill, TelemetryPill } from '../ReportSectionBlocks';

interface ReportControlsHeaderProps {
  loading: boolean;
  events: Event[];
  selectedEventId: string;
  onSelectEvent: (id: string) => void;
  report: SponsorReportData | null;
  sectionsCount: number;
  onRestoreSections: () => void;
  onOpenEditModal: () => void;
  onExportCsv: () => void;
  onPrintPdf: () => void;
}

export const ReportControlsHeader: React.FC<ReportControlsHeaderProps> = ({
  loading, events, selectedEventId, onSelectEvent, report, sectionsCount,
  onRestoreSections, onOpenEditModal, onExportCsv, onPrintPdf,
}) => (
  <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 print:hidden">
    <div>
      <div className="flex items-center gap-2 mb-1 flex-wrap">
        <span className="text-xs font-bold uppercase tracking-wider text-[#63474D]">Institutional Assessment Report</span>
        <Badge variant="primary" className="text-[10px]">Sponsor &amp; Partner Ready</Badge>
        {report?.isCustomized && (
          <Badge variant="outline" className="text-amber-800 bg-amber-50 border-amber-300 text-[10px]">Customized by Organizer</Badge>
        )}
      </div>
      <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23] leading-tight">Sheeba Event Impact Report</h1>
    </div>

    {!loading && events.length > 0 && (
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#FAF7F5] p-3 rounded-2xl border border-[#E8DDD7]">
        <div className="w-full sm:w-72 md:w-80">
          <select value={selectedEventId} onChange={(e) => onSelectEvent(e.target.value)} className="w-full truncate px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs font-bold text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer">
            {events.map((e) => <option key={e.id} value={e.id}>{e.title} ({e.date})</option>)}
          </select>
        </div>

        {report && (
          <div className="flex flex-wrap items-center gap-2">
            {sectionsCount < DEFAULT_STANDARD_SECTIONS.length && (
              <Button onClick={onRestoreSections} variant="outline" size="sm" icon={<RotateCcw className="w-4 h-4 text-amber-600" />} className="whitespace-nowrap bg-white text-xs text-amber-700 border-amber-200 hover:bg-amber-50">
                Restore All Sections
              </Button>
            )}
            <Button onClick={onOpenEditModal} variant="outline" size="sm" icon={<Edit3 className="w-4 h-4 text-[#63474D]" />} className="whitespace-nowrap bg-white text-xs">Edit Report</Button>
            <Button onClick={onExportCsv} variant="outline" size="sm" icon={<FileSpreadsheet className="w-4 h-4 text-[#2A7B5F]" />} className="whitespace-nowrap bg-white text-xs">Export CSV</Button>
            <Button onClick={onPrintPdf} variant="accent" size="sm" icon={<Printer className="w-4 h-4" />} className="whitespace-nowrap text-xs">Print / Save PDF</Button>
          </div>
        )}
      </div>
    )}
  </div>
);

interface ReportBannerAndMastheadProps {
  report: SponsorReportData;
  sections: IReportSectionItem[];
  activeSection: string;
  onScrollToSection: (id: string) => void;
  isResettingReport: boolean;
  isSavingReport: boolean;
  onRefreshStale: () => void;
}

export const ReportBannerAndMasthead: React.FC<ReportBannerAndMastheadProps> = ({
  report, sections, activeSection, onScrollToSection, isResettingReport, isSavingReport, onRefreshStale,
}) => (
  <>
    <div className="sticky top-2 z-20 bg-white/95 backdrop-blur-md p-2 rounded-2xl border border-gray-200 shadow-xs flex items-center gap-1.5 overflow-x-auto print:hidden">
      <span className="text-[11px] font-bold text-gray-500 uppercase px-2 shrink-0">Sections:</span>
      {sections.map((tab, idx) => (
        <button key={tab.id} onClick={() => onScrollToSection(tab.id)} className={`px-2 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${activeSection === tab.id ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-600 hover:bg-gray-100'}`}>
          {String(idx + 1).padStart(2, '0')}. {tab.title.split('&')[0].split(',')[0].trim()}
        </button>
      ))}
    </div>

    {report.isNarrativeStale && (
      <div className="print:hidden bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <h3 className="font-serif font-bold text-sm text-amber-950">Saved Narrative Snapshot Differs From Current Telemetry</h3>
            <p className="text-xs text-amber-900 leading-relaxed">
              Registrations, check-ins, reviews, or badge counts changed since the last saved draft. Live figures and healed sections match verified telemetry; refresh to regenerate the full narrative.
            </p>
          </div>
        </div>
        <Button onClick={onRefreshStale} disabled={isResettingReport || isSavingReport} variant="outline" size="sm" icon={<RotateCcw className={`w-3.5 h-3.5 ${isResettingReport ? 'animate-spin' : ''}`} />} className="whitespace-nowrap bg-white border-amber-300 text-amber-950 hover:bg-amber-100 shrink-0 text-xs">
          {isResettingReport ? 'Regenerating...' : 'Refresh Narrative from Latest Metrics'}
        </Button>
      </div>
    )}

    {report.consistencyValidation && !report.consistencyValidation.isValid && (
      <div className="print:hidden bg-rose-50 border border-rose-300 rounded-2xl p-4 space-y-1.5 shadow-xs">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" />
          <div className="space-y-1 flex-1">
            <h3 className="font-serif font-bold text-xs text-rose-950 uppercase tracking-wider">Report Consistency Check Flagged Mismatches</h3>
            <ul className="list-disc pl-4 text-xs text-rose-900 space-y-0.5">{report.consistencyValidation.warnings.map((w, idx) => <li key={idx}>{w}</li>)}</ul>
          </div>
        </div>
      </div>
    )}

    <div className="sheeba-report-card bg-white rounded-2xl border border-[#E8DDD7] p-5 sm:p-6 shadow-xs space-y-2 print:rounded-none print:border-0 print:border-b-2 print:border-[#63474D] print:px-0 print:py-2 print:shadow-none print:space-y-1">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-wrap">
          <TelemetryPill label="Verified Telemetry" />
          <NarrativeProvenancePill reportData={report} />
        </div>
        <span className="text-[10px] font-mono text-gray-500 font-semibold print:text-[8pt]">
          REF: SHEEBA-{report.eventId.slice(0, 8).toUpperCase()} · SNAPSHOT: {report.metricsHash || 'LIVE'}
        </span>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-black text-[#2D1F23] tracking-tight print:text-[16pt]">{report.eventTitle}</h1>
        <p className="text-xs text-gray-600 font-medium print:text-[8.5pt]">{report.organizerName} · {report.eventLocation} · {report.eventDate}</p>
      </div>
    </div>
  </>
);
