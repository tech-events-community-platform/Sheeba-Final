import { AINarrativeReport, EventContextForAI, ReportMetricsForAI, sanitizePII } from './geminiTypes';

export interface DeterministicContext {
  event: EventContextForAI;
  metrics: ReportMetricsForAI;
  eventTypeLabel: string;
  hasRoles: boolean;
  hasOrgs: boolean;
  hasInterests: boolean;
  hasFeedback: boolean;
  topRoles: string;
  topInterests: string;
  orgTotal: number;
  roleUnansweredCount: number;
  postRegCount: number;
  final72Count: number;
  badgeData: { attended: number; participant: number; winner: number; speaker: number };
  delivery: string;
  audienceOverview: string;
  strategicConclusion: string;
  sectorText: string;
  findingsStructured: Array<{ title: string; metricOrEvidence: string; significance: string }>;
  priorityActionPlan: Array<{ action: string; supportingFinding: string; priority: string; timeframe: string }>;
}

export function buildDeterministicInstitutionalStructure(
  ctx: DeterministicContext
): AINarrativeReport['institutionalStructure'] {
  const {
    event,
    metrics,
    eventTypeLabel,
    hasRoles,
    hasOrgs,
    hasInterests,
    hasFeedback,
    topRoles,
    topInterests,
    orgTotal,
    roleUnansweredCount,
    postRegCount,
    final72Count,
    badgeData,
    delivery,
    audienceOverview,
    strategicConclusion,
    sectorText,
    findingsStructured,
    priorityActionPlan,
  } = ctx;
  const fb = metrics.feedbackSummary;

  return {
    eventTheme: event.description ? sanitizePII(event.description.split('.')[0]) : `${eventTypeLabel} Program`,
    eventFormat: `${eventTypeLabel} (${event.location || 'On-site'})`,
    intendedAudience: hasRoles ? `Registered cohorts (${topRoles})` : 'Registered technology & community participants',
    strategicRelevance: `Tracks verifiable community mobilization across ${orgTotal} organizations in ${event.location || 'host ecosystem'}.`,
    majorHighlights: findingsStructured.slice(0, 4).map((f) => `${f.title}: ${f.metricOrEvidence}`),
    overallImpactAssessment: strategicConclusion,
    programDelivery: {
      overview: delivery,
      agendaItems: [],
      speakersAndFacilitators: [],
      activitiesHighlights:
        badgeData.winner > 0 || badgeData.speaker > 0
          ? [`Recognized ${badgeData.speaker} speaker badge(s) and ${badgeData.winner} winner badge(s).`]
          : ['Core program delivery logged via QR door check-in window.'],
      operationalDelivery: `Tracked ${metrics.totalCheckInRecords ?? metrics.totalAttended} non-voided QR check-in scan(s) across ${metrics.hourlyCheckIns?.length || 0} active check-in hour(s).`,
      deliveryAssessment: `Conversion stood at ${metrics.attendanceRate}% (${metrics.totalAttended}/${metrics.totalRegistered}).`,
    },
    feedbackAnalysis: {
      overview: hasFeedback
        ? `Collected ${fb!.totalFeedbackSubmissions} participant review(s) averaging ${fb!.averageRating}/5.`
        : 'No post-event reviews or satisfaction ratings were submitted for this event.',
      positiveThemes: hasFeedback ? ['Verified participant review scores recorded in feedback ledger.'] : [],
      areasForImprovement: hasFeedback
        ? ['Review full comment log for session-level refinements.']
        : ['Collect structured post-event feedback submissions.'],
      assessment: hasFeedback
        ? `Average rating of ${fb!.averageRating}/5 across ${fb!.totalFeedbackSubmissions} submissions.`
        : 'Feedback data unavailable; registration inputs excluded under verification rules.',
    },
    aiInsights: {
      profileAnalysis: audienceOverview,
      sectorInsights: sectorText,
      thematicAnalysis: hasInterests
        ? `Explicit interest alignment around ${topInterests}.`
        : 'Thematic alignment cannot be established without interest tags.',
      participationPatterns:
        final72Count > 0
          ? `${final72Count} registrations (${metrics.registrationWindowStats?.final72HoursRateOfTotal ?? 0}% of total) occurred in the final 72 hours.`
          : 'Timestamp concentration across promotional period.',
      communityOpportunities: hasOrgs
        ? `Priority outreach across ${orgTotal} distinct normalized institutions.`
        : 'Capture institution fields at registration.',
      analyticalLimitations: `Unanswered profile records: ${roleUnansweredCount}; non-organization entries excluded: ${metrics.reconciliationStats?.nonOrganizationEntriesExcluded ?? 0}.`,
    },
    findingsStructured,
    priorityActionPlan,
    conclusionStructured: {
      overallAssessment: strategicConclusion,
      achievementAgainstObjectives: `${metrics.totalRegistered} target participants registered with ${metrics.totalAttended} verified on-site attendees.`,
      institutionalSignificance: `Cross-sector engagement documented across ${sectorText}`,
      keyStrengths: [
        `Verified ${metrics.totalAttended} attendees via timestamped QR check-ins.`,
        `${orgTotal} distinct organizations reconciled.`,
      ],
      areasForImprovement: [
        postRegCount > 0
          ? `Enforce cutoff strictly (${postRegCount} post-event registrations recorded).`
          : 'Expand structured post-event feedback capture.',
      ],
      forwardStrategy: priorityActionPlan[1].action,
    },
  };
}
