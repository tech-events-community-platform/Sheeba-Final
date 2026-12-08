import { IUserSafe } from './user.types';

export type EventType = 'hackathon' | 'workshop' | 'meetup' | 'summit' | string;
export type EventStatus = 'open' | 'closed' | 'completed' | 'canceled' | 'postponed' | 'draft' | 'published';

export interface RegistrationQuestion {
  id: string;
  questionText: string;
  type?: string;
  options?: string[];
  isRequired: boolean;
  order?: number;
}

export interface PaymentDestination {
  id?: string;
  provider: string; // 'cbe', 'telebirr', 'awash', 'boa', etc.
  accountNumber: string;
  accountHolder?: string;
  label?: string;
}

export interface IEvent {
  id: string;
  organizer_id: string;
  title: string;
  description: string;
  event_type: EventType;
  category?: string;
  event_date: Date;
  end_date?: Date | null;
  start_time: string;
  end_time: string;
  time_str: string;
  location: string;
  venue_name?: string | null;
  capacity: number;
  status: EventStatus;
  is_paid: boolean;
  ticket_price: number;
  currency: string;
  share_link_token: string;
  custom_questions: RegistrationQuestion[];
  payment_methods?: PaymentDestination[];
  banner_url?: string | null;
  poster_image_url?: string | null;
  requires_approval?: boolean;
  is_publicized?: boolean;
  is_publicity_moderated?: boolean;
  publicity_takedown_reason?: string | null;
  publicity_moderated_at?: Date | string | null;
  publicity_moderated_by?: string | null;
  created_at: Date;
  updated_at: Date;
  // Computed / Joined fields
  registered_count?: number;
  checked_in_count?: number;
  organizer_name?: string;
  organizer_email?: string;
}

export interface ICheckIn {
  id: string;
  registration_id: string;
  event_id: string;
  user_id: string;
  approved_by: string;
  approved_at: Date;
  voided_at?: Date | null;
  voided_by?: string | null;
  created_at: Date;
  updated_at: Date;
}

export type RegistrationStatus = 'registered' | 'cancelled';
export type RegistrationApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface IRegistration {
  id: string;
  event_id: string;
  user_id: string;
  status: RegistrationStatus;
  approval_status?: RegistrationApprovalStatus;
  answers: Record<string, any>;
  payment_reference?: string | null;
  payment_status?: string | null;
  registered_at: Date;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  event?: IEvent;
  user?: IUserSafe;
}

export type TicketStatus = 'ISSUED' | 'CHECKED_IN' | 'CANCELLED' | 'EXPIRED' | 'Valid' | 'Used' | 'Cancelled' | 'Expired';

export interface ITicket {
  id: string;
  ticket_code: string;
  registration_id: string;
  event_id: string;
  user_id: string;
  qr_token: string;
  qr_code_data_url?: string | null;
  status: TicketStatus;
  is_paid: boolean;
  ticket_price: number;
  currency: string;
  expires_at?: Date | null;
  checked_in_at?: Date | null;
  checked_in_by?: string | null;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  event?: IEvent;
  user?: IUserSafe;
}

export interface IQrTicketPayload {
  ticketId: string;
  eventId: string;
  exp?: number;
  userId?: string;
  issuedAt?: number;
}

export type BadgeCode = 'attended' | 'participant' | 'winner' | 'speaker';

export interface IBadgeAward {
  id: string;
  badge_code: BadgeCode;
  badge_label: string;
  event_id: string;
  user_id: string;
  awarded_by: string;
  awarded_at: Date;
  revoked_at?: Date | null;
  revoked_by?: string | null;
  revocation_reason?: string | null;
  organizer_note?: string | null;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  event_title?: string;
  event_type?: EventType;
  event_date?: string;
  event_location?: string;
  attendee_name?: string;
  attendee_email?: string;
  issuer_name?: string;
}

export type PaymentType = 'ticket' | 'exhibitor_booth';

export interface IPayment {
  id: string;
  transaction_id: string;
  event_id: string;
  user_id: string;
  amount: number;
  commission_amount: number;
  organizer_payout: number;
  currency: string;
  status: 'SETTLED' | 'FAILED' | 'PENDING' | 'REFUNDED';
  payment_type?: PaymentType;
  vendor_id?: string;
  created_at: Date;
  updated_at: Date;
  // Joined fields
  event_title?: string;
  attendee_email?: string;
}
