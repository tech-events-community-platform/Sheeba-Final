import React from 'react';
import { CompactReportTable, NarrativeProvenancePill, ReportSectionFrame, ReportSubsection, TelemetryPill } from '../ReportSectionBlocks';
import type { ReportGroupRenderContext } from './reportSectionTypes';

export const renderFindingsSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions } = ctx;
  const ai = report.aiNarrative;
  const inst = ai?.institutionalStructure;
  const rows = inst?.findingsStructured?.length
    ? inst.findingsStructured.slice(0, 7)
    : (ai?.keyFindings || []).slice(0, 7).map((f) => ({ title: f.title, metricOrEvidence: 'Platform Telemetry', significance: f.evidence }));

  return (
    <ReportSectionFrame id="sec-findings" sectionNumber={sectionNumber} title="Key Empirical Findings & Event Outcomes" provenance={<NarrativeProvenancePill reportData={report} />} actions={renderActions(section, index)}>
      <div className="sheeba-report-card space-y-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">11.1–11.7 Prioritized Empirical Findings (Evidence-Anchored)</h3>
        <CompactReportTable
          rows={rows}
          emptyMessage="No empirical findings computed."
          columns={[
            { key: 't', header: 'Finding', render: (f) => <span className="font-bold text-[#2D1F23]">{f.title}</span> },
            { key: 'e', header: 'Verified Evidence', render: (f) => <span className="font-mono text-[#63474D]">{f.metricOrEvidence}</span> },
            { key: 's', header: 'Analytical Significance', render: (f) => f.significance },
          ]}
        />
      </div>
    </ReportSectionFrame>
  );
};

export const renderRecommendationsSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, totalOrgs, renderActions } = ctx;
  const ai = report.aiNarrative;
  const inst = ai?.institutionalStructure;
  const actionRows = inst?.priorityActionPlan?.length
    ? inst.priorityActionPlan.slice(0, 7)
    : [
        { action: ai?.structuredRecommendations?.futureProgramming || 'Align programming with recorded participant interest responses.', supportingFinding: 'Interest & Program Alignment', priority: 'High', timeframe: 'Next Edition' },
        { action: ai?.structuredRecommendations?.communityDevelopment || `Follow up across ${totalOrgs} distinct organizations.`, supportingFinding: 'Organizational Reach', priority: 'Medium', timeframe: '14–30 Days' },
        { action: ai?.structuredRecommendations?.mentorship || 'Tailor support tracks using recorded demographic profile responses.', supportingFinding: 'Audience Profile Coverage', priority: 'Medium', timeframe: '30–60 Days' },
      ];

  return (
    <ReportSectionFrame id="sec-recommendations" sectionNumber={sectionNumber} title="Opportunities & Strategic Recommendations" provenance={<NarrativeProvenancePill reportData={report} />} actions={renderActions(section, index)}>
      <div className="sheeba-report-card space-y-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">12.1–12.7 Priority Action Plan (Max {actionRows.length})</h3>
        <CompactReportTable
          rows={actionRows}
          emptyMessage="No actionable recommendations derived."
          columns={[
            { key: 'a', header: 'Recommended Action', render: (r) => <span className="font-semibold text-[#2D1F23]">{r.action}</span> },
            { key: 'f', header: 'Supporting Finding', render: (r) => r.supportingFinding },
            { key: 'p', header: 'Priority', align: 'center', render: (r) => <span className="px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200 font-bold text-amber-900">{r.priority}</span> },
            { key: 't', header: 'Timeframe', align: 'right', render: (r) => <span className="font-mono">{r.timeframe}</span> },
          ]}
        />
      </div>
    </ReportSectionFrame>
  );
};

export const renderPartnerImpactSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions, openEditModal, editButton } = ctx;
  const vendors = report.sponsorsAndExhibitors || [];
  const sponsors = vendors.filter((v) => v.status === 'confirmed' && v.source === 'sponsorship');
  const exhibitors = vendors.filter((v) => v.status === 'confirmed' && v.source !== 'sponsorship');

  return (
    <ReportSectionFrame
      id="sec-partner-impact"
      sectionNumber={sectionNumber}
      title="Sponsor, Partner & Exhibitor Impact"
      provenance={<><TelemetryPill label="Commercial Records" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Partners', 'Edit Sponsor & Partner Impact', () => openEditModal('conclusion')))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <ReportSubsection code="13.5 / 13.6" title="Verified Audience Reach & Commercial Summary">
          <p>{report.aiNarrative?.partnerImpactSummary || `${report.totalRegistered} registered · ${report.totalAttended} verified attendees (${report.attendanceRate}%).`}</p>
        </ReportSubsection>
        <ReportSubsection code="13.2 / 13.7" title="Institutional Partners & Measurement Limitations">
          <p>Participant-reported organizations in Section 05 are strictly distinguished from formal event sponsors. ROI, lead conversion, and sponsorship deliverables are reported only where platform booth/deal logs exist ({report.exhibitorLeadSummary?.totalBoothVisitorsTracked ?? 0} booth leads tracked).</p>
        </ReportSubsection>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <div className="sheeba-report-card space-y-1">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">13.1 Confirmed Sponsors ({sponsors.length})</h3>
          <CompactReportTable rows={sponsors} emptyMessage="Data unavailable — no confirmed sponsorship records linked directly to this event on Sheeba." columns={[{ key: 'n', header: 'Sponsor', render: (s) => <strong>{s.businessName}</strong> }, { key: 'c', header: 'Category', render: (s) => s.category || 'Sponsorship' }, { key: 'a', header: 'Recorded Amount', align: 'right', render: (s) => (s.isPaid && s.amount > 0 ? `${s.amount.toLocaleString()} ${s.currency}` : 'Recorded') }]} />
        </div>
        <div className="sheeba-report-card space-y-1">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">13.3 / 13.4 Confirmed Exhibitors &amp; Booth Activity ({exhibitors.length})</h3>
          <CompactReportTable rows={exhibitors} emptyMessage="Data unavailable — no confirmed exhibitor booth records linked to this event." columns={[{ key: 'n', header: 'Exhibitor', render: (e) => <strong>{e.businessName}</strong> }, { key: 'l', header: 'Tracked Leads', align: 'right', render: (e) => e.boothVisitorsCount ?? 0 }, { key: 'a', header: 'Fee', align: 'right', render: (e) => (e.isPaid && e.amount > 0 ? `${e.amount.toLocaleString()} ${e.currency}` : 'Free/Included') }]} />
        </div>
      </div>
    </ReportSectionFrame>
  );
};
