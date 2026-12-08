import React from 'react';
import {
  Calendar,
  FileText,
  HandCoins,
  MessageSquare,
  Store,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import type { RecycleBinEntityType } from '../../types/recycleBin';

export type RecycleBinRole = 'ORGANIZER' | 'ATTENDEE' | 'SPONSOR' | 'EXHIBITOR' | 'ADMIN';

export interface EntityTypeOption {
  type: RecycleBinEntityType;
  label: string;
  icon: React.ElementType;
}

export function getEntityTypeOptions(
  role: RecycleBinRole,
  allowedEntityTypes?: EntityTypeOption[]
): EntityTypeOption[] {
  if (allowedEntityTypes) return allowedEntityTypes;
  switch (role) {
    case 'ORGANIZER':
      return [
        { type: 'event', label: 'Events', icon: Calendar },
        { type: 'registration', label: 'Attendee Roster', icon: Ticket },
        { type: 'sponsorship_application', label: 'Sponsorship Pitches', icon: HandCoins },
        { type: 'event_vendor', label: 'Exhibitor Booths', icon: Store },
      ];
    case 'ATTENDEE':
      return [
        { type: 'registration', label: 'Registrations & Tickets', icon: Ticket },
        { type: 'review', label: 'Event Reviews', icon: MessageSquare },
      ];
    case 'SPONSOR':
      return [{ type: 'sponsorship_deal', label: 'Deals & Pledges', icon: HandCoins }];
    case 'EXHIBITOR':
      return [{ type: 'event_vendor', label: 'Booth Bookings', icon: Store }];
    case 'ADMIN':
    default:
      return [
        { type: 'event', label: 'Events', icon: Calendar },
        { type: 'user', label: 'User Accounts', icon: UserIcon },
        { type: 'registration', label: 'Registrations', icon: Ticket },
        { type: 'sponsorship_application', label: 'Sponsorships', icon: HandCoins },
        { type: 'sponsorship_deal', label: 'Sponsor Deals', icon: HandCoins },
        { type: 'event_vendor', label: 'Exhibitor Vendors', icon: Store },
        { type: 'review', label: 'Reviews', icon: MessageSquare },
      ];
  }
}

export function getEntityMeta(type: RecycleBinEntityType, options: EntityTypeOption[]) {
  const found = options.find((o) => o.type === type);
  if (found) return found;
  switch (type) {
    case 'event':
      return { label: 'Event', icon: Calendar };
    case 'registration':
      return { label: 'Registration', icon: Ticket };
    case 'sponsorship_application':
      return { label: 'Sponsorship Pitch', icon: HandCoins };
    case 'sponsorship_deal':
      return { label: 'Sponsor Deal', icon: HandCoins };
    case 'event_vendor':
      return { label: 'Exhibitor Booth', icon: Store };
    case 'user':
      return { label: 'User Account', icon: UserIcon };
    case 'review':
      return { label: 'Review', icon: MessageSquare };
    default:
      return { label: 'Record', icon: FileText };
  }
}

export function getRecycleBinHeaderCopy(
  role: RecycleBinRole,
  title?: string,
  subtitle?: string
) {
  const resolvedTitle =
    title ||
    (role === 'ORGANIZER'
      ? 'Organizer Recycle Bin'
      : role === 'ATTENDEE'
      ? 'My Deleted Records'
      : role === 'SPONSOR'
      ? 'Sponsorship Recycle Bin'
      : role === 'EXHIBITOR'
      ? 'Exhibitor Recycle Bin'
      : 'System Recycle Bin & Data Governance');

  const resolvedSubtitle =
    subtitle ||
    (role === 'ORGANIZER'
      ? 'Manage and restore deleted events, attendee registrations, and vendor placements.'
      : role === 'ATTENDEE'
      ? 'Safely recover your cancelled registrations, tickets, and reviews within 30 days.'
      : role === 'SPONSOR'
      ? 'Recover deleted sponsorship deals, pitches, and agreements within the retention period.'
      : role === 'EXHIBITOR'
      ? 'Manage and restore your deleted booth booking requests and applications.'
      : 'Central governance for soft-deleted platform entities, retention policy enforcement, and audit logs.');

  return { resolvedTitle, resolvedSubtitle };
}

export const RESTORE_GUARANTEES: Record<RecycleBinEntityType, string[]> = {
  event: [
    'Preserves original registrations, ticket allocations, and vendor records.',
    'Restored into draft status so you can review details before publishing.',
    'Immediately reappears in your active Organizer Events dashboard.',
  ],
  registration: [
    'Restores your active attendee pass and check-in QR code credentials.',
    'Re-links ticket to your profile without altering payment history.',
  ],
  sponsorship_application: [
    'Re-opens your sponsorship pitch for organizer review.',
    'Retains all proposal packages and tier requirements.',
  ],
  sponsorship_deal: [
    'Restores deal tracking into your active pipeline.',
    'Restores tier deliverables and contact assignments.',
  ],
  event_vendor: [
    'Restores your booth booking application and placement.',
    'Preserves vendor receipts and booth staff allocations.',
  ],
  user: [
    'Restores user account credentials and profile data.',
    'Reactivates login access across Sheeba.',
  ],
  review: ['Restores rating and review comment to the event profile.'],
};
