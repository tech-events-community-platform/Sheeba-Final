import { BadgeCode, EventType, RegistrationApprovalStatus } from './event.types';
import { ReportAiNarrative } from './reportNarrative.types';

export interface AttendeeRosterItem {
  id: string;
  registrationId: string;
  attendeeId: string;
  name: string;
  email: string;
  phone?: string;
  organization?: string;
  registrationDate: string;
  registeredAtIso?: string;
  status: 'Registered' | 'Checked in';
  checkInTime?: string;
  badges: BadgeCode[];
  answers?: Record<string, any>;
  approvalStatus?: RegistrationApprovalStatus;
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
  boothVisitorsCount?: number;
}

export interface ReportReconciliationStats {
  rawRegistrationRecords: number;
  uniqueParticipants: number;
  duplicateParticipantsMerged: number;
  registeredParticipants: number;
  verifiedUniqueAttendees: number;
  totalCheckInScanRecords: number;
  uniqueBadgeHolders: number;
  totalBadgeRecords: number;
  affiliationSubmissions: number;
  distinctNormalizedOrganizations: number;
  nonOrganizationEntriesExcluded: number;
}

export interface ReportOrganizationSectors {
  governmentAndPublic: Array<{ name: string; count: number }>;
  privateSector: Array<{ name: string; count: number }>;
  academicAndResearch: Array<{ name: string; count: number }>;
  developmentAndCivilSociety: Array<{ name: string; count: number }>;
  otherOrUnclassified: Array<{ name: string; count: number }>;
}

export interface ReportFeedbackSummary {
  totalFeedbackSubmissions: number;
  averageRating: number;
  verifiedAttendeeReviewCount: number;
  ratingDistribution: Record<number, number>;
  anonymizedTestimonials: Array<{
    quote: string;
    rating: number;
    isVerifiedAttendee: boolean;
    reviewerLabel: string;
  }>;
}

export interface ReportExhibitorLeadSummary {
  totalBoothVisitorsTracked: number;
  vendorsWithLeadsTracked: number;
}

export interface ReportMetricOrigin {
  source: string;
  numerator?: number;
  denominator?: number;
  note?: string;
}

export interface ReportSnapshotMetadata {
  generatedAt: string;
  metricsHash: string;
  historicalSnapshotDiff?: string[];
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
  eventDescription: string;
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
  registrationsOverTime: Array<{ date: string; count: number }>;
  postEventRegistrationsOverTime?: Array<{ date: string; count: number }>;
  registrationWindowStats?: ReportRegistrationWindowStats;
  hourlyCheckIns?: Array<{ hour: string; count: number }>;
  attendees: AttendeeRosterItem[];
  rolesBreakdown?: Array<{ role: string; count: number; percentage: number }>;
  roleResponseStats?: ReportResponsePopulationStats;
  topOrganizations?: Array<{ name: string; count: number }>;
  totalOrganizationsCount?: number;
  totalOrganizationAffiliations?: number;
  organizationSectors?: ReportOrganizationSectors;
  reconciliationStats?: ReportReconciliationStats;
  feedbackSummary?: ReportFeedbackSummary;
  exhibitorLeadSummary?: ReportExhibitorLeadSummary;
  metricOrigins?: Record<string, ReportMetricOrigin>;
  snapshotMetadata?: ReportSnapshotMetadata;
  sponsorsAndExhibitors?: ReportSponsorExhibitorRecord[];
  goalsBreakdown?: Array<{ goal: string; count: number; percentage: number }>;
  goalResponseStats?: ReportResponsePopulationStats;
  interestsBreakdown?: Array<{ name: string; count: number; percentage: number }>;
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
