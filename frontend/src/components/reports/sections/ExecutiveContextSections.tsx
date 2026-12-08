import React from 'react';
import { ReportSectionFrame, ReportSubsection, TelemetryPill, NarrativeProvenancePill } from '../ReportSectionBlocks';
import { ReportGroupRenderContext, valOrNotRecorded } from './reportSectionTypes';

export const renderExecutiveSummarySection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, totalOrgs, totalBadgeRecords, uniqueBadgeHolders, renderActions, openEditModal, editButton } = ctx;
  const ai = report.aiNarrative;
  const inst = ai?.institutionalStructure;

  const kpiItems = [
    { label: 'Unique Registrations', value: String(report.totalRegistered), note: `${report.registrationWindowStats?.preEventCount ?? report.totalRegistered} pre/on-event` },
    { label: 'Verified Attendance', value: String(report.totalAttended), note: `${report.attendanceRate}% conversion` },
    { label: 'Distinct Organizations', value: String(totalOrgs), note: `${report.totalOrganizationAffiliations ?? 0} affiliations` },
    { label: 'Unique Badge Holders', value: String(uniqueBadgeHolders), note: `${totalBadgeRecords} badge records` },
    { label: 'Speaker / Session Signals', value: `${report.badgeDistribution?.speaker ?? 0}`, note: 'Platform speaker badges' },
    { label: 'Sponsors / Exhibitors', value: String((report.sponsorsAndExhibitors || []).filter((s) => s.status === 'confirmed').length), note: 'Confirmed on platform' },
  ];
  const highlights = inst?.majorHighlights?.length
    ? inst.majorHighlights
    : ai?.impactHighlights?.length
      ? ai.impactHighlights.slice(0, 4)
      : [`Verified ${report.totalAttended} attendees out of ${report.totalRegistered} registrations (${report.attendanceRate}%).`, `Reconciled ${totalOrgs} distinct organization(s) across registration affiliations.`];

  return (
    <ReportSectionFrame
      id="sec-exec-summary"
      sectionNumber={sectionNumber}
      title="Executive Summary & Impact Overview"
      provenance={<><TelemetryPill label="Verified Telemetry" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Summary', 'Edit Executive Summary', () => openEditModal('summary')))}
    >
      <div className="sheeba-report-card grid grid-cols-2 sm:grid-cols-5 gap-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl p-3 text-[11px] print:p-2 print:gap-1.5 print:text-[8pt]">
        <div><span className="text-[9px] uppercase font-bold text-gray-500 block">1.1 Event</span><strong className="text-[#2D1F23]">{report.eventTitle}</strong></div>
        <div><span className="text-[9px] uppercase font-bold text-gray-500 block">Organizer</span><strong className="text-[#2D1F23]">{report.organizerName}</strong></div>
        <div><span className="text-[9px] uppercase font-bold text-gray-500 block">Date &amp; Venue</span><strong className="text-[#2D1F23]">{report.eventDate} · {report.eventLocation}</strong></div>
        <div><span className="text-[9px] uppercase font-bold text-gray-500 block">Format</span><strong className="text-[#2D1F23] capitalize">{inst?.eventFormat || report.eventType || 'Event'}</strong></div>
        <div><span className="text-[9px] uppercase font-bold text-gray-500 block">Theme</span><strong className="text-[#2D1F23] line-clamp-2">{inst?.eventTheme || report.eventType}</strong></div>
      </div>

      <div className="sheeba-report-card space-y-1.5">
        <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">1.3 Key Impact Indicators</h3>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 print:gap-1.5">
          {kpiItems.map((k, idx) => (
            <div key={idx} className="p-2.5 rounded-xl border border-gray-200 bg-white text-center print:p-1.5">
              <span className="text-[9px] font-bold uppercase text-gray-500 block leading-tight print:text-[7pt]">{k.label}</span>
              <p className="font-serif text-lg sm:text-xl font-black text-[#2D1F23] mt-0.5 print:text-[11pt]">{k.value}</p>
              <span className="text-[9px] text-gray-500 block print:text-[7pt]">{k.note}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
        <ReportSubsection code="1.2" title="Executive Overview" className="md:col-span-2 print:col-span-2 bg-white border border-gray-200 rounded-xl p-3 print:p-2">
          <p className="whitespace-pre-line">{ai?.executiveSummary || valOrNotRecorded(report.eventDescription)}</p>
        </ReportSubsection>
        <div className="space-y-2 print:space-y-1.5">
          <ReportSubsection code="1.4" title="Major Highlights" className="bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl p-3 print:p-2">
            <ul className="list-disc pl-3.5 space-y-0.5">{highlights.slice(0, 4).map((h, i) => <li key={i}>{h}</li>)}</ul>
          </ReportSubsection>
          <ReportSubsection code="1.5" title="Overall Impact Assessment" className="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3 print:p-2">
            <p>{inst?.overallImpactAssessment || `${report.totalAttended} verified attendees (${report.attendanceRate}%) across ${totalOrgs} organization(s).`}</p>
          </ReportSubsection>
        </div>
      </div>
    </ReportSectionFrame>
  );
};

export const renderAboutEventSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions, openEditModal, renderFormattedNotes, editButton } = ctx;
  const ai = report.aiNarrative;
  const inst = ai?.institutionalStructure;

  return (
    <ReportSectionFrame
      id="sec-about-event"
      sectionNumber={sectionNumber}
      title="Event Context, Background & Strategic Objectives"
      provenance={<NarrativeProvenancePill reportData={report} />}
      actions={renderActions(section, index, (
        <>
          {editButton('Edit Context', 'Edit Background & Objectives', () => openEditModal('background'))}
          {editButton('Edit Notes', 'Add / Edit Session Notes', () => openEditModal('notes'))}
        </>
      ))}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <ReportSubsection code="2.1" title="Event Background"><p className="whitespace-pre-line">{ai?.eventBackground || valOrNotRecorded(report.eventDescription)}</p></ReportSubsection>
        <ReportSubsection code="2.2" title="Theme & Central Focus"><p>{inst?.eventTheme || valOrNotRecorded(report.eventType)}</p></ReportSubsection>
        <ReportSubsection code="2.3" title="Strategic Objectives"><p className="whitespace-pre-line">{ai?.objectives || 'Data unavailable.'}</p></ReportSubsection>
        <ReportSubsection code="2.4" title="Intended Audience"><p>{inst?.intendedAudience || 'Registered community and professional participants.'}</p></ReportSubsection>
        <ReportSubsection code="2.5" title="Event Scope & Format"><p>{inst?.eventFormat || `${report.eventType} · ${report.eventLocation}`}</p></ReportSubsection>
        <ReportSubsection code="2.6" title="Strategic Relevance"><p>{inst?.strategicRelevance || 'Provides verified attendance and community demand data for institutional stakeholders.'}</p></ReportSubsection>
      </div>

      {report.customNotes && (
        <div className="sheeba-report-card p-3 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] space-y-1 print:p-2">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] block">Organizer Proceedings &amp; Session Notes</span>
          <div className="text-xs text-gray-800 space-y-1 print:text-[8.2pt]">{renderFormattedNotes(report.customNotes)}</div>
        </div>
      )}
    </ReportSectionFrame>
  );
};
