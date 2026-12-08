import type { EventType } from '../event';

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
  issuerName: string;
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
