import React from 'react';
import { Quote, Star } from 'lucide-react';
import { CompactReportTable, NarrativeProvenancePill, ReportSectionFrame, ReportSubsection, TelemetryPill } from '../ReportSectionBlocks';
import type { ReportGroupRenderContext } from './reportSectionTypes';

export const renderEngagementSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, totalBadgeRecords, uniqueBadgeHolders, renderActions, openEditModal, editButton } = ctx;
  const ai = report.aiNarrative;
  const rw = report.registrationWindowStats;
  const engagementMetrics = [
    { metric: '8.1 Registrations (Unique Participants)', value: report.totalRegistered, detail: `${rw?.preEventCount ?? report.totalRegistered} pre/on-event · ${rw?.postEventCount ?? 0} post-event` },
    { metric: '8.3 Verified Unique Attendees', value: report.totalAttended, detail: `${report.attendanceRate}% turnout conversion` },
    { metric: '8.3 Total QR Check-In Scan Records', value: report.totalCheckInRecords ?? report.totalAttended, detail: 'Active non-voided database check-ins' },
    { metric: '8.4 Session-Level Tracking', value: 'Not tracked', detail: 'Session-by-session scanning not recorded separately' },
    { metric: '8.5 Digital / Online Engagement', value: 'Not tracked', detail: 'External virtual interactions not instrumented' },
    { metric: '8.6 Unique Badge Holders / Cumulative Records', value: `${uniqueBadgeHolders} / ${totalBadgeRecords}`, detail: `Attended: ${report.badgeDistribution?.attended ?? 0}, Participant: ${report.badgeDistribution?.participant ?? 0}, Speaker badges: ${report.badgeDistribution?.speaker ?? 0}, Winner: ${report.badgeDistribution?.winner ?? 0}` },
  ];

  return (
    <ReportSectionFrame
      id="sec-engagement"
      sectionNumber={sectionNumber}
      title="Engagement, Attendance & Participation Analytics"
      provenance={<><TelemetryPill label="QR Check-In & Badge Telemetry" /><NarrativeProvenancePill reportData={report} /></>}
      actions={renderActions(section, index, editButton('Edit Engagement', 'Edit Engagement Narrative', () => openEditModal('engagement')))}
    >
      <ReportSubsection code="8.7" title="Engagement Assessment"><p>{ai?.engagementNarrative || `${report.totalAttended} verified attendees and ${uniqueBadgeHolders} unique badge holders across ${totalBadgeRecords} badge records.`}</p></ReportSubsection>
      <CompactReportTable rows={engagementMetrics} emptyMessage="No engagement metrics recorded." columns={[{ key: 'm', header: 'Engagement Indicator', render: (row) => <span className="font-semibold text-[#2D1F23]">{row.metric}</span> }, { key: 'v', header: 'Verified Value', align: 'right', render: (row) => <strong className="font-mono">{row.value}</strong> }, { key: 'd', header: 'Source & Scope Note', render: (row) => <span className="text-gray-600">{row.detail}</span> }]} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 print:grid-cols-2 print:gap-2">
        <div className="sheeba-report-card space-y-1">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">8.2 Registration Timeline ({rw?.final72HoursCount ?? 0} in final 72h = {rw?.final72HoursRateOfTotal ?? 0}%)</h3>
          <CompactReportTable rows={(report.registrationsOverTime || []).slice(-10)} emptyMessage="No pre/on-event registration timeline entries." columns={[{ key: 'date', header: 'Date (EAT)', render: (r) => r.date }, { key: 'count', header: 'Sign-ups', align: 'right', render: (r) => <strong>+{r.count}</strong> }]} />
          {(rw?.postEventCount ?? 0) > 0 && (
            <p className="text-[10px] text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">
              Separated post-event entries ({rw?.postEventCount}): {(report.postEventRegistrationsOverTime || []).map((d) => `${d.date} (+${d.count})`).join(', ')}
            </p>
          )}
        </div>
        <div className="sheeba-report-card space-y-1">
          <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">8.3 Hourly Door Check-In Distribution (EAT)</h3>
          <CompactReportTable rows={report.hourlyCheckIns || []} emptyMessage="No timestamped hourly QR check-ins recorded." columns={[{ key: 'h', header: 'Hour Window', render: (h) => h.hour || h.time || 'Hour' }, { key: 'c', header: 'Verified Scans', align: 'right', render: (h) => <strong>{h.count}</strong> }]} />
        </div>
      </div>
    </ReportSectionFrame>
  );
};

export const renderVoiceSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions } = ctx;
  const fa = report.aiNarrative?.institutionalStructure?.feedbackAnalysis;
  const fb = report.feedbackSummary;
  const testimonials = fb?.anonymizedTestimonials || [];

  return (
    <ReportSectionFrame id="sec-voice" sectionNumber={sectionNumber} title="Participant Experience & Feedback" provenance={<TelemetryPill label="Actual Review Submissions" />} actions={renderActions(section, index)}>
      {fb && fb.totalFeedbackSubmissions > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
            <ReportSubsection code="9.1 / 9.3" title="Feedback Overview & Ratings"><p><strong>{fb.averageRating}/5</strong> average satisfaction rating across <strong>{fb.totalFeedbackSubmissions}</strong> feedback submission(s) ({fb.verifiedAttendeeReviewCount} from verified attendees).</p></ReportSubsection>
            <ReportSubsection code="9.4" title="Positive Feedback Themes"><p>{fa?.positiveThemes?.length ? fa.positiveThemes.join('; ') : 'Captured directly in verified ratings below.'}</p></ReportSubsection>
            <ReportSubsection code="9.5 / 9.6" title="Improvements & Experience Assessment"><p>{fa?.assessment || fa?.overview || 'Verified post-event sentiment summary.'}</p></ReportSubsection>
          </div>
          <div className="sheeba-report-card space-y-1.5">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">9.2 Selected Anonymized Participant Testimonials (Max {testimonials.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 print:grid-cols-3 print:gap-1.5">
              {testimonials.slice(0, 3).map((t, i) => (
                <div key={i} className="p-2.5 rounded-xl border border-gray-200 bg-[#FAF7F5] space-y-1 text-xs print:p-2 print:text-[8.2pt]">
                  <div className="flex items-center justify-between text-[10px] text-amber-700 font-bold">
                    <span className="inline-flex items-center gap-0.5"><Star className="w-3 h-3 fill-amber-500 text-amber-500" /> {t.rating}/5</span>
                    <span className="text-gray-500 font-normal">{t.reviewerLabel}</span>
                  </div>
                  <p className="italic text-gray-800">&ldquo;{t.quote}&rdquo;</p>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <div className="sheeba-report-card p-3 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] text-xs text-gray-600 print:p-2 print:text-[8.5pt]">
          <Quote className="w-4 h-4 text-[#AA767C] inline mr-1.5 -mt-0.5" />
          <strong>Not recorded:</strong> No post-event participant feedback reviews or satisfaction ratings were submitted for this event. (Under data verification rules, registration responses are excluded from Section 09 and never treated as testimonials.)
        </div>
      )}
    </ReportSectionFrame>
  );
};

export const renderAiAnalysisSection = (ctx: ReportGroupRenderContext): React.ReactNode => {
  const { section, index, sectionNumber, report, renderActions } = ctx;
  const insights = report.aiNarrative?.institutionalStructure?.aiInsights;
  const legacy = report.aiNarrative?.audienceDeepAnalysis;
  return (
    <ReportSectionFrame id="sec-ai-analysis" sectionNumber={sectionNumber} title="Audience Insights & AI-Assisted Analysis" provenance={<NarrativeProvenancePill reportData={report} />} actions={renderActions(section, index)}>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
        <ReportSubsection code="10.1" title="Audience Profile Analysis"><p>{insights?.profileAnalysis || legacy?.profile || 'Not recorded.'}</p></ReportSubsection>
        <ReportSubsection code="10.2" title="Institutional & Sectoral Insights"><p>{insights?.sectorInsights || legacy?.communityOpportunities || 'Not recorded.'}</p></ReportSubsection>
        <ReportSubsection code="10.3" title="Thematic Analysis"><p>{insights?.thematicAnalysis || legacy?.keyThemes || 'Not recorded.'}</p></ReportSubsection>
        <ReportSubsection code="10.4" title="Participation Patterns"><p>{insights?.participationPatterns || `${report.attendanceRate}% turnout conversion.`}</p></ReportSubsection>
        <ReportSubsection code="10.5" title="Community & Ecosystem Opportunities"><p>{insights?.communityOpportunities || legacy?.communityOpportunities || 'Not recorded.'}</p></ReportSubsection>
        <ReportSubsection code="10.6" title="Analytical Limitations"><p>{insights?.analyticalLimitations || 'Interpretations are bounded strictly by recorded platform responses and non-voided check-ins.'}</p></ReportSubsection>
      </div>
    </ReportSectionFrame>
  );
};
