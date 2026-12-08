import {
  SponsorPreferences,
  EventCandidate,
  ScoredEventMatch,
  MatchingWeights,
  DEFAULT_MATCHING_WEIGHTS,
} from './matchingTypes';
import { tokenize, calculateTokenOverlap, cosineSimilarity } from './textSimilarity';
import {
  calculateCategoryFit,
  calculateAudienceSkillFit,
  calculateEventCredibility,
} from './fitCalculators';

export {
  tokenize,
  calculateTokenOverlap,
  cosineSimilarity,
  calculateCategoryFit,
  calculateAudienceSkillFit,
  calculateEventCredibility,
};

export function generateMatchExplanation(
  event: EventCandidate,
  preferences: SponsorPreferences,
  breakdown: {
    semanticRelevance: number;
    categoryFit: number;
    audienceSkillFit: number;
    eventCredibility: number;
  },
  audienceDetails: {
    matchedSkills: string[];
    matchedRoles: string[];
    isTelemetryAvailable: boolean;
  },
  attendanceEvidence: string
): { primaryReason: string; evidence: string[]; strengths: string[] } {
  const evidence: string[] = [];
  const strengths: string[] = [];

  let primaryReason = `Matches your sponsorship focus in ${preferences.targetInterests?.slice(0, 2).join(' & ') || event.category}.`;
  if (preferences.sponsorshipObjectives?.includes('talent_recruitment')) {
    primaryReason = `Strong talent pipeline alignment: ${event.title} engages relevant candidates in ${event.category}.`;
  } else if (preferences.sponsorshipObjectives?.includes('startup_discovery')) {
    primaryReason = `High entrepreneurial alignment: provides visibility into innovative projects and founders.`;
  }

  if (audienceDetails.isTelemetryAvailable && audienceDetails.matchedSkills.length > 0) {
    evidence.push(
      `Audience data confirms participants with expertise in: ${audienceDetails.matchedSkills.slice(0, 3).join(', ')}.`
    );
    strengths.push('Target Skill Alignment');
  } else if (audienceDetails.isTelemetryAvailable && audienceDetails.matchedRoles.length > 0) {
    evidence.push(
      `Registrants represent target profiles including: ${audienceDetails.matchedRoles.slice(0, 3).join(', ')}.`
    );
    strengths.push('Audience Profile Fit');
  } else {
    evidence.push(`Open registration in ${event.category} tailored for ${event.eventType} attendees.`);
  }

  evidence.push(attendanceEvidence);
  if (breakdown.eventCredibility >= 0.75) {
    strengths.push('High Verified Turnout');
  }

  if (event.badgeCounts?.winner > 0) {
    evidence.push(`Includes ${event.badgeCounts.winner} verified competition winner credentials.`);
    strengths.push('Competitive Tech Event');
  }

  if (breakdown.semanticRelevance >= 0.7) {
    strengths.push('High Semantic Match');
  }

  return {
    primaryReason,
    evidence,
    strengths: strengths.length > 0 ? strengths : ['Category Relevant'],
  };
}

export function rankEventsForSponsor(
  events: EventCandidate[],
  preferences: SponsorPreferences,
  options: {
    sponsorIndustry?: string;
    semanticScores?: Map<string, number>;
    weights?: Partial<MatchingWeights>;
    topN?: number;
  } = {}
): ScoredEventMatch[] {
  const weights: MatchingWeights = {
    ...DEFAULT_MATCHING_WEIGHTS,
    ...(options.weights || {}),
  };

  const weightSum = weights.semantic + weights.category + weights.audience + weights.credibility;
  const normW = {
    semantic: weights.semantic / weightSum,
    category: weights.category / weightSum,
    audience: weights.audience / weightSum,
    credibility: weights.credibility / weightSum,
  };

  const eligibleEvents = events.filter((ev) => {
    if (!ev.id) return false;
    if (preferences.maxBudget && ev.ticketPrice && ev.ticketPrice > preferences.maxBudget) return false;
    if (
      preferences.preferredLocations &&
      preferences.preferredLocations.length > 0 &&
      !preferences.preferredLocations.some((loc) => ev.location.toLowerCase().includes(loc.toLowerCase()))
    ) {
      return false;
    }
    return true;
  });

  const seenIds = new Set<string>();
  const uniqueEligible = eligibleEvents.filter((ev) => {
    if (seenIds.has(ev.id)) return false;
    seenIds.add(ev.id);
    return true;
  });

  const scoredList: ScoredEventMatch[] = uniqueEligible.map((event) => {
    let semanticScore = options.semanticScores?.get(event.id);
    if (semanticScore === undefined) {
      const prefText = `${preferences.targetInterests.join(' ')} ${preferences.targetSkills.join(' ')} ${preferences.sponsorshipObjectives.join(' ')}`;
      const eventText = `${event.title} ${event.category} ${event.description}`;
      semanticScore = calculateTokenOverlap(tokenize(prefText), tokenize(eventText));
    }

    const categoryScore = calculateCategoryFit(event, preferences, options.sponsorIndustry);
    const audienceDetails = calculateAudienceSkillFit(event, preferences);
    const credibilityDetails = calculateEventCredibility(event);

    const breakdown = {
      semanticRelevance: Number(semanticScore.toFixed(3)),
      categoryFit: Number(categoryScore.toFixed(3)),
      audienceSkillFit: Number(audienceDetails.score.toFixed(3)),
      eventCredibility: Number(credibilityDetails.score.toFixed(3)),
    };

    const compositeScore =
      normW.semantic * breakdown.semanticRelevance +
      normW.category * breakdown.categoryFit +
      normW.audience * breakdown.audienceSkillFit +
      normW.credibility * breakdown.eventCredibility;

    const overallScore = Math.round(Math.min(100, Math.max(0, compositeScore * 100)));
    const explanation = generateMatchExplanation(
      event,
      preferences,
      breakdown,
      audienceDetails,
      credibilityDetails.attendanceEvidence
    );

    return { event, overallScore, scoreBreakdown: breakdown, explanation };
  });

  scoredList.sort((a, b) => b.overallScore - a.overallScore);
  return scoredList.slice(0, options.topN || 10);
}
