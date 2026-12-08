import { IUserSafe } from './user.types';

export interface ISponsorshipPackage {
  id?: string;
  name: string;
  amount: number;
  perks: string;
}

export type SponsorshipApplicationStatus = 'OPEN' | 'UNDER_REVIEW' | 'FUNDED' | 'CLOSED';

export interface IEventSpeaker {
  name: string;
  role?: string;
  social?: string;
}

export interface IEventCoOrganizer {
  name: string;
  social?: string;
}

export interface IEventPastSponsor {
  name: string;
  website?: string;
}

export interface IEventPartner {
  name: string;
  social?: string;
}

export interface IApplicationAffiliations {
  speakers?: IEventSpeaker[];
  co_organizers?: IEventCoOrganizer[];
  past_sponsors?: IEventPastSponsor[];
  partners?: IEventPartner[];
}

export interface ISponsorshipApplication {
  id: string;
  organizer_id: string;
  event_title: string;
  event_type: string;
  category: string;
  expected_date: string;
  location: string;
  expected_attendees: number;
  target_audience: string;
  funding_goal: number;
  currency: string;
  description: string;
  packages: ISponsorshipPackage[];
  contact_name: string;
  contact_phone: string;
  contact_email: string;
  contact_telegram?: string;
  pitch_deck_url?: string;
  socials?: Record<string, string>;
  affiliations?: IApplicationAffiliations;
  status: SponsorshipApplicationStatus;
  is_taken_down?: boolean;
  takedown_reason?: string | null;
  taken_down_at?: Date | string | null;
  taken_down_by?: string | null;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  organizer_name?: string;
  organizer_organization?: string;
  organizer_avatar?: string;
  organizer_email?: string;
  organizer_phone?: string;
  interested_sponsors_count?: number;
}

export interface IContentModerationLog {
  id: string;
  content_type: 'publicized_event' | 'sponsorship_pitch';
  content_id: string;
  action: 'takedown' | 'restore';
  reason: string;
  performed_by: string;
  performer_name?: string;
  performer_email?: string;
  content_title?: string;
  metadata?: Record<string, any>;
  created_at: Date | string;
}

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
  dealt_at?: Date | null;
  dealt_by?: string | null;
  rejected_at?: Date | null;
  rejected_by?: string | null;
  withdrawn_at?: Date | null;
  proposal_message?: string;
  rejection_reason?: string;
  reviewed_by?: string;
  reviewed_at?: Date;
  deleted_at?: Date;
  deleted_by?: string;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  application?: ISponsorshipApplication;
  sponsor?: IUserSafe;
  reviewer?: {
    id: string;
    full_name: string;
    email: string;
  };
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
  package_name?: string;
  pledged_amount?: number;
  sponsor_notes?: string;
  allow_attendee_sharing?: boolean;
  interest_expressed_at: Date | string;
  deal_updated_at: Date | string;
  dealt_at?: Date | string | null;
  rejected_at?: Date | string | null;
  withdrawn_at?: Date | string | null;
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

// Phase 3: Sponsor Attendee Questionnaire & Response Types
export type SponsorQuestionType = 'SHORT_TEXT' | 'LONG_TEXT' | 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE' | 'RATING';

export interface ISponsorQuestionnaireQuestion {
  id: string;
  question: string;
  type: SponsorQuestionType;
  options?: string[];
  required: boolean;
}

export interface ISponsorQuestionnaire {
  id: string;
  deal_id: string;
  sponsor_id: string;
  version_number: number;
  title: string;
  questions: ISponsorQuestionnaireQuestion[];
  is_active: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface ISponsorAttendeeResponse {
  id: string;
  deal_id: string;
  sponsor_id: string;
  attendee_id: string;
  questionnaire_id?: string;
  version_number: number;
  questions_snapshot: ISponsorQuestionnaireQuestion[];
  answers: Record<string, any>;
  status: 'COMPLETED' | 'DRAFT';
  recorded_by?: string;
  created_at: Date | string;
  updated_at: Date | string;
}
