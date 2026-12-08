export interface AttendeeRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  eventsRegistered: number;
  eventsAttended: number;
  status: string;
  approvalStatus: string;
  registeredAt: string;
}

export interface OrganizerRecord {
  id: string;
  name: string;
  email: string;
  phone?: string;
  applicantType?: string;
  organization: string;
  organizationType?: string;
  applicantPosition?: string;
  organizationDescription?: string;
  organizationWebsite?: string;
  organizationLogo?: string;
  personalIntroduction?: string;
  bio?: string;
  eventsCount: number;
  totalCheckIns: number;
  status: string;
  approvalStatus: string;
  isActive: boolean;
  rejectionReason?: string;
  infoRequestedNotes?: string;
  appliedAt?: string;
  registeredAt: string;
}

export interface SponsorRecord {
  id: string;
  name: string;
  email: string;
  companyName: string;
  industryCategory: string;
  phone?: string;
  website?: string;
  companyWebsite?: string;
  companyPhone?: string;
  bio?: string;
  avatarUrl?: string;
  sponsorPreferences?: {
    sponsorshipObjectives?: string[];
    targetAudience?: string[];
    targetSkills?: string[];
    targetInterests?: string[];
    preferredEventCategories?: string[];
    preferredEventTypes?: string[];
    preferredLocations?: string[];
    minBudget?: number | null;
    maxBudget?: number | null;
    preferredBenefits?: string[];
    additionalPreferences?: Record<string, any>;
  };
  status: string;
  approvalStatus: string;
  isActive: boolean;
  registeredAt: string;
  updatedAt?: string;
}

export type AdminUserTab = 'ORGANIZERS' | 'ATTENDEES' | 'SPONSORS';
export type ReviewSubTab = 'pending' | 'approved' | 'rejected';

export interface DeleteModalUser {
  id: string;
  name: string;
  email: string;
  roleLabel: string;
}

export interface UsersSummaryStats {
  organizersTotal: number;
  organizersPending: number;
  organizersApproved: number;
  organizersRejected: number;
  sponsorsTotal: number;
  sponsorsPending: number;
  sponsorsApproved: number;
  sponsorsRejected: number;
  attendeesTotal: number;
}
