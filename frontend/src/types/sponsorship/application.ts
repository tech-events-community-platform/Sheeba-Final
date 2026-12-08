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
  taken_down_at?: string | null;
  taken_down_by?: string | null;
  created_at: string;
  updated_at: string;
  organizer_name?: string;
  organizer_organization?: string;
  organizer_avatar?: string;
  organizer_email?: string;
  organizer_phone?: string;
  interested_sponsors_count?: number;
  approved_sponsors_count?: number;
  user_deal_status?: string | null;
  user_deal?: any;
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
  created_at: string;
}
