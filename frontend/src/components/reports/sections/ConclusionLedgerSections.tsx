import React from 'react';
import { FileSpreadsheet } from 'lucide-react';
import { Button } from '../../ui/Button';
import { ReviewsSection } from '../../reviews/ReviewsSection';
import { CompactReportTable, NarrativeProvenancePill, ReportSectionFrame, ReportSubsection, TelemetryPill } from '../ReportSectionBlocks';
import type { ReportGroupRenderContext } from './reportSectionTypes';

export const renderConclusionSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, selectedEventId, totalOrgs, totalBadgeRecords, uniqueBadgeHolders, renderActions, openEditModal, editButton } = ctx;
  const ai = report.aiNarrative;
  const cs = ai?.institutionalStructure?.conclusionStructured;
  const fb = report.feedbackSummary;

  const scorecardRows = [
    { indicator: 'Turnout Conversion Rate', value: `${report.attendanceRate}%`, detail: `${report.totalAttended} of ${report.totalRegistered} unique registrants verified` },
    { indicator: 'Distinct Normalized Organizations', value: String(totalOrgs), detail: `${report.totalOrganizationAffiliations ?? totalOrgs} affiliation submissions` },
    ...(report.rolesBreakdown?.length ? [{ indicator: 'Largest Cohort Segment', value: `${report.rolesBreakdown[0].percentage}%`, detail: `${report.rolesBreakdown[0].role} (${report.rolesBreakdown[0].count} respondents)` }] : []),
    { indicator: 'Credential Coverage', value: `${uniqueBadgeHolders} holders`, detail: `${totalBadgeRecords} cumulative badge records awarded` },
    ...(fb && fb.totalFeedbackSubmissions > 0 ? [{ indicator: 'Participant Satisfaction Score', value: `${fb.averageRating}/5`, detail: `${fb.totalFeedbackSubmissions} post-event reviews` }] : []),
  ];

  return (
    <ReportSectionFrame
      id="sec-conclusion"
      sectionNumber={sectionNumber}
      title="Strategic Conclusion & Overall Impact Assessment"
      provenance={<><TelemetryPill label="Verified Telemetry" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Conclusion', 'Edit Strategic Conclusion', () => openEditModal('conclusion')))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <ReportSubsection code="14.1–14.3" title="Overall Assessment & Institutional Significance">
          <p>{cs?.overallAssessment || ai?.strategicConclusion || `${report.totalAttended} verified attendees (${report.attendanceRate}%).`}</p>
        </ReportSubsection>
        <ReportSubsection code="14.4–14.6" title="Strengths, Improvements & Forward Strategy">
          <p>
            {cs
              ? `${cs.keyStrengths?.slice(0, 2).join(' ')} Improvements: ${cs.areasForImprovement?.slice(0, 2).join(' ')} Strategy: ${cs.forwardStrategy}`
              : ai?.structuredRecommendations?.communityDevelopment || 'Maintain data rigor and follow up with represented institutions.'}
          </p>
        </ReportSubsection>
      </div>

      <div className="sheeba-report-card space-y-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">14.7 Executive Impact Scorecard (Verified Indicators Only)</h3>
        <CompactReportTable rows={scorecardRows} emptyMessage="Scorecard unavailable." columns={[{ key: 'i', header: 'Indicator', render: (r) => <span className="font-semibold text-[#2D1F23]">{r.indicator}</span> }, { key: 'v', header: 'Verified Figure', align: 'right', render: (r) => <strong className="font-mono text-[#63474D]">{r.value}</strong> }, { key: 'd', header: 'Denominator & Verification Note', render: (r) => r.detail }]} />
      </div>

      <div className="pt-4 border-t border-gray-200 print:hidden">
        <ReviewsSection eventId={selectedEventId} eventTitle={report.eventTitle} isSponsorView={true} />
      </div>
    </ReportSectionFrame>
  );
};

export const renderLedgerSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, totalOrgs, totalBadgeRecords, uniqueBadgeHolders, renderActions, onExportCsv } = ctx;
  const rec = report.reconciliationStats;

  const reconciliationRows = [
    { stage: '15.3 Raw Registration Records', count: rec?.rawRegistrationRecords ?? report.totalRegistered, origin: 'registrations (status=registered, non-deleted, non-rejected)' },
    { stage: '15.1 Unique Registered Participants', count: rec?.uniqueParticipants ?? report.totalRegistered, origin: `${rec?.duplicateParticipantsMerged ?? 0} duplicate user records merged` },
    { stage: '15.3 Verified Unique Attendees', count: rec?.verifiedUniqueAttendees ?? report.totalAttended, origin: `QR check-in / ticket / attended badge (${report.attendanceRate}%)` },
    { stage: '15.3 Active Check-In Scan Records', count: rec?.totalCheckInScanRecords ?? (report.totalCheckInRecords ?? report.totalAttended), origin: 'check_ins (voided_at IS NULL)' },
    { stage: '15.4 Unique Badge Holders / Badge Rows', count: `${uniqueBadgeHolders} / ${totalBadgeRecords}`, origin: 'badge_awards (revoked_at IS NULL)' },
    { stage: '15.5 Distinct Organizations / Affiliations', count: `${totalOrgs} / ${report.totalOrganizationAffiliations ?? totalOrgs}`, origin: `${rec?.nonOrganizationEntriesExcluded ?? 0} non-org entries filtered` },
  ];

  return (
    <ReportSectionFrame id="sec-ledger" sectionNumber={sectionNumber} title="Verified Attendee Register & Appendices" provenance={<TelemetryPill label="Verification & Methodology" />} actions={renderActions(section, index)}>
      <div className="sheeba-report-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] print:p-2">
        <div className="space-y-0.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] block">15.2 Complete Participant Register (External CSV Export)</span>
          <p className="text-xs text-gray-700 print:text-[8.2pt]">
            To keep this institutional PDF concise (&le; 8 A4 pages) and protect personal contact details, individual participant records ({report.totalRegistered} entries) are accessed separately via CSV export.
          </p>
        </div>
        <Button onClick={onExportCsv} variant="primary" size="sm" icon={<FileSpreadsheet className="w-3.5 h-3.5" />} className="shrink-0 print:hidden">
          Export CSV ({report.totalRegistered})
        </Button>
      </div>

      <div className="sheeba-report-card space-y-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">15.5 &amp; 15.6 Data Reconciliation Summary &amp; Metric Origins</h3>
        <CompactReportTable rows={reconciliationRows} emptyMessage="Reconciliation data unavailable." columns={[{ key: 's', header: 'Dataset / Metric', render: (r) => <span className="font-semibold text-[#2D1F23]">{r.stage}</span> }, { key: 'c', header: 'Canonical Value', align: 'right', render: (r) => <strong className="font-mono">{r.count}</strong> }, { key: 'o', header: 'Database Source & Reconciliation Rule', render: (r) => <span className="text-gray-600">{r.origin}</span> }]} />
      </div>

      <ReportSubsection code="15.7" title="Data Limitations, Snapshot & Verification Notes">
        <p className="text-[11px] text-gray-600 print:text-[8pt]">
          Attendance figures reflect QR-based check-in timestamps and registration tables recorded on Sheeba (Snapshot ID: <code>{report.metricsHash || 'live'}</code>
          {report.snapshotMetadata?.generatedAt ? ` · Generated ${report.snapshotMetadata.generatedAt.slice(0, 19).replace('T', ' ')} UTC` : ''}). Personal emails and phone numbers are redacted from narratives and standard exports.
        </p>
      </ReportSubsection>
    </ReportSectionFrame>
  );
};
