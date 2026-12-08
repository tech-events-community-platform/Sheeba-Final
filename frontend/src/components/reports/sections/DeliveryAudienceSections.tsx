import React from 'react';
import { CompactReportTable, NarrativeProvenancePill, ReportSectionFrame, ReportSubsection, TelemetryPill } from '../ReportSectionBlocks';
import { ReportGroupRenderContext, valOrNotRecorded } from './reportSectionTypes';

export const renderDeliverySection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions, openEditModal, editButton } = ctx;
  const ai = report.aiNarrative;
  const pd = ai?.institutionalStructure?.programDelivery;
  const agendaRows = pd?.agendaItems || [];
  const speakers = pd?.speakersAndFacilitators || [];
  const activities = pd?.activitiesHighlights || [];

  return (
    <ReportSectionFrame
      id="sec-delivery"
      sectionNumber={sectionNumber}
      title="Program Delivery & Event Execution"
      provenance={<><TelemetryPill label="Verified Telemetry" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Delivery', 'Edit Program Delivery', () => openEditModal('delivery')))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <ReportSubsection code="3.1" title="Program Overview"><p className="whitespace-pre-line">{pd?.overview || ai?.deliveryNarrative || valOrNotRecorded(undefined)}</p></ReportSubsection>
        <ReportSubsection code="3.5" title="Operational Delivery & Check-In Timing"><p>{pd?.operationalDelivery || `${report.totalAttended} attendees verified across ${report.hourlyCheckIns?.length || 0} recorded check-in hour(s).`}</p></ReportSubsection>
      </div>

      <div className="sheeba-report-card space-y-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">3.2 Agenda &amp; Session Breakdown</h3>
        <CompactReportTable
          rows={agendaRows}
          emptyMessage="No structured agenda items recorded in event documentation or session notes."
          columns={[
            { key: 'time', header: 'Time', render: (r) => <span className="font-mono whitespace-nowrap">{r.time}</span> },
            { key: 'session', header: 'Session', render: (r) => <span className="font-semibold text-[#2D1F23]">{r.session}</span> },
            { key: 'speaker', header: 'Speaker / Facilitator', render: (r) => r.speakerOrFacilitator || 'Not recorded' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
        <ReportSubsection code="3.3" title="Speakers & Facilitators">
          {speakers.length > 0 ? <p>{speakers.join(', ')}</p> : (
            <p className="italic text-gray-500">
              {report.badgeDistribution?.speaker > 0 ? `${report.badgeDistribution.speaker} speaker badge(s) awarded on platform.` : 'No speaker roster recorded separately (see organizer notes if listed).'}
            </p>
          )}
        </ReportSubsection>
        <ReportSubsection code="3.4" title="Activities & Program Highlights">
          {activities.length > 0 ? (
            <ul className="list-disc pl-3.5 space-y-0.5">{activities.slice(0, 4).map((a, i) => <li key={i}>{a}</li>)}</ul>
          ) : <p className="italic text-gray-500">Not recorded beyond standard check-in execution.</p>}
        </ReportSubsection>
        <ReportSubsection code="3.6" title="Program Delivery Assessment">
          <p>{pd?.deliveryAssessment || `Delivered ${report.attendanceRate}% attendance conversion (${report.totalAttended}/${report.totalRegistered}).`}</p>
        </ReportSubsection>
      </div>
    </ReportSectionFrame>
  );
};

export const renderAudienceSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions, openEditModal, editButton } = ctx;
  const ai = report.aiNarrative;
  const roles = report.rolesBreakdown || [];
  const rStats = report.roleResponseStats;
  const isStage = rStats?.dimensionType === 'startup_stage';

  return (
    <ReportSectionFrame
      id="sec-audience"
      sectionNumber={sectionNumber}
      title="Audience Reach & Participant Profile"
      provenance={<><TelemetryPill label="Registration Respondents" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Audience', 'Edit Audience Profile', () => openEditModal('delivery')))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
        <ReportSubsection code="4.1" title="Registration Overview"><p>{ai?.audienceOverview || `${report.totalRegistered} unique registrants recorded.`}</p></ReportSubsection>
        <ReportSubsection code="4.3" title={isStage ? 'Venture & Maturity Profile' : 'Professional Background'}><p>{ai?.experienceNarrative || 'Reflects registration profile responses only.'}</p></ReportSubsection>
        <ReportSubsection code="4.6" title="Data Coverage & Limitations">
          <p>{rStats ? `Valid responses: ${rStats.validResponses} of ${rStats.totalRegistrations} registrations (${rStats.unanswered} unanswered/excluded). Distinct from ${report.totalAttended} physical attendees.` : 'Profile coverage data unavailable.'}</p>
        </ReportSubsection>
      </div>

      <div className="sheeba-report-card space-y-1">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">
          4.2 / 4.4 / 4.5 {rStats?.questionLabel || (isStage ? 'Startup Maturity & Stage Distribution' : 'Participant Role & Composition Distribution')}
        </h3>
        <CompactReportTable
          rows={roles}
          emptyMessage="Data unavailable — no participant demographic or maturity stage question was captured at registration."
          columns={[
            { key: 'role', header: isStage ? 'Maturity / Stage' : 'Category', render: (r) => <span className="font-semibold text-[#2D1F23]">{r.role}</span> },
            { key: 'count', header: 'Valid Registrants', align: 'right', render: (r) => r.count },
            { key: 'pct', header: '% of Respondents', align: 'right', render: (r) => <strong>{r.percentage}%</strong> },
          ]}
        />
      </div>
    </ReportSectionFrame>
  );
};
