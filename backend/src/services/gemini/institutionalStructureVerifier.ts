import { AINarrativeReport, ReportMetricsForAI, sanitizePII } from './geminiTypes';
import { NarrativeGuards } from './narrativeNumberGuard';

export function verifyInstitutionalStructure(
  candidate: AINarrativeReport,
  fallback: AINarrativeReport,
  metrics: ReportMetricsForAI,
  guards: NarrativeGuards
): AINarrativeReport['institutionalStructure'] {
  const { hasConflictingNumbers, pickGroundedText } = guards;
  const hasRoles = Boolean(metrics.rolesBreakdown && metrics.rolesBreakdown.length > 0);
  const hasOrgs = Boolean(metrics.topOrganizations && metrics.topOrganizations.length > 0);
  const hasGoals = Boolean(metrics.goalsBreakdown && metrics.goalsBreakdown.length > 0);
  const hasInterests = Boolean(metrics.sampleInterests && metrics.sampleInterests.length > 0);
  const hasFeedback = Boolean(
    metrics.feedbackSummary &&
      metrics.feedbackSummary.totalFeedbackSubmissions > 0 &&
      metrics.feedbackSummary.anonymizedTestimonials.length > 0
  );

  const fallbackInst = fallback.institutionalStructure!;
  const candInst = candidate.institutionalStructure || {};

  const verifiedFindingsStructured =
    Array.isArray(candInst.findingsStructured) &&
    candInst.findingsStructured.length > 0 &&
    candInst.findingsStructured.every(
      (f) => f?.title && f?.metricOrEvidence && !hasConflictingNumbers(f.metricOrEvidence)
    )
      ? candInst.findingsStructured.slice(0, 7).map((f) => ({
          title: sanitizePII(f.title),
          metricOrEvidence: sanitizePII(f.metricOrEvidence),
          significance: sanitizePII(f.significance || ''),
        }))
      : fallbackInst.findingsStructured;

  const verifiedActionPlan =
    Array.isArray(candInst.priorityActionPlan) &&
    candInst.priorityActionPlan.length > 0 &&
    candInst.priorityActionPlan.every((p) => p?.action && p?.supportingFinding)
      ? candInst.priorityActionPlan.slice(0, 7).map((p) => ({
          action: sanitizePII(p.action),
          supportingFinding: sanitizePII(p.supportingFinding),
          priority: p.priority || 'Medium',
          timeframe: p.timeframe || 'Next Cycle',
        }))
      : fallbackInst.priorityActionPlan;

  const verifiedFeedbackAnalysis = hasFeedback
    ? {
        overview: sanitizePII(candInst.feedbackAnalysis?.overview || fallbackInst.feedbackAnalysis!.overview),
        positiveThemes:
          Array.isArray(candInst.feedbackAnalysis?.positiveThemes) &&
          candInst.feedbackAnalysis!.positiveThemes.length > 0
            ? candInst.feedbackAnalysis!.positiveThemes.slice(0, 4).map(sanitizePII)
            : fallbackInst.feedbackAnalysis!.positiveThemes,
        areasForImprovement:
          Array.isArray(candInst.feedbackAnalysis?.areasForImprovement) &&
          candInst.feedbackAnalysis!.areasForImprovement.length > 0
            ? candInst.feedbackAnalysis!.areasForImprovement.slice(0, 4).map(sanitizePII)
            : fallbackInst.feedbackAnalysis!.areasForImprovement,
        assessment: sanitizePII(candInst.feedbackAnalysis?.assessment || fallbackInst.feedbackAnalysis!.assessment),
      }
    : fallbackInst.feedbackAnalysis!;

  return {
    eventTheme: sanitizePII(candInst.eventTheme || fallbackInst.eventTheme || ''),
    eventFormat: sanitizePII(candInst.eventFormat || fallbackInst.eventFormat || ''),
    intendedAudience: sanitizePII(candInst.intendedAudience || fallbackInst.intendedAudience || ''),
    strategicRelevance: sanitizePII(candInst.strategicRelevance || fallbackInst.strategicRelevance || ''),
    majorHighlights:
      Array.isArray(candInst.majorHighlights) && candInst.majorHighlights.length > 0
        ? candInst.majorHighlights.slice(0, 4).map(sanitizePII)
        : fallbackInst.majorHighlights,
    overallImpactAssessment: pickGroundedText(
      candInst.overallImpactAssessment,
      fallbackInst.overallImpactAssessment || '',
      true
    ),
    programDelivery: candInst.programDelivery?.overview
      ? {
          overview: sanitizePII(candInst.programDelivery.overview),
          agendaItems: Array.isArray(candInst.programDelivery.agendaItems)
            ? candInst.programDelivery.agendaItems.slice(0, 10)
            : fallbackInst.programDelivery!.agendaItems,
          speakersAndFacilitators: Array.isArray(candInst.programDelivery.speakersAndFacilitators)
            ? candInst.programDelivery.speakersAndFacilitators.slice(0, 12).map(sanitizePII)
            : fallbackInst.programDelivery!.speakersAndFacilitators,
          activitiesHighlights: Array.isArray(candInst.programDelivery.activitiesHighlights)
            ? candInst.programDelivery.activitiesHighlights.slice(0, 5).map(sanitizePII)
            : fallbackInst.programDelivery!.activitiesHighlights,
          operationalDelivery: sanitizePII(
            candInst.programDelivery.operationalDelivery || fallbackInst.programDelivery!.operationalDelivery
          ),
          deliveryAssessment: pickGroundedText(
            candInst.programDelivery.deliveryAssessment,
            fallbackInst.programDelivery!.deliveryAssessment,
            true
          ),
        }
      : fallbackInst.programDelivery,
    feedbackAnalysis: verifiedFeedbackAnalysis,
    aiInsights: {
      profileAnalysis: pickGroundedText(
        candInst.aiInsights?.profileAnalysis,
        fallbackInst.aiInsights!.profileAnalysis,
        hasRoles
      ),
      sectorInsights: pickGroundedText(
        candInst.aiInsights?.sectorInsights,
        fallbackInst.aiInsights!.sectorInsights,
        hasOrgs
      ),
      thematicAnalysis: pickGroundedText(
        candInst.aiInsights?.thematicAnalysis,
        fallbackInst.aiInsights!.thematicAnalysis,
        hasInterests || hasGoals
      ),
      participationPatterns: pickGroundedText(
        candInst.aiInsights?.participationPatterns,
        fallbackInst.aiInsights!.participationPatterns,
        metrics.totalRegistered > 0
      ),
      communityOpportunities: pickGroundedText(
        candInst.aiInsights?.communityOpportunities,
        fallbackInst.aiInsights!.communityOpportunities,
        hasOrgs
      ),
      analyticalLimitations: sanitizePII(
        candInst.aiInsights?.analyticalLimitations || fallbackInst.aiInsights!.analyticalLimitations
      ),
    },
    findingsStructured: verifiedFindingsStructured,
    priorityActionPlan: verifiedActionPlan,
    conclusionStructured: candInst.conclusionStructured?.overallAssessment
      ? {
          overallAssessment: pickGroundedText(
            candInst.conclusionStructured.overallAssessment,
            fallbackInst.conclusionStructured!.overallAssessment,
            true
          ),
          achievementAgainstObjectives: sanitizePII(
            candInst.conclusionStructured.achievementAgainstObjectives ||
              fallbackInst.conclusionStructured!.achievementAgainstObjectives
          ),
          institutionalSignificance: sanitizePII(
            candInst.conclusionStructured.institutionalSignificance ||
              fallbackInst.conclusionStructured!.institutionalSignificance
          ),
          keyStrengths: Array.isArray(candInst.conclusionStructured.keyStrengths)
            ? candInst.conclusionStructured.keyStrengths.slice(0, 4).map(sanitizePII)
            : fallbackInst.conclusionStructured!.keyStrengths,
          areasForImprovement: Array.isArray(candInst.conclusionStructured.areasForImprovement)
            ? candInst.conclusionStructured.areasForImprovement.slice(0, 4).map(sanitizePII)
            : fallbackInst.conclusionStructured!.areasForImprovement,
          forwardStrategy: sanitizePII(
            candInst.conclusionStructured.forwardStrategy || fallbackInst.conclusionStructured!.forwardStrategy
          ),
        }
      : fallbackInst.conclusionStructured,
  };
}
