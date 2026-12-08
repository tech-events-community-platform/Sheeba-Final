import type { EventType } from '../event';
import type { AttendeeRosterItem } from './badges';
import type {
  ReportConsistencyValidation,
  ReportExhibitorLeadSummary,
  ReportFeedbackSummary,
  ReportMetricOrigin,
  ReportOrganizationSectors,
  ReportReconciliationStats,
  ReportRegistrationWindowStats,
  ReportResponsePopulationStats,
  ReportSnapshotMetadata,
  ReportSponsorExhibitorRecord,
} from './metrics';

export interface ReportAiNarrative {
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
  attendeeVoice?: Array<{ quote: string; theme: string; explanation: string }>;
  audienceDeepAnalysis?: {
    profile: string;
    keyThemes: string;
    emergingInterests: string;
    communityOpportunities: string;
  };
  performanceAnalysis?: string;
  keyFindings: Array<{ title: string; evidence: string }>;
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

export interface SponsorReportData {
  eventId: string;
  eventTitle: string;
  eventDescription?: string;
  eventType: EventType;
  eventDate: string;
  eventLocation: string;
  organizerName: string;
  customQuestions?: any[];
  totalRegistered: number;
  totalAttended: number;
  totalCheckInRecords?: number;
  attendanceRate: number;
  badgeDistribution: {
    attended: number;
    participant: number;
    winner: number;
    speaker: number;
  };
  uniqueBadgeHolders?: number;
  totalBadgeRecords?: number;
  registrationsOverTime: { date: string; count: number }[];
  postEventRegistrationsOverTime?: { date: string; count: number }[];
  registrationWindowStats?: ReportRegistrationWindowStats;
  hourlyCheckIns: { time?: string; hour?: string; count: number }[];
  attendees?: AttendeeRosterItem[];
  rolesBreakdown?: { role: string; count: number; percentage: number }[];
  roleResponseStats?: ReportResponsePopulationStats;
  topOrganizations?: { name: string; count: number }[];
  totalOrganizationsCount?: number;
  totalOrganizationAffiliations?: number;
  organizationSectors?: ReportOrganizationSectors;
  reconciliationStats?: ReportReconciliationStats;
  feedbackSummary?: ReportFeedbackSummary;
  exhibitorLeadSummary?: ReportExhibitorLeadSummary;
  metricOrigins?: Record<string, ReportMetricOrigin>;
  snapshotMetadata?: ReportSnapshotMetadata;
  sponsorsAndExhibitors?: ReportSponsorExhibitorRecord[];
  goalsBreakdown?: { goal: string; count: number; percentage: number }[];
  goalResponseStats?: ReportResponsePopulationStats;
  interestsBreakdown?: { name: string; count: number; percentage: number }[];
  interestResponseStats?: ReportResponsePopulationStats;
  sampleInterests?: string[];
  consistencyValidation?: ReportConsistencyValidation;
  aiNarrative?: ReportAiNarrative;
  customNotes?: string;
  customSections?: IReportSectionItem[];
  isCustomized?: boolean;
  isNarrativeStale?: boolean;
  narrativeSource?: 'ai' | 'deterministic' | 'organizer_edited';
  metricsHash?: string;
  updatedAt?: string;
}

export interface IReportSectionItem {
  id: string;
  key?: string;
  title: string;
  content?: string;
  type: 'standard' | 'custom';
  order?: number;
}
