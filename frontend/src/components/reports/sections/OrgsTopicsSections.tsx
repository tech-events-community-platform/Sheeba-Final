import React from 'react';
import { CompactReportTable, NarrativeProvenancePill, ReportSectionFrame, ReportSubsection, TelemetryPill } from '../ReportSectionBlocks';
import type { ReportGroupRenderContext } from './reportSectionTypes';

export const renderOrgsSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, totalOrgs, renderActions, openEditModal, editButton } = ctx;
  const ai = report.aiNarrative;
  const rec = report.reconciliationStats;
  const sectors = report.organizationSectors;
  const top15 = (report.topOrganizations || []).slice(0, 15);
  const sectorSummaryRows = sectors
    ? [
        { sector: '5.3 Government & Public Institutions', count: sectors.governmentAndPublic.length, examples: sectors.governmentAndPublic.slice(0, 3).map((o) => o.name).join(', ') || 'None recorded' },
        { sector: '5.4 Private Sector & Startups', count: sectors.privateSector.length, examples: sectors.privateSector.slice(0, 3).map((o) => o.name).join(', ') || 'None recorded' },
        { sector: '5.5 Academic & Research Institutions', count: sectors.academicAndResearch.length, examples: sectors.academicAndResearch.slice(0, 3).map((o) => o.name).join(', ') || 'None recorded' },
        { sector: '5.6 Development Partners, NGOs & Civil Society', count: sectors.developmentAndCivilSociety.length, examples: sectors.developmentAndCivilSociety.slice(0, 3).map((o) => o.name).join(', ') || 'None recorded' },
        { sector: 'Other / Unclassified Organizations', count: sectors.otherOrUnclassified.length, examples: sectors.otherOrUnclassified.slice(0, 3).map((o) => o.name).join(', ') || 'None recorded' },
      ]
    : [];

  return (
    <ReportSectionFrame
      id="sec-orgs"
      sectionNumber={sectionNumber}
      title="Organizations, Institutions & Community Reach"
      provenance={<><TelemetryPill label="Normalized Affiliations" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Orgs', 'Edit Organizations Narrative', () => openEditModal('orgs')))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <ReportSubsection code="5.1" title="Organizational Overview"><p>{ai?.organizationsNarrative || `${totalOrgs} distinct normalized organization(s) recorded.`}</p></ReportSubsection>
        <ReportSubsection code="5.7 / 5.8" title="Community Reach & Ecosystem Assessment">
          <p>{`Location footprint centered on ${report.eventLocation}. Normalized ${report.totalOrganizationAffiliations ?? totalOrgs} affiliation submission(s) into ${totalOrgs} distinct organization(s) (${rec?.nonOrganizationEntriesExcluded ?? 0} non-organization job-title/generic answers excluded). Distinct from formal event sponsors.`}</p>
        </ReportSubsection>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <div className="sheeba-report-card space-y-1">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">5.2 Leading Represented Organizations (Top {Math.min(top15.length, 15)} of {totalOrgs})</h3>
          <CompactReportTable rows={top15} emptyMessage="Data unavailable — no verified organizational affiliations recorded." columns={[{ key: 'name', header: 'Organization', render: (o) => <span className="font-medium text-[#2D1F23]">{o.name}</span> }, { key: 'count', header: 'Registrants', align: 'right', render: (o) => <strong>{o.count}</strong> }]} />
        </div>
        <div className="sheeba-report-card space-y-1">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">5.3–5.6 Institutional Sector Classification</h3>
          <CompactReportTable rows={sectorSummaryRows} emptyMessage="Sector breakdown unavailable." columns={[{ key: 'sector', header: 'Institutional Sector', render: (s) => <span className="font-semibold text-[#2D1F23]">{s.sector}</span> }, { key: 'count', header: 'Orgs', align: 'right', render: (s) => <strong>{s.count}</strong> }, { key: 'ex', header: 'Representative Entries', render: (s) => <span className="text-gray-600">{s.examples}</span> }]} />
        </div>
      </div>
    </ReportSectionFrame>
  );
};

export const renderInterestsSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions, openEditModal, editButton } = ctx;
  const ai = report.aiNarrative;
  const interests = (report.interestsBreakdown || []).slice(0, 12);
  const iStats = report.interestResponseStats;
  return (
    <ReportSectionFrame
      id="sec-interests"
      sectionNumber={sectionNumber}
      title="Areas of Interest & Thematic Alignment"
      provenance={<><TelemetryPill label="Registration Responses" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Interests', 'Edit Interests Narrative', () => openEditModal('interests')))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
        <ReportSubsection code="6.1 / 6.3" title="Reported Areas & Dominant Themes"><p>{ai?.interestsNarrative || 'No interest data recorded during registration.'}</p></ReportSubsection>
        <ReportSubsection code="6.4" title="Alignment With Objectives"><p>{ai?.audienceDeepAnalysis?.keyThemes || 'Alignment assessed strictly against explicit registration interest responses.'}</p></ReportSubsection>
        <ReportSubsection code="6.5" title="Emerging Topics & Coverage"><p>{iStats ? `${ai?.audienceDeepAnalysis?.emergingInterests || 'Not recorded'} (Denominator: ${iStats.validResponses}/${iStats.totalRegistrations} respondents).` : 'Interest coverage unavailable.'}</p></ReportSubsection>
      </div>
      <div className="sheeba-report-card space-y-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">6.2 Interest Distribution</h3>
        <CompactReportTable rows={interests} emptyMessage="Data unavailable — no topic or sector interests were captured at registration." columns={[{ key: 'name', header: 'Topic / Focus Area', render: (i) => <span className="font-medium text-[#2D1F23]">{i.name}</span> }, { key: 'count', header: 'Selections', align: 'right', render: (i) => i.count }, { key: 'pct', header: '% of Respondents', align: 'right', render: (i) => <strong>{i.percentage}%</strong> }]} />
      </div>
    </ReportSectionFrame>
  );
};

export const renderMotivationsSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions, openEditModal, editButton } = ctx;
  const ai = report.aiNarrative;
  const goals = (report.goalsBreakdown || []).slice(0, 10);
  const gStats = report.goalResponseStats;
  return (
    <ReportSectionFrame
      id="sec-motivations"
      sectionNumber={sectionNumber}
      title="Attendee Motivation & Participation Objectives"
      provenance={<><TelemetryPill label="Registration Responses" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Motivations', 'Edit Motivations Narrative', () => openEditModal('interests')))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <ReportSubsection code="7.1 / 7.3 / 7.4" title="Reported Motivations & Expectations"><p>{ai?.motivationNarrative || 'No motivation responses recorded during registration.'}</p></ReportSubsection>
        <ReportSubsection code="7.5" title="Alignment With Program Delivery">
          <p>{gStats && gStats.validResponses > 0 ? `Derived strictly from ${gStats.validResponses} valid responses out of ${gStats.totalRegistrations} registrations (${gStats.unanswered} unanswered); assumed motivations excluded.` : 'Motivation alignment cannot be established because motivation responses were not captured.'}</p>
        </ReportSubsection>
      </div>
      <div className="sheeba-report-card space-y-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">7.2 Motivation Distribution</h3>
        <CompactReportTable rows={goals} emptyMessage="Data unavailable — no attendee goal or motivation responses recorded." columns={[{ key: 'goal', header: 'Participation Objective', render: (g) => <span className="font-medium text-[#2D1F23]">{g.goal}</span> }, { key: 'count', header: 'Registrants', align: 'right', render: (g) => g.count }, { key: 'pct', header: '% of Respondents', align: 'right', render: (g) => <strong>{g.percentage}%</strong> }]} />
      </div>
    </ReportSectionFrame>
  );
};
