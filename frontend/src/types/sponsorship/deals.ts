import type { ISponsorshipApplication } from './application';

export type SponsorshipDealStatus =
  | 'INTERESTED'
  | 'DECLINED'
  | 'DEAL_ACCEPTED'
  | 'REJECTED'
  | 'WITHDRAWN'
  | 'PENDING'
  | 'APPROVED';

export interface ISponsorshipDeal {
  id: string;
  application_id: string;
  sponsor_id: string;
  status: SponsorshipDealStatus;
  package_name?: string;
  pledged_amount?: number;
  sponsor_notes?: string;
  allow_attendee_sharing?: boolean;
  proposal_message?: string;
  rejection_reason?: string;
  reviewed_by?: string;
  reviewed_at?: string;
  created_at: string;
  updated_at: string;
  application?: ISponsorshipApplication;
  sponsor?: {
    id: string;
    representative?: string;
    full_name?: string;
    email: string;
    phone?: string;
    company_name?: string;
    company_phone?: string;
    company_website?: string;
    company_description?: string;
    industry_category?: string;
    logo?: string;
    avatar_url?: string;
  };
  reviewer?: { id: string; name: string; email: string } | null;
}

export interface IApprovedPitchSponsor {
  dealId: string;
  packageName?: string;
  pledgedAmount: number;
  proposalMessage?: string;
  reviewedAt?: string;
  applicationDate?: string;
  sponsor: {
    id: string;
    representativeName: string;
    contactEmail: string;
    phone?: string;
    companyName: string;
    companyWebsite?: string;
    companyDescription?: string;
    companyLogo?: string;
    industryCategory?: string;
  };
  deliverables?: ISponsorDeliverable | null;
}

export interface ISponsorDeliverable {
  id?: string;
  dealId?: string | null;
  sponsorId?: string;
  companyName: string;
  website?: string;
  tagline?: string;
  primaryColor?: string;
  secondaryColor?: string;
  mediaKitUrl?: string;
  bio?: string;
  boothPreference?: string;
  avRequirements?: string;
  ticketVouchersNeeded?: string;
  repName: string;
  repTitle: string;
  repPhone: string;
  repEmail: string;
  status?: 'DRAFT' | 'SUBMITTED' | 'IN_PROGRESS' | 'FULFILLED';
  packageName?: string;
  dealStatus?: string;
  pitchTitle?: string;
  isDefaultTemplate?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ISponsorPublicProfile {
  id: string;
  name: string;
  representativeName: string;
  email: string;
  companyName?: string;
  industryCategory?: string;
  website?: string;
  phone?: string;
  avatarUrl?: string;
  bio?: string;
  memberSince?: string;
}

export interface ISponsorRelationshipItem {
  deal_id: string;
  application_id: string;
  sponsor_id: string;
  deal_status: SponsorshipDealStatus;
  package_name?: string | null;
  pledged_amount?: number | null;
  sponsor_notes?: string | null;
  allow_attendee_sharing?: boolean;
  interest_expressed_at: string;
  deal_updated_at: string;
  application: {
    id: string;
    event_title: string;
    event_type?: string;
    category?: string;
    expected_date: string;
    location: string;
    expected_attendees?: number;
    funding_goal?: number;
    currency?: string;
    status?: string;
  };
  sponsor: {
    id: string;
    name: string;
    representative_name: string;
    email: string;
    phone?: string;
    company_name?: string;
    industry_category?: string;
    company_website?: string;
    company_phone?: string;
    avatar_url?: string;
    bio?: string;
  };
}

export interface ISponsorEventItem {
  deal_id: string;
  application_id: string;
  event_title: string;
  event_type?: string;
  category?: string;
  expected_date: string;
  location: string;
  expected_attendees?: number;
  funding_goal?: number;
  currency?: string;
  package_name?: string | null;
  pledged_amount?: number | null;
  deal_status: SponsorshipDealStatus;
  allow_attendee_sharing: boolean;
  checked_in_count?: number;
  organizer?: {
    name: string;
    organization?: string;
    avatar_url?: string;
    email?: string;
    phone?: string;
  };
  created_at: string;
  updated_at: string;
}

export interface ISponsorCheckedInAttendeeItem {
  attendee_id: string;
  attendee_name: string;
  checked_in_at: string;
  record_status?: 'NOT_RECORDED' | 'RECORDED';
  is_recorded?: boolean;
  recorded_at?: string | null;
}
