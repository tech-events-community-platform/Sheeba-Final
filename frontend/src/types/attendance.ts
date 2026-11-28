import type { EventType } from './event';

export type BadgeCode = 'attended' | 'participant' | 'winner' | 'speaker';

export interface BadgeDefinition {
  code: BadgeCode;
  label: string;
  description: string;
  iconName: string;
}

export interface BadgeAward {
  id: string;
  badgeCode: BadgeCode;
  badgeLabel: string;
  eventId: string;
  eventTitle: string;
  eventType: EventType;
  eventDate: string;
  eventLocation: string;
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  issuerName: string; // e.g. "GDG Addis"
  organizerName?: string;
  givenBy?: string;
  awardedBy: string;
  awardedAt: string;
  revokedAt?: string | null;
  organizerNote?: string | null;
  eventDescription?: string | null;
  eventTime?: string | null;
}

export interface AttendeeRosterItem {
  id: string;
  registrationId: string;
  attendeeId: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  registrationDate: string;
  status: 'Registered' | 'Checked in';
  checkInTime?: string;
  badges: BadgeCode[];
  answers?: Record<string, any>;
  approvalStatus?: 'registered' | 'pending' | 'approved' | 'rejected';
  reviewedAt?: string | null;
  rejectionReason?: string | null;
  notificationStatus?: 'pending' | 'sent' | 'failed' | 'retry';
  notificationError?: string | null;
}

export interface ReportResponsePopulationStats {
  validResponses: number;
  unanswered: number;
  totalRegistrations: number;
  questionLabel?: string;
  dimensionType?: 'startup_stage' | 'participant_role';
}

export interface ReportRegistrationWindowStats {
  preEventCount: number;
  postEventCount: number;
  totalCount: number;
  cutoffIso: string;
  final72HoursCount: number;
  final72HoursRateOfTotal: number;
  final72HoursRateOfPreEvent: number;
}

export interface ReportSponsorExhibitorRecord {
  businessName: string;
  category?: string;
  source: string;
  status: string;
  isPaid: boolean;
  amount: number;
  currency: string;
}

export interface ReportConsistencyCheck {
  key: string;
  passed: boolean;
  message: string;
}

export interface ReportConsistencyValidation {
  isValid: boolean;
  checkedAt: string;
  checks: ReportConsistencyCheck[];
  warnings: string[];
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
  sponsorsAndExhibitors?: ReportSponsorExhibitorRecord[];
  goalsBreakdown?: { goal: string; count: number; percentage: number }[];
  goalResponseStats?: ReportResponsePopulationStats;
  interestsBreakdown?: { name: string; count: number; percentage: number }[];
  interestResponseStats?: ReportResponsePopulationStats;
  sampleInterests?: string[];
  consistencyValidation?: ReportConsistencyValidation;
  aiNarrative?: {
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
  };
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
