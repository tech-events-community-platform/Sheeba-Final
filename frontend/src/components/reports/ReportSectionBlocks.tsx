import React from 'react';
import { ShieldCheck, Sparkles, Edit3, CheckCircle2 } from 'lucide-react';
import type { SponsorReportData } from '../../types/attendance';

export const getTotalOrganizationsCount = (reportData?: SponsorReportData | null) =>
  reportData?.totalOrganizationsCount ?? reportData?.topOrganizations?.length ?? 0;

export const getTotalBadgeRecords = (reportData?: SponsorReportData | null) => {
  if (!reportData) return 0;
  if (typeof reportData.totalBadgeRecords === 'number') return reportData.totalBadgeRecords;
  const bd = reportData.badgeDistribution;
  return (bd?.attended || 0) + (bd?.participant || 0) + (bd?.winner || 0) + (bd?.speaker || 0);
};

export const getUniqueBadgeHolders = (reportData?: SponsorReportData | null) => {
  if (!reportData) return 0;
  if (typeof reportData.uniqueBadgeHolders === 'number') return reportData.uniqueBadgeHolders;
  return Math.min(reportData.totalAttended || 0, getTotalBadgeRecords(reportData));
};

export const getEffectiveNarrativeSource = (
  reportData?: SponsorReportData | null
): 'ai' | 'deterministic' | 'organizer_edited' => {
  if (!reportData) return 'deterministic';
  if (reportData.narrativeSource) return reportData.narrativeSource;
  if (reportData.aiNarrative?._meta?.source) return reportData.aiNarrative._meta.source;
  if (reportData.isCustomized) return 'organizer_edited';
  return 'deterministic';
};

export const TelemetryPill: React.FC<{ label?: string }> = ({ label = 'Verified Telemetry' }) => (
  <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-[#2A7B5F] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0 print:border-emerald-300 print:px-1.5 print:text-[8px]">
    <ShieldCheck className="w-3 h-3 print:w-2.5 print:h-2.5" />
    {label}
  </span>
);

export const NarrativeProvenancePill: React.FC<{ reportData?: SponsorReportData | null }> = ({ reportData }) => {
  const source = getEffectiveNarrativeSource(reportData);
  if (source === 'organizer_edited') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 shrink-0 print:px-1.5 print:text-[8px]">
        <Edit3 className="w-3 h-3 print:w-2.5 print:h-2.5" />
        Edited by Organizer
      </span>
    );
  }
  if (source === 'ai') {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-indigo-800 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-200 shrink-0 print:px-1.5 print:text-[8px]">
        <Sparkles className="w-3 h-3 print:w-2.5 print:h-2.5" />
        AI-Assisted Analysis
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-[#63474D] bg-[#FAF7F5] px-2 py-0.5 rounded-full border border-[#E8DDD7] shrink-0 print:px-1.5 print:text-[8px]">
      <CheckCircle2 className="w-3 h-3 print:w-2.5 print:h-2.5" />
      Deterministic Summary
    </span>
  );
};

interface ReportSectionFrameProps {
  id: string;
  sectionNumber: number;
  title: string;
  provenance?: React.ReactNode;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export const ReportSectionFrame: React.FC<ReportSectionFrameProps> = ({
  id,
  sectionNumber,
  title,
  provenance,
  actions,
  children,
}) => {
  const paddedNum = String(sectionNumber).padStart(2, '0');
  return (
    <section
      id={id}
      className="sheeba-report-section bg-white rounded-2xl border border-[#E8DDD7] p-6 sm:p-7 shadow-xs space-y-4 print:rounded-none print:border-0 print:border-b print:border-gray-200 print:px-0 print:py-2.5 print:shadow-none print:space-y-2"
    >
      <div className="sheeba-report-heading flex items-center justify-between border-b border-gray-100 pb-2.5 flex-wrap gap-2 print:pb-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-[#63474D] bg-[#FAF7F5] px-2 py-0.5 rounded border border-[#E8DDD7] print:text-[9pt] print:px-1.5 print:py-0">
            {paddedNum}
          </span>
          <h2 className="font-serif text-lg sm:text-xl font-black text-[#2D1F23] print:text-[11.5pt] print:leading-tight">
            {title}
          </h2>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {provenance}
          {actions}
        </div>
      </div>
      {children}
    </section>
  );
};

interface SubsectionProps {
  code: string;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const ReportSubsection: React.FC<SubsectionProps> = ({ code, title, children, className = '' }) => (
  <div className={`sheeba-report-card space-y-1 print:space-y-0.5 ${className}`}>
    <h3 className="sheeba-report-heading font-serif font-bold text-xs uppercase tracking-wider text-[#63474D] print:text-[8.5pt]">
      {code} {title}
    </h3>
    <div className="text-xs text-gray-800 leading-relaxed print:text-[8.8pt] print:leading-[1.35]">
      {children}
    </div>
  </div>
);

interface CompactTableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T, idx: number) => React.ReactNode;
}

export function CompactReportTable<T>({
  columns,
  rows,
  emptyMessage,
}: {
  columns: Array<CompactTableColumn<T>>;
  rows: T[];
  emptyMessage: string;
}) {
  if (!rows || rows.length === 0) {
    return <p className="text-xs text-gray-500 italic print:text-[8.5pt]">{emptyMessage}</p>;
  }
  return (
    <div className="overflow-x-auto border border-gray-200 rounded-xl print:rounded-md">
      <table className="w-full text-left border-collapse text-xs print:text-[8pt]">
        <thead className="bg-[#FAF7F5] border-b border-gray-200 text-[10px] uppercase tracking-wider text-[#63474D] font-bold print:text-[7.5pt]">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={`py-2 px-3 print:py-1 print:px-2 ${
                  col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {rows.map((row, idx) => (
            <tr key={idx} className="hover:bg-gray-50/70">
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-1.5 px-3 print:py-1 print:px-2 ${
                    col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                  }`}
                >
                  {col.render(row, idx)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
