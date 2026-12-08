import {
  AttendeeRosterItem,
  ReportFeedbackSummary,
  ReportMetricOrigin,
  ReportOrganizationSectors,
  ReportReconciliationStats,
  ReportRegistrationWindowStats,
  ReportResponsePopulationStats,
} from '../../types';

export interface ReviewRecordInput {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  isAnonymous: boolean;
  isVerifiedAttendee: boolean;
}

export interface CanonicalMetricAggregationInput {
  eventDate: string | Date;
  roster: AttendeeRosterItem[];
  badgeCounts: {
    attended: number;
    participant: number;
    winner: number;
    speaker: number;
  };
  uniqueBadgeHolders: number;
  totalCheckInRecords: number;
  hourlyCheckIns: Array<{ hour: string; count: number }>;
  customQuestions?: Array<{ id?: string; questionText?: string; title?: string }>;
  reviewsSummary?: {
    averageRating: number;
    totalReviews: number;
    ratingDistribution: Record<number, number>;
    reviews: ReviewRecordInput[];
  };
}

export interface CanonicalAggregatedMetrics {
  totalRegistered: number;
  totalAttended: number;
  totalCheckInRecords: number;
  attendanceRate: number;
  badgeDistribution: {
    attended: number;
    participant: number;
    winner: number;
    speaker: number;
  };
  uniqueBadgeHolders: number;
  totalBadgeRecords: number;
  registrationsOverTime: Array<{ date: string; count: number }>;
  postEventRegistrationsOverTime: Array<{ date: string; count: number }>;
  registrationWindowStats: ReportRegistrationWindowStats;
  hourlyCheckIns: Array<{ hour: string; count: number }>;
  rolesBreakdown: Array<{ role: string; count: number; percentage: number }>;
  roleResponseStats: ReportResponsePopulationStats;
  topOrganizations: Array<{ name: string; count: number }>;
  totalOrganizationsCount: number;
  totalOrganizationAffiliations: number;
  organizationSectors: ReportOrganizationSectors;
  reconciliationStats: ReportReconciliationStats;
  feedbackSummary: ReportFeedbackSummary;
  metricOrigins: Record<string, ReportMetricOrigin>;
  goalsBreakdown: Array<{ goal: string; count: number; percentage: number }>;
  goalResponseStats: ReportResponsePopulationStats;
  interestsBreakdown: Array<{ name: string; count: number; percentage: number }>;
  interestResponseStats: ReportResponsePopulationStats;
  sampleInterests: string[];
  customQA: Array<{ question: string; sampleAnswers: string[] }>;
}
