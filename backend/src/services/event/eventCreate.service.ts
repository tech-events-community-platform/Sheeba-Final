import { query, getClient } from '../../config/db';
import { EventType } from '../../types';
import { CacheService } from '../cache.service';
import { ScannerService } from '../scanner.service';
import { AuditService } from '../audit.service';
import { SubscriptionService } from '../subscription.service';
import { DEFAULT_EVENT_POSTER, formatEvent } from './eventFormatter';

export async function createEvent(
  organizerId: string,
  data: {
    title: string;
    description: string;
    type?: EventType;
    date: string;
    startTime?: string;
    endTime?: string;
    location: string;
    venueName?: string;
    capacity: number;
    isPaid?: boolean;
    ticketPrice?: number;
    isPublicized?: boolean;
    requiresApproval?: boolean;
    customQuestions?: any[];
    bannerUrl?: string;
    posterImageUrl?: string;
    organizerName?: string;
  }
): Promise<any> {
  const {
    title,
    description,
    type = 'workshop',
    date,
    startTime = '09:00 AM',
    endTime = '05:00 PM',
    location,
    venueName = location,
    capacity,
    isPaid = false,
    ticketPrice = 0,
    isPublicized = false,
    paymentMethods = [],
    requiresApproval = false,
    requiresScanners = false,
    requires_scanners,
    scannerEmails = [],
    scanner_emails,
    customQuestions = [],
    bannerUrl,
    posterImageUrl,
    requestExhibitors = (data as any).requestExhibitors ?? (data as any).request_exhibitors ?? (data as any).enableExhibitors ?? false,
  } = data as any;

  const effectiveRequiresScanners = Boolean(requiresScanners ?? requires_scanners ?? false);
  const effectiveScannerEmails =
    Array.isArray(scannerEmails) && scannerEmails.length > 0
      ? scannerEmails
      : Array.isArray(scanner_emails)
      ? scanner_emails
      : [];

  const poster = posterImageUrl || bannerUrl || DEFAULT_EVENT_POSTER;
  const timeStr = `${startTime} - ${endTime} EAT`;
  const shareLinkToken = `shb-${Math.random().toString(36).substring(2, 8)}`;
  const client = await getClient();
  let insertedEvent: any;

  try {
    await client.query('BEGIN');
    await SubscriptionService.validateCanCreateEvent(organizerId, client);

    const result = await client.query(
      `INSERT INTO events (
        organizer_id, title, description, event_type, category, event_date,
        start_time, end_time, time_str, location, venue_name, capacity,
        status, is_paid, is_publicized, ticket_price, currency, share_link_token,
        custom_questions, banner_url, poster_image_url, requires_approval, payment_methods,
        requires_scanners
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'open', $13, $14, $15, 'ETB', $16, $17, $18, $19, $20, $21, $22)
      RETURNING *`,
      [
        organizerId,
        title,
        description,
        type,
        type.charAt(0).toUpperCase() + type.slice(1),
        new Date(date),
        startTime,
        endTime,
        timeStr,
        location,
        venueName,
        capacity,
        isPaid,
        Boolean(isPublicized),
        ticketPrice,
        shareLinkToken,
        JSON.stringify(customQuestions),
        poster,
        poster,
        Boolean(requiresApproval),
        JSON.stringify(paymentMethods || []),
        effectiveRequiresScanners,
      ]
    );

    insertedEvent = result.rows[0];
    await SubscriptionService.syncEventsUsed(organizerId, client);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  if (Boolean(requestExhibitors)) {
    try {
      await query(
        `INSERT INTO exhibitor_calls (
          event_id, is_enabled, status, total_space_sqm, price_per_sqm, max_exhibitors, updated_at
        ) VALUES ($1, TRUE, 'open', 50, 0, 20, NOW())
        ON CONFLICT (event_id) DO UPDATE SET is_enabled = TRUE, status = 'open', updated_at = NOW()`,
        [insertedEvent.id]
      );
      await CacheService.delPattern('exhibitors:explore*');
      await CacheService.delPattern('*http:*/api/exhibitors/explore*');
    } catch (callErr) {
      console.warn('Failed to auto-create exhibitor call for event:', callErr);
    }
  }

  if (effectiveRequiresScanners && effectiveScannerEmails.length > 0) {
    await ScannerService.assignScanners({
      eventId: insertedEvent.id,
      organizerId,
      emails: effectiveScannerEmails,
    });
  }

  const userRes = await query('SELECT full_name, organization, email FROM users WHERE id = $1', [organizerId]);
  const userRow = userRes.rows[0] || {};

  const formatted = formatEvent({
    ...insertedEvent,
    organizer_name: userRow.full_name,
    organizer_organization: userRow.organization,
    organizer_email: userRow.email,
  });

  await CacheService.delPattern('events:list*');
  await CacheService.delPattern('*http:*/api/events*');
  await CacheService.delPattern('matching:recommendations:*');

  await AuditService.logAction({
    action: 'EVENT_CREATED',
    category: 'EVENTS',
    entityType: 'event',
    entityId: formatted.id,
    entityTitle: formatted.title,
    performedBy: organizerId,
    performedByName: userRow.full_name,
    performedByEmail: userRow.email,
    details: `Event "${formatted.title}" created (${formatted.eventType})`,
    metadata: { eventType: formatted.eventType, location: formatted.location, isPaid: formatted.isPaid },
  });

  return formatted;
}
