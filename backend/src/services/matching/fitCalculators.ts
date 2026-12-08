import { SponsorPreferences, EventCandidate } from './matchingTypes';
import { tokenize, calculateTokenOverlap } from './textSimilarity';

const DOMAIN_AFFINITIES: Record<string, string[]> = {
  technology: ['tech', 'software', 'developer', 'engineering', 'code', 'ai', 'cloud', 'data', 'hackathon'],
  software: ['code', 'developer', 'frontend', 'backend', 'fullstack', 'programming', 'engineering', 'web'],
  ai: ['machine learning', 'data science', 'deep learning', 'neural', 'generative ai', 'llm', 'computer vision'],
  fintech: ['finance', 'banking', 'payments', 'crypto', 'blockchain', 'telebirr', 'accounting'],
  entrepreneurship: ['startup', 'founder', 'business', 'pitch', 'venture', 'investment', 'incubation', 'scaleup'],
  education: ['student', 'university', 'youth', 'learning', 'workshop', 'training', 'masterclass'],
  creative: ['design', 'ui', 'ux', 'media', 'art', 'graphics', 'marketing', 'content'],
};

export function calculateCategoryFit(
  event: EventCandidate,
  preferences: SponsorPreferences,
  sponsorIndustry?: string
): number {
  const combinedPrefs = [
    ...(preferences.targetInterests || []),
    ...(preferences.preferredEventTypes || []),
    ...(preferences.preferredEventCategories || []),
    ...(preferences.targetAudience || []),
    sponsorIndustry || '',
  ]
    .join(' ')
    .toLowerCase();

  const eventContent = `${event.category} ${event.eventType} ${event.title}`.toLowerCase();

  if (preferences.targetInterests?.some((t) => eventContent.includes(t.toLowerCase()))) {
    return 1.0;
  }

  if (
    preferences.preferredEventTypes &&
    preferences.preferredEventTypes.length > 0 &&
    preferences.preferredEventTypes.some(
      (type) =>
        type.toLowerCase() === event.eventType.toLowerCase() ||
        event.category.toLowerCase().includes(type.toLowerCase())
    )
  ) {
    return 0.95;
  }

  if (
    preferences.preferredEventCategories &&
    preferences.preferredEventCategories.length > 0 &&
    preferences.preferredEventCategories.some(
      (cat) =>
        cat.toLowerCase() === event.category.toLowerCase() ||
        event.title.toLowerCase().includes(cat.toLowerCase())
    )
  ) {
    return 0.95;
  }

  let affinityScore = 0;
  for (const [domain, keywords] of Object.entries(DOMAIN_AFFINITIES)) {
    const prefMatchesDomain = combinedPrefs.includes(domain) || keywords.some((k) => combinedPrefs.includes(k));
    const eventMatchesDomain = eventContent.includes(domain) || keywords.some((k) => eventContent.includes(k));
    if (prefMatchesDomain && eventMatchesDomain) {
      affinityScore = Math.max(affinityScore, 0.85);
    }
  }

  if (affinityScore > 0) return affinityScore;

  const overlap = calculateTokenOverlap(tokenize(combinedPrefs), tokenize(eventContent));
  return Math.min(1.0, overlap * 2);
}

export function calculateAudienceSkillFit(
  event: EventCandidate,
  preferences: SponsorPreferences
): { score: number; matchedSkills: string[]; matchedRoles: string[]; isTelemetryAvailable: boolean } {
  const targetSkills = (preferences.targetSkills || []).map((s) => s.toLowerCase());
  const targetRoles = [...(preferences.targetInterests || []), ...(preferences.targetAudience || [])].map((r) =>
    r.toLowerCase()
  );

  const totalRegistered = event.registeredCount || 0;
  const roleEntries = Object.entries(event.attendeeRoles || {});
  const skillEntries = Object.entries(event.attendeeSkills || {});

  if ((roleEntries.length === 0 && skillEntries.length === 0) || totalRegistered === 0) {
    return { score: 0.5, matchedSkills: [], matchedRoles: [], isTelemetryAvailable: false };
  }

  let skillMatchCount = 0;
  let totalSkillsRecorded = 0;
  const matchedSkills: string[] = [];

  for (const [skill, count] of skillEntries) {
    totalSkillsRecorded += count;
    const lower = skill.toLowerCase();
    if (targetSkills.some((target) => lower.includes(target) || target.includes(lower))) {
      skillMatchCount += count;
      if (!matchedSkills.includes(skill)) matchedSkills.push(skill);
    }
  }

  let roleMatchCount = 0;
  let totalRolesRecorded = 0;
  const matchedRoles: string[] = [];

  for (const [role, count] of roleEntries) {
    totalRolesRecorded += count;
    const lower = role.toLowerCase();
    if (
      targetRoles.some((target) => lower.includes(target) || target.includes(lower)) ||
      targetSkills.some((target) => lower.includes(target) || target.includes(lower))
    ) {
      roleMatchCount += count;
      if (!matchedRoles.includes(role)) matchedRoles.push(role);
    }
  }

  const skillRatio = totalSkillsRecorded > 0 ? skillMatchCount / totalSkillsRecorded : 0;
  const roleRatio = totalRolesRecorded > 0 ? roleMatchCount / totalRolesRecorded : 0;
  const score = Math.min(1.0, Math.max(0.1, (skillRatio * 0.6 + roleRatio * 0.4) * 1.5));

  return { score, matchedSkills, matchedRoles, isTelemetryAvailable: true };
}

export function calculateEventCredibility(event: EventCandidate): {
  score: number;
  attendanceEvidence: string;
} {
  const registered = event.registeredCount || 0;
  const checkedIn = event.checkedInCount || 0;

  let attendanceScore = 0.5;
  let attendanceEvidence = 'Event is open for registration';

  if (registered > 0) {
    const verifiedRate = checkedIn / registered;
    if (checkedIn === 0 && registered > 20) {
      attendanceScore = 0.4;
      attendanceEvidence = `${registered} registrations recorded; pending door check-in verification`;
    } else if (checkedIn > 0) {
      attendanceScore = Math.min(1.0, 0.4 + verifiedRate * 0.6);
      attendanceEvidence = `${checkedIn} verified check-in(s) (${Math.round(verifiedRate * 100)}% verified turnout)`;
    } else {
      attendanceScore = 0.55;
      attendanceEvidence = `${registered} participant(s) registered`;
    }
  }

  const badges = event.badgeCounts || { attended: 0, participant: 0, winner: 0, speaker: 0 };
  if ((badges.winner || 0) > 0 || (badges.speaker || 0) > 0) {
    attendanceScore = Math.min(1.0, attendanceScore + 0.1);
  }

  if (event.averageRating && event.averageRating >= 4.0 && (event.reviewCount || 0) > 0) {
    attendanceScore = Math.min(1.0, attendanceScore + 0.05);
  }

  return { score: attendanceScore, attendanceEvidence };
}
