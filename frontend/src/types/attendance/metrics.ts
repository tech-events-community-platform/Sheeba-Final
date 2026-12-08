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
