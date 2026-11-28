export interface EventContextForAI {
  title: string;
  description?: string;
  type?: string;
  date?: string;
  time?: string;
  location?: string;
  venueName?: string;
  organizerName?: string;
}

export interface AINarrativeReport {
  executiveSummary: string;
  eventBackground: string;
  objectives: string;
  deliveryNarrative?: string;
  audienceOverview: string;
  experienceNarrative?: string;
  organizationsNarrative: string;
  interestsNarrative: string;
  motivationNarrative: string;
  engagementNarrative: string;
  communityFindings?: string;
  attendeeVoice?: Array<{
    quote: string;
    theme: string;
    explanation: string;
  }>;
  audienceDeepAnalysis?: {
    profile: string;
    keyThemes: string;
    emergingInterests: string;
    communityOpportunities: string;
  };
  performanceAnalysis?: string;
  keyFindings: Array<{
    title: string;
    evidence: string;
  }>;
  structuredRecommendations?: {
    futureProgramming: string;
    mentorship: string;
    communityDevelopment: string;
  };
  partnerImpactSummary: string;

  // Legacy / convenience fields
  eventIntroduction?: string;
  demographicAnalysis?: string;
  thematicTakeaways?: string;
  impactHighlights?: string[];
  recommendations?: string[];
  strategicConclusion?: string;
  _meta?: {
    source?: 'ai' | 'deterministic' | 'organizer_edited';
    metricsHash?: string;
    generatedAt?: string;
  };
}

export interface ReportMetricsForAI {
  totalRegistered: number;
  totalAttended: number;
  totalCheckInRecords?: number;
  attendanceRate: number;
  badgeDistribution?: {
    attended: number;
    participant: number;
    winner: number;
    speaker: number;
  };
  uniqueBadgeHolders?: number;
  totalBadgeRecords?: number;
  registrationWindowStats?: {
    preEventCount: number;
    postEventCount: number;
    totalCount: number;
    cutoffIso: string;
  };
  rolesBreakdown?: Array<{
    role: string;
    count: number;
    percentage: number;
  }>;
  roleResponseStats?: {
    validResponses: number;
    unanswered: number;
    totalRegistrations: number;
    questionLabel?: string;
  };
  topOrganizations?: Array<{
    name: string;
    count: number;
  }>;
  totalOrganizationsCount?: number;
  goalsBreakdown?: Array<{
    goal: string;
    count: number;
    percentage: number;
  }>;
  goalResponseStats?: {
    validResponses: number;
    unanswered: number;
    totalRegistrations: number;
  };
  sampleInterests?: string[];
  interestResponseStats?: {
    validResponses: number;
    unanswered: number;
    totalRegistrations: number;
  };
  hourlyCheckIns?: Array<{
    hour: string;
    count: number;
  }>;
  customQA?: Array<{
    question: string;
    sampleAnswers: string[];
  }>;
}

const REPORT_RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: [
    'executiveSummary',
    'eventBackground',
    'objectives',
    'deliveryNarrative',
    'audienceOverview',
    'experienceNarrative',
    'organizationsNarrative',
    'interestsNarrative',
    'motivationNarrative',
    'engagementNarrative',
    'communityFindings',
    'attendeeVoice',
    'audienceDeepAnalysis',
    'performanceAnalysis',
    'keyFindings',
    'structuredRecommendations',
    'partnerImpactSummary',
    'strategicConclusion',
  ],
  properties: {
    executiveSummary: { type: 'STRING' },
    eventBackground: { type: 'STRING' },
    objectives: { type: 'STRING' },
    deliveryNarrative: { type: 'STRING' },
    audienceOverview: { type: 'STRING' },
    experienceNarrative: { type: 'STRING' },
    organizationsNarrative: { type: 'STRING' },
    interestsNarrative: { type: 'STRING' },
    motivationNarrative: { type: 'STRING' },
    engagementNarrative: { type: 'STRING' },
    communityFindings: { type: 'STRING' },
    attendeeVoice: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['quote', 'theme', 'explanation'],
        properties: {
          quote: { type: 'STRING' },
          theme: { type: 'STRING' },
          explanation: { type: 'STRING' },
        },
      },
    },
    audienceDeepAnalysis: {
      type: 'OBJECT',
      required: ['profile', 'keyThemes', 'emergingInterests', 'communityOpportunities'],
      properties: {
        profile: { type: 'STRING' },
        keyThemes: { type: 'STRING' },
        emergingInterests: { type: 'STRING' },
        communityOpportunities: { type: 'STRING' },
      },
    },
    performanceAnalysis: { type: 'STRING' },
    keyFindings: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['title', 'evidence'],
        properties: {
          title: { type: 'STRING' },
          evidence: { type: 'STRING' },
        },
      },
    },
    structuredRecommendations: {
      type: 'OBJECT',
      required: ['futureProgramming', 'mentorship', 'communityDevelopment'],
      properties: {
        futureProgramming: { type: 'STRING' },
        mentorship: { type: 'STRING' },
        communityDevelopment: { type: 'STRING' },
      },
    },
    partnerImpactSummary: { type: 'STRING' },
    strategicConclusion: { type: 'STRING' },
  },
};

export class GeminiService {
  /**
   * Deterministically verifies AI output against actual platform metrics and replaces
   * any hallucinated quotes, empty-section fabrications, or conflicting numbers.
   */
  public static verifyAndGroundNarrative(
    candidate: AINarrativeReport,
    fallback: AINarrativeReport,
    metrics: ReportMetricsForAI
  ): AINarrativeReport {
    const hasRoles = Boolean(metrics.rolesBreakdown && metrics.rolesBreakdown.length > 0);
    const hasOrgs = Boolean(metrics.topOrganizations && metrics.topOrganizations.length > 0);
    const hasGoals = Boolean(metrics.goalsBreakdown && metrics.goalsBreakdown.length > 0);
    const hasInterests = Boolean(metrics.sampleInterests && metrics.sampleInterests.length > 0);
    const hasCustomQA = Boolean(metrics.customQA && metrics.customQA.length > 0);
    const hasHourly = Boolean(metrics.hourlyCheckIns && metrics.hourlyCheckIns.length > 0);

    // 1. Verify attendeeVoice quotes match verbatim answers from customQA
    const allowedQuotes = new Set<string>();
    const rawQuotesMap = new Map<string, string>();
    (metrics.customQA || []).forEach((qa) => {
      (qa.sampleAnswers || []).forEach((ans) => {
        const clean = String(ans || '').trim();
        if (clean) {
          const norm = clean.toLowerCase().replace(/\s+/g, ' ');
          allowedQuotes.add(norm);
          rawQuotesMap.set(norm, clean);
        }
      });
    });

    const verifiedVoices = hasCustomQA && Array.isArray(candidate.attendeeVoice)
      ? candidate.attendeeVoice
          .map((item) => {
            const normQuote = String(item?.quote || '').trim().toLowerCase().replace(/\s+/g, ' ');
            const exact = rawQuotesMap.get(normQuote);
            if (!exact) return null;
            return {
              quote: exact,
              theme: String(item?.theme || 'Attendee Response').trim(),
              explanation: String(item?.explanation || 'Recorded registration response.').trim(),
            };
          })
          .filter((v): v is { quote: string; theme: string; explanation: string } => v !== null)
      : [];

    // 2. Numeric consistency guard: ensure any percentage in executiveSummary / strategicConclusion
    // is grounded in verified metrics (attendanceRate or recorded breakdown percentages)
    const allowedPercents = new Set<number>([
      metrics.attendanceRate,
      Math.round(metrics.attendanceRate),
      ...(metrics.rolesBreakdown || []).map((r) => r.percentage),
      ...(metrics.goalsBreakdown || []).map((g) => g.percentage),
    ]);

    const hasUnverifiedPercentage = (text?: string): boolean => {
      if (!text) return false;
      const matches = text.match(/(\d+(?:\.\d+)?)\s*%/g) || [];
      for (const m of matches) {
        const val = parseFloat(m.replace('%', '').trim());
        if (!isNaN(val) && !allowedPercents.has(val) && !allowedPercents.has(Math.round(val))) {
          return true;
        }
      }
      return false;
    };

    // 3. Raw integer consistency guard: prevent AI from drifting +/- 1 on registrations/attendees or confusing badge totals with unique attendees
    const badgeTotal =
      metrics.totalBadgeRecords ??
      ((metrics.badgeDistribution?.attended || 0) +
        (metrics.badgeDistribution?.participant || 0) +
        (metrics.badgeDistribution?.winner || 0) +
        (metrics.badgeDistribution?.speaker || 0));

    const allowedRegCounts = new Set<number>([
      metrics.totalRegistered,
      metrics.registrationWindowStats?.preEventCount ?? metrics.totalRegistered,
      metrics.roleResponseStats?.validResponses ?? metrics.totalRegistered,
      metrics.goalResponseStats?.validResponses ?? metrics.totalRegistered,
      metrics.interestResponseStats?.validResponses ?? metrics.totalRegistered,
    ]);

    const allowedAttCounts = new Set<number>([
      metrics.totalAttended,
      metrics.uniqueBadgeHolders ?? metrics.totalAttended,
      metrics.totalCheckInRecords ?? metrics.totalAttended,
    ]);

    const regCountRegex = /\b(\d+)\s+(?:registered\s+participant\(s\)|registered\s+participants|registered\s+candidates|registrations?|registrants?)\b/gi;
    const attCountRegex = /\b(\d+)\s+(?:verified\s+(?:in-person\s+)?attendee\(s\)|verified\s+(?:in-person\s+)?attendees?|checked-in\s+attendees?|verified\s+participants?|unique\s+badge\s+holders?|unique\s+attendees?)\b/gi;

    const hasConflictingNumbers = (text?: string): boolean => {
      if (!text) return false;
      if (hasUnverifiedPercentage(text)) return true;

      let m: RegExpExecArray | null;
      regCountRegex.lastIndex = 0;
      while ((m = regCountRegex.exec(text)) !== null) {
        const num = parseInt(m[1], 10);
        if (!isNaN(num) && !allowedRegCounts.has(num)) {
          return true;
        }
      }

      attCountRegex.lastIndex = 0;
      while ((m = attCountRegex.exec(text)) !== null) {
        const num = parseInt(m[1], 10);
        if (!isNaN(num) && (!allowedAttCounts.has(num) || (badgeTotal > metrics.totalAttended && num === badgeTotal))) {
          return true;
        }
      }

      return false;
    };

    const pickGroundedText = (aiText: string | undefined, fallbackText: string, hasData: boolean): string => {
      if (!hasData) return fallbackText;
      const trimmed = (aiText || '').trim();
      if (!trimmed || hasConflictingNumbers(trimmed)) return fallbackText;
      return trimmed;
    };

    const executiveSummary =
      candidate.executiveSummary?.trim() && !hasConflictingNumbers(candidate.executiveSummary)
        ? candidate.executiveSummary.trim()
        : fallback.executiveSummary;

    const strategicConclusion =
      candidate.strategicConclusion?.trim() && !hasConflictingNumbers(candidate.strategicConclusion)
        ? candidate.strategicConclusion.trim()
        : fallback.strategicConclusion || '';

    const deliveryNarrative =
      candidate.deliveryNarrative?.trim() && !hasConflictingNumbers(candidate.deliveryNarrative)
        ? candidate.deliveryNarrative.trim()
        : fallback.deliveryNarrative || '';

    const performanceAnalysis = pickGroundedText(
      candidate.performanceAnalysis,
      fallback.performanceAnalysis || '',
      metrics.totalRegistered > 0 || hasHourly
    );

    const verifiedFindings =
      Array.isArray(candidate.keyFindings) &&
      candidate.keyFindings.length > 0 &&
      candidate.keyFindings.every(
        (f) => f?.title && f?.evidence && !hasConflictingNumbers(f.evidence)
      )
        ? candidate.keyFindings
        : fallback.keyFindings;

    return {
      executiveSummary,
      eventBackground: candidate.eventBackground?.trim() || fallback.eventBackground,
      objectives: candidate.objectives?.trim() || fallback.objectives,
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
      interestsNarrative: pickGroundedText(
        candidate.interestsNarrative,
        fallback.interestsNarrative,
        hasInterests
      ),
      motivationNarrative: pickGroundedText(
        candidate.motivationNarrative,
        fallback.motivationNarrative,
        hasGoals
      ),
      engagementNarrative:
        candidate.engagementNarrative?.trim() && !hasConflictingNumbers(candidate.engagementNarrative)
          ? candidate.engagementNarrative.trim()
          : fallback.engagementNarrative,
      communityFindings: pickGroundedText(
        candidate.communityFindings,
        fallback.communityFindings || '',
        hasCustomQA
      ),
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
          ? candidate.partnerImpactSummary.trim()
          : fallback.partnerImpactSummary,
      eventIntroduction: candidate.eventBackground?.trim() || fallback.eventBackground,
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
      _meta: {
        source: 'ai',
      },
    };
  }

  static async generateReportNarrative(
    event: EventContextForAI,
    metrics: ReportMetricsForAI
  ): Promise<AINarrativeReport> {
    const apiKey = process.env.GEMINI_API_KEY;

    const roleValidCount = metrics.roleResponseStats?.validResponses ?? 0;
    const roleUnansweredCount = metrics.roleResponseStats?.unanswered ?? Math.max(metrics.totalRegistered - roleValidCount, 0);
    const goalValidCount = metrics.goalResponseStats?.validResponses ?? 0;
    const goalUnansweredCount = metrics.goalResponseStats?.unanswered ?? Math.max(metrics.totalRegistered - goalValidCount, 0);
    const preRegCount = metrics.registrationWindowStats?.preEventCount ?? metrics.totalRegistered;
    const postRegCount = metrics.registrationWindowStats?.postEventCount ?? 0;
    const orgTotal = metrics.totalOrganizationsCount ?? (metrics.topOrganizations?.length || 0);
    const badgeData = metrics.badgeDistribution || {
      attended: 0,
      participant: 0,
      winner: 0,
      speaker: 0,
    };
    const totalBadgesIssued =
      metrics.totalBadgeRecords ??
      (badgeData.attended + badgeData.participant + badgeData.winner + badgeData.speaker);
    const uniqueBadged = metrics.uniqueBadgeHolders ?? Math.min(metrics.totalAttended, totalBadgesIssued);

    // Truth-based fallback used when Gemini is unavailable.
    const generateFallback = (): AINarrativeReport => {
      const hasRoles =
        Boolean(
          metrics.rolesBreakdown &&
          metrics.rolesBreakdown.length > 0
        );

      const hasOrgs =
        Boolean(
          metrics.topOrganizations &&
          metrics.topOrganizations.length > 0
        );

      const hasGoals =
        Boolean(
          metrics.goalsBreakdown &&
          metrics.goalsBreakdown.length > 0
        );

      const hasInterests =
        Boolean(
          metrics.sampleInterests &&
          metrics.sampleInterests.length > 0
        );

      const topRoles = hasRoles
        ? metrics
            .rolesBreakdown!
            .map(
              (role) =>
                `${role.role} (${role.percentage}%)`
            )
            .join(', ')
        : 'No demographic roles were recorded during registration';

      const topOrgs = hasOrgs
        ? metrics
            .topOrganizations!
            .map(
              (organization) =>
                `${organization.name} (${organization.count})`
            )
            .join(', ')
        : 'No organizational affiliations were recorded';

      const topGoals = hasGoals
        ? metrics
            .goalsBreakdown!
            .map(
              (goal) =>
                `${goal.goal} (${goal.percentage}%)`
            )
            .join(', ')
        : 'No specific attendee goals were recorded';

      const topInterests = hasInterests
        ? metrics.sampleInterests!
            .slice(0, 8)
            .join(', ')
        : 'No specific technical interests were recorded';

      const isZeroReg =
        metrics.totalRegistered === 0;

      const executiveSummary = isZeroReg
        ? `The ${event.title} has not recorded any registrations yet. Once participants register and check in through Sheeba, verified attendance figures and demographic information will appear in this report.`
        : `The ${event.title} recorded ${metrics.totalRegistered} registration(s), with ${metrics.totalAttended} attendee(s) physically verified through Sheeba's QR check-in system, resulting in a ${metrics.attendanceRate}% verified attendance rate.\n\n${
            hasRoles
              ? `Attendee submissions reflected the following role distribution: ${topRoles}.`
              : 'No role-specific demographic responses were recorded during registration.'
          } ${
            hasInterests
              ? `Reported areas of interest included ${topInterests}.`
              : 'No specific interest responses were recorded.'
          }\n\n${
            hasOrgs
              ? `Participants reported affiliations including ${topOrgs}.`
              : 'No organizational affiliations were recorded.'
          } All attendance figures are based on Sheeba registration and QR check-in records.`;

      const eventBackground =
        `${event.title} was organized by ${
          event.organizerName || 'the organizer'
        }${
          event.description
            ? ` to address: ${event.description}`
            : '.'
        }\n\nThe event brought together members of the technology community in ${
          event.location || 'the event location'
        } and provided an environment for learning, professional connection, and community participation.`;

      const objectives =
        `The primary objective was to deliver the event described by the organizer while providing participants with an opportunity to engage with the relevant technical or professional subject matter.\n\nA secondary objective was to facilitate meaningful participation and community connection. Sheeba's registration and attendance infrastructure provides verified data that can be used to understand the event's actual reach and participation.`;

      const delivery =
        `Registration was managed through Sheeba, allowing participants to provide registration information before attending the event. On the event day, attendees were verified through Sheeba's QR-based check-in process, creating a timestamped record that distinguishes registered participants from those who physically attended.\n\nOf the ${metrics.totalRegistered} registered participant(s)${
          postRegCount > 0
            ? ` (${preRegCount} pre-event or event-day registrations and ${postRegCount} post-event registrations recorded after the event date)`
            : ''
        }, ${metrics.totalAttended} were recorded as checked in, representing a verified attendance rate of ${metrics.attendanceRate}%.`;

      const audienceOverview = hasRoles
        ? `Based on ${roleValidCount} valid registration response(s) out of ${metrics.totalRegistered} total registration(s) (${roleUnansweredCount} unanswered), submissions reflect the following distribution: ${topRoles}.\n\nPercentages use the ${roleValidCount} valid responses as the denominator and reflect registered respondents rather than exclusively checked-in door attendees.`
        : `A total of ${metrics.totalRegistered} participant(s) registered for the event. No role-specific demographic responses were recorded, so a more detailed profile composition cannot be established from the available registration data.`;

      const experienceNarrative = hasRoles
        ? `Among the ${roleValidCount} registration respondent(s) who answered the profile question (${roleUnansweredCount} unanswered), the recorded distribution was: ${topRoles}.\n\nThis summarizes participant categories submitted during registration and should not be conflated with physical check-in attendance (${metrics.totalAttended}) or assumed seniority levels.`
        : `No experience-level or role-specific responses were recorded during registration. Therefore, the professional experience distribution of attendees cannot be determined from the available data.`;

      const organizationsNarrative = hasOrgs
        ? `Participants reported affiliations across ${orgTotal} distinct organization(s) during registration, including ${topOrgs}.\n\nThis count reflects distinct organization names entered in registration responses across the ${metrics.totalRegistered} registered pool without assuming unreported affiliations.`
        : `No organizational affiliations were recorded during registration. As a result, the event's institutional or cross-sector representation cannot be determined from the available data.`;

      const interestsNarrative = hasInterests
        ? `Attendee responses highlighted the following areas of interest: ${topInterests}.\n\nThese responses provide direct evidence of the topics participants identified as relevant to them. For sponsors and partners, the data can help identify areas of programming that align with the interests explicitly reported by the event audience.`
        : `No specific technical interest responses were submitted during registration. Consequently, the available data does not support a more detailed analysis of attendee interests.`;

      const motivationNarrative = hasGoals
        ? `Based on ${goalValidCount} valid goal response(s) out of ${metrics.totalRegistered} registration(s) (${goalUnansweredCount} unanswered), participants reported: ${topGoals}.\n\nThese responses reflect motivations submitted during registration and use the ${goalValidCount} respondent pool as the percentage denominator.`
        : `No specific attendee goals or motivations were recorded during registration. The available data therefore cannot establish a detailed motivation profile for participants.`;

      const engagementNarrative =
        `Of the ${metrics.totalAttended} verified in-person attendee(s), ${uniqueBadged} unique attendee(s) hold at least one active Sheeba credential, across ${totalBadgesIssued} total badge award record(s) issued (${badgeData.attended} Attended, ${badgeData.participant} Participant, ${badgeData.speaker} Speaker, and ${badgeData.winner} Winner).\n\nNote that an attendee can earn more than one badge type (for example, both Attended and Participant), so total badge records reflect cumulative credential events rather than distinct people.`;

      const attendeeVoice =
        (metrics.customQA || [])
          .filter(
            (qa) =>
              qa.sampleAnswers &&
              qa.sampleAnswers.length > 0
          )
          .slice(0, 3)
          .map((qa) => ({
            quote: qa.sampleAnswers[0],
            theme: qa.question,
            explanation: `Verified attendee response to: "${qa.question}"`,
          }));

      const communityFindings =
        metrics.customQA &&
        metrics.customQA.length > 0
          ? metrics.customQA
              .map(
                (qa) =>
                  `${qa.question}: ${qa.sampleAnswers.join(
                    ', '
                  )}`
              )
              .join('\n\n')
          : 'No custom registration questions or written responses were submitted for this event.';

      const keyFindings = [
        {
          title:
            'Finding 1 — Verified Registration & Turnout',
          evidence:
            `Platform telemetry recorded ${metrics.totalRegistered} registration(s) and ${metrics.totalAttended} verified physical attendee(s), yielding a ${metrics.attendanceRate}% verified attendance rate.`,
        },
        {
          title:
            'Finding 2 — Organizational Footprint',
          evidence: hasOrgs
            ? `Registrants represented ${orgTotal} distinct organization(s); top recorded entries included: ${topOrgs}.`
            : 'No organizational affiliations were submitted during registration.',
        },
        {
          title:
            'Finding 3 — Attendee Profiles',
          evidence: hasRoles
            ? `Among ${roleValidCount} valid registration responses (${roleUnansweredCount} unanswered), the recorded profile distribution was: ${topRoles}.`
            : 'No specific professional role breakdown was captured.',
        },
        {
          title:
            'Finding 4 — Goals & Community Focus',
          evidence: hasGoals
            ? `Reported attendee goals included: ${topGoals}.`
            : hasInterests
              ? `Stated participant interests included: ${topInterests}.`
              : 'No specific goals or interests were recorded.',
        },
      ];

      const audienceDeepAnalysis = {
        profile: hasRoles
          ? `The available attendee profile reflects the following registration responses: ${topRoles}. This represents the professional composition reported directly by participants.`
          : `A total of ${metrics.totalRegistered} participant(s) registered for this event, but no role-specific profile information was recorded.`,
        keyThemes: hasInterests
          ? `Reported thematic interests included ${topInterests}. These themes represent topics explicitly identified by attendees.`
          : `No specific thematic interest responses were recorded during registration.`,
        emergingInterests: hasInterests
          ? `The available interest responses indicate attention toward ${topInterests}. Further events can collect more structured interest data to identify changes over time.`
          : `No emerging interest areas can be established from the available registration responses.`,
        communityOpportunities: hasOrgs
          ? `The organizations represented in the registration data — ${topOrgs} — provide identifiable points for future community engagement and partnership outreach.`
          : `Future events can collect organizational affiliation data to better understand institutional reach and identify partnership opportunities.`,
      };

      const performanceAnalysis =
        `The event achieved a ${metrics.attendanceRate}% verified check-in rate, with ${metrics.totalAttended} attendees recorded from ${metrics.totalRegistered} registrations.\n\n${
          metrics.hourlyCheckIns &&
          metrics.hourlyCheckIns.length > 0
            ? `The available check-in records show arrival activity across the following recorded periods: ${metrics.hourlyCheckIns
                .map(
                  (item) =>
                    `${item.hour} (${item.count})`
                )
                .join(', ')}.`
            : 'No hourly check-in distribution was recorded for this event.'
        }`;

      const structuredRecommendations = {
        futureProgramming: hasInterests
          ? `Future programming can be aligned with the interests explicitly reported by attendees, including ${topInterests}.`
          : 'Future registration forms can collect structured interest data to guide programming decisions.',
        mentorship: hasRoles
          ? `Mentorship opportunities can be designed around the participant roles recorded during registration: ${topRoles}.`
          : 'Future events can collect experience-level information to better design mentorship and career-connection opportunities.',
        communityDevelopment: hasOrgs
          ? `Community development efforts can build on the organizations already represented in the registration data, including ${topOrgs}.`
          : 'Future events can strengthen organizational-affiliation data collection to identify potential institutional partnerships.',
      };

      const partnerImpactSummary =
        `The event generated ${metrics.totalRegistered} registration(s) and ${metrics.totalAttended} verified in-person attendee(s), producing a ${metrics.attendanceRate}% verified attendance rate. These figures provide partners with measurable evidence of registration reach and physical participation.\n\n${
          hasOrgs
            ? `The registration data also documents participation from organizations including ${topOrgs}.`
            : 'No organizational affiliations were recorded in the available registration data.'
        } ${
          hasInterests
            ? `Reported attendee interests included ${topInterests}.`
            : 'No specific interest responses were recorded.'
        }\n\nAll attendance figures are based on Sheeba registration and QR check-in records.`;

      const recommendations = [
        structuredRecommendations.futureProgramming,
        structuredRecommendations.mentorship,
        structuredRecommendations.communityDevelopment,
      ];

      const impactHighlights = keyFindings.map(
        (finding) =>
          `${finding.title}: ${finding.evidence}`
      );

      const strategicConclusion =
        `The ${event.title} recorded ${metrics.totalRegistered} registration(s) and ${metrics.totalAttended} verified attendee(s), resulting in a ${metrics.attendanceRate}% verified attendance rate.\n\nThe available platform data provides an evidence-based record of participation, attendee responses, organizational representation, and event engagement. All conclusions in this fallback report are limited to information recorded through Sheeba registration and attendance systems.`;

      return {
        executiveSummary,
        eventBackground,
        objectives,
        deliveryNarrative: delivery,
        audienceOverview,
        experienceNarrative,
        organizationsNarrative,
        interestsNarrative,
        motivationNarrative,
        engagementNarrative,
        communityFindings,
        attendeeVoice,
        audienceDeepAnalysis,
        performanceAnalysis,
        keyFindings,
        structuredRecommendations,
        partnerImpactSummary,

        // Legacy support
        eventIntroduction: eventBackground,
        demographicAnalysis: audienceOverview,
        thematicTakeaways: interestsNarrative,
        impactHighlights,
        recommendations,
        strategicConclusion,
        _meta: {
          source: 'deterministic',
        },
      };
    };

    const fallbackReport = generateFallback();

    if (!apiKey) {
      return fallbackReport;
    }

    const prompt = `
You are a Principal Event Intelligence & Impact Analyst preparing an authoritative, publication-quality SHEEBA EVENT IMPACT REPORT for institutional sponsors, corporate partners, universities, and government stakeholders.

Analyze the following verified post-event dossier.

=== VERIFIED EVENT DATA ===
- Event Title: "${event.title}"
- Event Description / Agenda: "${event.description || 'Not provided'}"
- Category / Type: "${event.type || 'Not provided'}"
- Date: "${event.date || 'Not provided'}"
- Time: "${event.time || 'Not provided'}"
- Location: "${event.location || 'Not provided'}"
- Venue: "${event.venueName || 'Not provided'}"
- Organizer / Host: "${event.organizerName || 'Not provided'}"

=== VERIFIED PLATFORM METRICS ===
- Total Registered Attendees: ${metrics.totalRegistered}
- Registration Timing Breakdown: ${JSON.stringify(
      metrics.registrationWindowStats || {
        preEventCount: metrics.totalRegistered,
        postEventCount: 0,
        totalCount: metrics.totalRegistered,
      }
    )}
- Total Verified Checked-in Attendees (Unique People): ${metrics.totalAttended}
- Total Check-in Scan Records: ${metrics.totalCheckInRecords ?? metrics.totalAttended}
- Verified Attendance Rate: ${metrics.attendanceRate}%
- Unique Badge Holders (Distinct Verified People With Badges): ${uniqueBadged}
- Total Badge Award Records Issued (Multi-badge cumulative): ${totalBadgesIssued}
- Badge Distribution by Type: ${JSON.stringify(badgeData)}
- Roles / Stage Breakdown: ${JSON.stringify(metrics.rolesBreakdown || [])}
- Roles / Stage Response Population: ${JSON.stringify(
      metrics.roleResponseStats || {
        validResponses: 0,
        unanswered: metrics.totalRegistered,
        totalRegistrations: metrics.totalRegistered,
      }
    )}
- Total Distinct Organizations Count: ${orgTotal}
- Top Organizations Represented: ${JSON.stringify(metrics.topOrganizations || [])}
- Attendee Goals & Motivations: ${JSON.stringify(metrics.goalsBreakdown || [])}
- Goals Response Population: ${JSON.stringify(
      metrics.goalResponseStats || {
        validResponses: 0,
        unanswered: metrics.totalRegistered,
        totalRegistrations: metrics.totalRegistered,
      }
    )}
- Primary Areas of Interest / Expertise: ${JSON.stringify(metrics.sampleInterests || [])}
- Hourly Check-ins: ${JSON.stringify(metrics.hourlyCheckIns || [])}
- Custom Questions & Verified Answers: ${JSON.stringify(metrics.customQA || [])}

=== DATA INTEGRITY RULES ===

1. Report ONLY facts directly supported by the VERIFIED PLATFORM METRICS above.

2. NEVER invent organizations, universities, companies, attendee quotes, statistics, professional backgrounds, or event activities.

3. Use EXACT canonical counts everywhere (do NOT alter Total Registered Attendees or Total Verified Checked-in Attendees in any section).

4. ALWAYS distinguish Unique Badge Holders (${uniqueBadged}) from Total Badge Award Records Issued (${totalBadgesIssued}). NEVER describe ${totalBadgesIssued} badge records as ${totalBadgesIssued} unique attendees.

5. ALWAYS state the valid response count and total registrations when reporting breakdown counts/percentages (for example, validResponses out of totalRegistered registrations, noting unanswered counts) and NEVER call registration survey respondents "verified attendees".

6. If postEventCount > 0 in Registration Timing Breakdown, distinguish pre-event/event-day registrations (${preRegCount}) from post-event registrations (${postRegCount}).

7. NEVER claim "100% immutable", "cryptographic truth layer", "tamper-proof", or blockchain/cryptographic ledger guarantees. Describe attendance tracking accurately as QR-based attendance verification and recorded check-in timestamps.

8. If any array (rolesBreakdown, topOrganizations, goalsBreakdown, sampleInterests, customQA) is empty, explicitly state that no data was recorded for that category.

9. For attendeeVoice, use ONLY exact quotes from customQA.sampleAnswers. If customQA is empty, return [].

10. Do NOT infer seniority from role labels unless explicitly present, and distinguish clearly between verified facts and analytical interpretation.

=== REPORT STYLE ===

Write a comprehensive, deep, and structured impact report.

Tone:
- Sophisticated
- Articulate
- Analytical
- Evidence-based
- Objective
- Suitable for sponsors, partners, universities, NGOs, and institutional stakeholders

Do NOT write generic two-line summaries.

Where the data supports it, write substantive multi-paragraph sections explaining:

DATA → INTERPRETATION → MEANING

=== REQUIRED JSON STRUCTURE ===

Return exactly one valid JSON object with these keys:

{
  "executiveSummary": "A substantive multi-paragraph executive summary covering event context, registration volume, verified attendance, attendance rate, attendee composition, interests, and overall significance. Only discuss categories supported by the data.",

  "eventBackground": "Detailed factual background based on the event title, description, organizer, date, location, and other provided event information.",

  "objectives": "Detailed objectives inferred only from the event description and verified event information. Do not invent objectives unsupported by the data.",

  "deliveryNarrative": "Detailed factual narrative describing registration, QR verification, physical attendance, and the verified attendance conversion.",

  "audienceOverview": "Detailed analysis of the real roles and participant categories recorded in the registration data. If none were recorded, say so.",

  "experienceNarrative": "Analysis of professional roles or experience-related data only when such information is actually present. Do not infer seniority from job titles unless supported.",

  "organizationsNarrative": "Detailed analysis of the exact organizations represented in the registration data. If none were recorded, say so.",

  "interestsNarrative": "Detailed analysis of reported interests. If no interests were recorded, state that clearly.",

  "motivationNarrative": "Detailed analysis of reported goals and motivations. If no goals were recorded, state that clearly.",

  "engagementNarrative": "Detailed distinction between registration, physical attendance, and verified badge credentials using only the provided numbers.",

  "communityFindings": "Detailed analysis of custom registration questions and their answers. If none exist, state that no custom responses were recorded.",

  "attendeeVoice": [
    {
      "quote": "Exact quote copied from a customQA sampleAnswers value",
      "theme": "Theme based on the actual question",
      "explanation": "Brief analytical interpretation"
    }
  ],

  "audienceDeepAnalysis": {
    "profile": "Factual attendee profile based on the actual registration data.",
    "keyThemes": "Themes supported by the actual interests, goals, event description, or custom responses.",
    "emergingInterests": "Emerging interests only where supported by actual attendee responses.",
    "communityOpportunities": "Actionable opportunities grounded in the actual data."
  },

  "performanceAnalysis": "Detailed analysis of registration, attendance, attendance rate, and hourly check-in data when available.",

  "keyFindings": [
    {
      "title": "Finding 1 — Concise factual title",
      "evidence": "Substantive evidence based directly on platform data."
    },
    {
      "title": "Finding 2 — Concise factual title",
      "evidence": "Substantive evidence based directly on platform data."
    },
    {
      "title": "Finding 3 — Concise factual title",
      "evidence": "Substantive evidence based directly on platform data."
    },
    {
      "title": "Finding 4 — Concise factual title",
      "evidence": "Substantive evidence based directly on platform data."
    }
  ],

  "structuredRecommendations": {
    "futureProgramming": "Forward-looking programming recommendations grounded in the recorded attendee data.",
    "mentorship": "Mentorship and career-connection recommendations grounded in the recorded participant profile.",
    "communityDevelopment": "Institutional and community partnership opportunities grounded in the organizations and participation data."
  },

  "partnerImpactSummary": "Detailed sponsor-oriented analysis explaining measurable registration reach, verified physical attendance, audience alignment, and available organizational or interest data. Do not claim ROI that cannot be measured from the supplied data.",

  "strategicConclusion": "Comprehensive closing synthesis summarizing verified metrics, attendee composition, interests, organizational representation, and the evidence available for future programming or partnership decisions."
}

CRITICAL:
Return ONLY valid JSON.
Do not wrap the JSON in markdown.
`;

    // Try available Gemini models.
    const candidateModels = [
      'gemini-3.5-flash-lite',
      'gemini-3-flash-preview',
      'gemini-3.5-flash',
    ];

    for (const model of candidateModels) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [
                  {
                    text: 'You are a strictly factual event analytics writer. Report ONLY verified facts, counts, percentages, organizations, and verbatim quotes present in the supplied JSON payload. Never invent statistics, partners, or quotations. When an input array is empty, explicitly state that no data was recorded for that category.',
                  },
                ],
              },
              contents: [
                {
                  parts: [
                    {
                      text: prompt,
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0,
                topP: 0.1,
                responseMimeType: 'application/json',
                responseSchema: REPORT_RESPONSE_SCHEMA,
              },
            }),
          }
        );

        if (!response.ok) {
          console.warn(
            `Model ${model} returned HTTP ${response.status}. Trying next...`
          );
          continue;
        }

        const data = await response.json();

        const rawText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!rawText) {
          console.warn(
            `Model ${model} returned empty response. Trying next...`
          );
          continue;
        }

        const cleaned = rawText
          .replace(/```json/g, '')
          .replace(/```/g, '')
          .trim();

        const parsed = JSON.parse(cleaned);

        if (parsed.executiveSummary) {
          const candidateReport: AINarrativeReport = {
            executiveSummary:
              parsed.executiveSummary,

            eventBackground:
              parsed.eventBackground || '',

            objectives:
              parsed.objectives || '',

            deliveryNarrative:
              parsed.deliveryNarrative || '',

            audienceOverview:
              parsed.audienceOverview || '',

            experienceNarrative:
              parsed.experienceNarrative || '',

            organizationsNarrative:
              parsed.organizationsNarrative || '',

            interestsNarrative:
              parsed.interestsNarrative || '',

            motivationNarrative:
              parsed.motivationNarrative || '',

            engagementNarrative:
              parsed.engagementNarrative || '',

            communityFindings:
              parsed.communityFindings || '',

            attendeeVoice:
              Array.isArray(parsed.attendeeVoice)
                ? parsed.attendeeVoice
                : [],

            audienceDeepAnalysis:
              parsed.audienceDeepAnalysis || {
                profile: '',
                keyThemes: '',
                emergingInterests: '',
                communityOpportunities: '',
              },

            performanceAnalysis:
              parsed.performanceAnalysis || '',

            keyFindings:
              Array.isArray(parsed.keyFindings)
                ? parsed.keyFindings
                : [],

            structuredRecommendations:
              parsed.structuredRecommendations || {
                futureProgramming: '',
                mentorship: '',
                communityDevelopment: '',
              },

            partnerImpactSummary:
              parsed.partnerImpactSummary || '',

            strategicConclusion:
              parsed.strategicConclusion || '',
          };

          return GeminiService.verifyAndGroundNarrative(candidateReport, fallbackReport, metrics);
        }
      } catch (modelErr) {
        console.warn(
          `Model ${model} execution error:`,
          modelErr
        );
      }
    }

    console.warn(
      'All Gemini models failed, using master report fallback.'
    );

    return fallbackReport;
  }
}