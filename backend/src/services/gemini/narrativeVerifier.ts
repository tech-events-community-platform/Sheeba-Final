import { AINarrativeReport, ReportMetricsForAI, sanitizePII } from './geminiTypes';
import { createNarrativeGuards } from './narrativeNumberGuard';
import { verifyInstitutionalStructure } from './institutionalStructureVerifier';

export function verifyAndGroundNarrative(
  candidate: AINarrativeReport,
  fallback: AINarrativeReport,
  metrics: ReportMetricsForAI
): AINarrativeReport {
  const hasRoles = Boolean(metrics.rolesBreakdown && metrics.rolesBreakdown.length > 0);
  const hasOrgs = Boolean(metrics.topOrganizations && metrics.topOrganizations.length > 0);
  const hasGoals = Boolean(metrics.goalsBreakdown && metrics.goalsBreakdown.length > 0);
  const hasInterests = Boolean(metrics.sampleInterests && metrics.sampleInterests.length > 0);
  const hasFeedback = Boolean(
    metrics.feedbackSummary &&
      metrics.feedbackSummary.totalFeedbackSubmissions > 0 &&
      metrics.feedbackSummary.anonymizedTestimonials.length > 0
  );
  const hasCustomQA = Boolean(metrics.customQA && metrics.customQA.length > 0);
  const hasHourly = Boolean(metrics.hourlyCheckIns && metrics.hourlyCheckIns.length > 0);

  const rawFeedbackMap = new Map<string, string>();
  if (hasFeedback) {
    metrics.feedbackSummary!.anonymizedTestimonials.forEach((t) => {
      const clean = sanitizePII(t.quote);
      if (clean) {
        rawFeedbackMap.set(clean.toLowerCase().replace(/\s+/g, ' '), clean);
      }
    });
  }

  const verifiedVoices =
    hasFeedback && Array.isArray(candidate.attendeeVoice)
      ? candidate.attendeeVoice
          .map((item) => {
            const normQuote = String(item?.quote || '').trim().toLowerCase().replace(/\s+/g, ' ');
            const exact = rawFeedbackMap.get(normQuote);
            if (!exact) return null;
            return {
              quote: exact,
              theme: sanitizePII(String(item?.theme || 'Participant Feedback').trim()),
              explanation: sanitizePII(String(item?.explanation || 'Submitted via Sheeba feedback reviews.').trim()),
            };
          })
          .filter((v): v is { quote: string; theme: string; explanation: string } => v !== null)
          .slice(0, 5)
      : [];

  const guards = createNarrativeGuards(metrics);
  const { hasConflictingNumbers, pickGroundedText, dedupeParagraphs } = guards;

  const dedupedBackground = dedupeParagraphs(candidate.eventBackground);

  const executiveSummary =
    candidate.executiveSummary?.trim() && !hasConflictingNumbers(candidate.executiveSummary)
      ? sanitizePII(candidate.executiveSummary)
      : fallback.executiveSummary;

  const strategicConclusion =
    candidate.strategicConclusion?.trim() && !hasConflictingNumbers(candidate.strategicConclusion)
      ? sanitizePII(candidate.strategicConclusion)
      : fallback.strategicConclusion || '';

  const deliveryNarrative =
    candidate.deliveryNarrative?.trim() && !hasConflictingNumbers(candidate.deliveryNarrative)
      ? sanitizePII(candidate.deliveryNarrative)
      : fallback.deliveryNarrative || '';

  const performanceAnalysis = pickGroundedText(
    candidate.performanceAnalysis,
    fallback.performanceAnalysis || '',
    metrics.totalRegistered > 0 || hasHourly
  );

  const verifiedFindings =
    Array.isArray(candidate.keyFindings) &&
    candidate.keyFindings.length > 0 &&
    candidate.keyFindings.every((f) => f?.title && f?.evidence && !hasConflictingNumbers(f.evidence))
      ? candidate.keyFindings.slice(0, 7).map((f) => ({
          title: sanitizePII(f.title),
          evidence: sanitizePII(f.evidence),
        }))
      : fallback.keyFindings;

  return {
    executiveSummary,
    eventBackground: dedupedBackground || fallback.eventBackground,
    objectives: sanitizePII(candidate.objectives || '') || fallback.objectives,
    deliveryNarrative,
    audienceOverview: pickGroundedText(candidate.audienceOverview, fallback.audienceOverview, hasRoles),
    experienceNarrative: pickGroundedText(
      candidate.experienceNarrative,
      fallback.experienceNarrative || '',
      hasRoles
    ),
    organizationsNarrative: pickGroundedText(
      candidate.organizationsNarrative,
      fallback.organizationsNarrative,
      hasOrgs
    ),
    interestsNarrative: pickGroundedText(candidate.interestsNarrative, fallback.interestsNarrative, hasInterests),
    motivationNarrative: pickGroundedText(candidate.motivationNarrative, fallback.motivationNarrative, hasGoals),
    engagementNarrative:
      candidate.engagementNarrative?.trim() && !hasConflictingNumbers(candidate.engagementNarrative)
        ? sanitizePII(candidate.engagementNarrative)
        : fallback.engagementNarrative,
    communityFindings: pickGroundedText(candidate.communityFindings, fallback.communityFindings || '', hasCustomQA),
    attendeeVoice: verifiedVoices.length > 0 ? verifiedVoices : fallback.attendeeVoice || [],
    audienceDeepAnalysis: {
      profile: pickGroundedText(
        candidate.audienceDeepAnalysis?.profile,
        fallback.audienceDeepAnalysis?.profile || '',
        hasRoles
      ),
      keyThemes: pickGroundedText(
        candidate.audienceDeepAnalysis?.keyThemes,
        fallback.audienceDeepAnalysis?.keyThemes || '',
        hasInterests || hasGoals || hasCustomQA
      ),
      emergingInterests: pickGroundedText(
        candidate.audienceDeepAnalysis?.emergingInterests,
        fallback.audienceDeepAnalysis?.emergingInterests || '',
        hasInterests
      ),
      communityOpportunities: pickGroundedText(
        candidate.audienceDeepAnalysis?.communityOpportunities,
        fallback.audienceDeepAnalysis?.communityOpportunities || '',
        hasOrgs
      ),
    },
    performanceAnalysis,
    keyFindings: verifiedFindings,
    structuredRecommendations: {
      futureProgramming: pickGroundedText(
        candidate.structuredRecommendations?.futureProgramming,
        fallback.structuredRecommendations?.futureProgramming || '',
        hasInterests
      ),
      mentorship: pickGroundedText(
        candidate.structuredRecommendations?.mentorship,
        fallback.structuredRecommendations?.mentorship || '',
        hasRoles
      ),
      communityDevelopment: pickGroundedText(
        candidate.structuredRecommendations?.communityDevelopment,
        fallback.structuredRecommendations?.communityDevelopment || '',
        hasOrgs
      ),
    },
    partnerImpactSummary:
      candidate.partnerImpactSummary?.trim() && !hasConflictingNumbers(candidate.partnerImpactSummary)
        ? sanitizePII(candidate.partnerImpactSummary)
        : fallback.partnerImpactSummary,
    eventIntroduction: dedupedBackground || fallback.eventBackground,
    demographicAnalysis: pickGroundedText(candidate.audienceOverview, fallback.audienceOverview, hasRoles),
    thematicTakeaways: pickGroundedText(candidate.interestsNarrative, fallback.interestsNarrative, hasInterests),
    impactHighlights: verifiedFindings.map(
      (finding) => `${finding.title}: ${String(finding.evidence || '').slice(0, 140)}`
    ),
    recommendations: [
      pickGroundedText(
        candidate.structuredRecommendations?.futureProgramming,
        fallback.structuredRecommendations?.futureProgramming || '',
        hasInterests
      ),
      pickGroundedText(
        candidate.structuredRecommendations?.mentorship,
        fallback.structuredRecommendations?.mentorship || '',
        hasRoles
      ),
      pickGroundedText(
        candidate.structuredRecommendations?.communityDevelopment,
        fallback.structuredRecommendations?.communityDevelopment || '',
        hasOrgs
      ),
    ],
    strategicConclusion,
    institutionalStructure: verifyInstitutionalStructure(candidate, fallback, metrics, guards),
    _meta: { source: 'ai' },
  };
}
