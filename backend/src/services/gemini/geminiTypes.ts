import {
  ReportOrganizationSectors,
  ReportReconciliationStats,
  ReportFeedbackSummary,
  ReportExhibitorLeadSummary,
  ReportSponsorExhibitorRecord,
} from '../../types';

export interface EventContextForAI {
  title: string;
  description?: string;
  type?: string;
  date?: string;
  time?: string;
  location?: string;
  venueName?: string;
  organizerName?: string;
  organizerNotes?: string;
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
  eventIntroduction?: string;
  demographicAnalysis?: string;
  thematicTakeaways?: string;
  impactHighlights?: string[];
  recommendations?: string[];
  strategicConclusion?: string;
  institutionalStructure?: {
    eventTheme?: string;
    eventFormat?: string;
    intendedAudience?: string;
    strategicRelevance?: string;
    majorHighlights?: string[];
    overallImpactAssessment?: string;
    programDelivery?: {
      overview: string;
      agendaItems: Array<{ time: string; session: string; speakerOrFacilitator: string }>;
      speakersAndFacilitators: string[];
      activitiesHighlights: string[];
      operationalDelivery: string;
      deliveryAssessment: string;
    };
    feedbackAnalysis?: {
      overview: string;
      positiveThemes: string[];
      areasForImprovement: string[];
      assessment: string;
    };
    aiInsights?: {
      profileAnalysis: string;
      sectorInsights: string;
      thematicAnalysis: string;
      participationPatterns: string;
      communityOpportunities: string;
      analyticalLimitations: string;
    };
    findingsStructured?: Array<{
      title: string;
      metricOrEvidence: string;
      significance: string;
    }>;
    priorityActionPlan?: Array<{
      action: string;
      supportingFinding: string;
      priority: 'High' | 'Medium' | 'Standard' | string;
      timeframe: string;
    }>;
    conclusionStructured?: {
      overallAssessment: string;
      achievementAgainstObjectives: string;
      institutionalSignificance: string;
      keyStrengths: string[];
      areasForImprovement: string[];
      forwardStrategy: string;
    };
  };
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
    final72HoursCount?: number;
    final72HoursRateOfTotal?: number;
    final72HoursRateOfPreEvent?: number;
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
    dimensionType?: 'startup_stage' | 'participant_role';
  };
  topOrganizations?: Array<{
    name: string;
    count: number;
  }>;
  totalOrganizationsCount?: number;
  totalOrganizationAffiliations?: number;
  organizationSectors?: ReportOrganizationSectors;
  reconciliationStats?: ReportReconciliationStats;
  feedbackSummary?: ReportFeedbackSummary;
  exhibitorLeadSummary?: ReportExhibitorLeadSummary;
  sponsorsAndExhibitors?: ReportSponsorExhibitorRecord[];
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

export function sanitizePII(text: string): string {
  return String(text || '')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{3,4}/g, (m) =>
      m.replace(/\D/g, '').length >= 7 ? '[redacted-phone]' : m
    )
    .trim();
}

export function getEventTypeFocus(eventType?: string): string {
  const t = String(eventType || 'event').toLowerCase().trim();
  if (t.includes('hack')) {
    return 'Hackathon profile: Emphasize build challenges, team participation, prototypes/demos, judging, and awarded Winner/Participant badges strictly when documented.';
  }
  if (t.includes('workshop') || t.includes('train')) {
    return 'Workshop / Training profile: Emphasize practical learning objectives, participant skill focus, completion/attendance conversion, and instructional follow-up.';
  }
  if (t.includes('exhibit')) {
    return 'Exhibition profile: Emphasize confirmed exhibitors, booth activities, visitor/lead tracking where recorded in exhibitor_booth_visitors, and commercial interactions.';
  }
  if (t.includes('conf') || t.includes('summit')) {
    return 'Conference / Summit profile: Emphasize plenary/session structure (when documented), speakers, cross-institutional sector representation, and thematic stakeholder priorities.';
  }
  if (t.includes('network') || t.includes('meetup')) {
    return 'Networking / Community profile: Emphasize peer composition, cross-organization touchpoints, attendee engagement conversion, and community follow-up.';
  }
  if (t.includes('academ') || t.includes('gov')) {
    return 'Institutional / Academic / Government profile: Emphasize organizational sector mix, policy/research relevance, verification rigor, and partnership pathways.';
  }
  return 'Universal Event profile: Adapt emphasis to documented event goals, audience composition, execution data, and stakeholder value without forcing inapplicable subsections.';
}
