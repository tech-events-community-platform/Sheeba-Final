import { EventType } from '../../types';
import {
  generateTicketToken,
  generateQrDataUrl,
  generateTicketCode,
  computeEventDayExpiration,
} from '../../utils/qr.util';
import { CacheService } from '../cache.service';
import { getFrontendUrl } from '../../config/env';

export const DEFAULT_EVENT_POSTER =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80';

export function formatEvent(row: any): any {
  const isPaid = Boolean(row.is_paid);
  const ticketPrice = parseFloat(row.ticket_price || '0');

  let formattedDate = '2026-09-20';
  if (row.event_date) {
    try {
      const d = new Date(row.event_date);
      formattedDate = new Intl.DateTimeFormat('en-CA', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        timeZone: 'Africa/Addis_Ababa',
      }).format(d);
    } catch {
      formattedDate = String(row.event_date);
    }
  }

  const registeredCount = parseInt(row.registered_count || '0', 10);
  const capacity = parseInt(row.capacity || '100', 10);
  const isFull = registeredCount >= capacity;
  const posterUrl = row.poster_image_url || row.banner_url || DEFAULT_EVENT_POSTER;

  const expDate = computeEventDayExpiration(row.event_date || formattedDate);
  const now = new Date();
  const isPassed = now.getTime() > expDate.getTime();

  const startOfDayEAT = new Date(expDate.getTime() - 24 * 60 * 60 * 1000 + 1);
  let timeState: 'ongoing' | 'upcoming' | 'past' = 'upcoming';
  if (isPassed) {
    timeState = 'past';
  } else if (now.getTime() >= startOfDayEAT.getTime() && now.getTime() <= expDate.getTime()) {
    timeState = 'ongoing';
  }

  let effectiveStatus = row.status || 'open';
  if (isPassed && (effectiveStatus === 'open' || effectiveStatus === 'published')) {
    effectiveStatus = 'completed';
  }

  return {
    id: row.id,
    organizerId: row.organizer_id,
    organizerName: row.organizer_organization || row.organization || row.organizer_name || 'Organizer',
    organizationName: row.organizer_organization || row.organization || '',
    organizerEmail: row.organizer_email || '',
    title: row.title,
    description: row.description,
    type: (row.event_type || 'workshop') as EventType,
    category: row.category || 'Tech',
    date: formattedDate,
    rawDate: row.event_date,
    startTime: row.start_time || '09:00 AM',
    endTime: row.end_time || '05:00 PM',
    time: row.time_str || `${row.start_time || '09:00 AM'} - ${row.end_time || '05:00 PM'} EAT`,
    location: row.location,
    venueName: row.venue_name || row.location,
    capacity,
    registeredCount,
    checkedInCount: parseInt(row.checked_in_count || '0', 10),
    isFull: isFull || isPassed,
    status: effectiveStatus,
    rawStatus: row.status || 'open',
    isPassed,
    timeState,
    isPaid,
    ticketPrice,
    isPublicized: Boolean(row.is_publicized),
    isPublicityModerated: Boolean(row.is_publicity_moderated),
    publicityTakedownReason: row.publicity_takedown_reason || null,
    publicityModeratedAt: row.publicity_moderated_at || null,
    publicityModeratedBy: row.publicity_moderated_by || null,
    currency: row.currency || 'ETB',
    paymentMethods: typeof row.payment_methods === 'string' ? JSON.parse(row.payment_methods) : row.payment_methods || [],
    requiresApproval: Boolean(row.requires_approval),
    requiresScanners: Boolean(row.requires_scanners),
    shareLinkToken: row.share_link_token || row.id,
    customQuestions:
      typeof row.custom_questions === 'string' ? JSON.parse(row.custom_questions) : row.custom_questions || [],
    bannerUrl: posterUrl,
    posterImageUrl: posterUrl,
    expiresAt: expDate.toISOString(),
    createdAt: row.created_at,
  };
}

export async function invalidateEventCaches(
  realId: string,
  identifier?: string,
  shareLinkToken?: string,
  includeListsAndMatching = false
): Promise<void> {
  await CacheService.delPattern('events:list*');
  await CacheService.delPattern(`event:${realId}*`);
  await CacheService.del(`event:${realId}:roster`);
  await CacheService.delPattern(`*http:*/api/events/${realId}*`);
  await CacheService.del(`report:${realId}`);

  if (identifier && identifier !== realId) {
    await CacheService.delPattern(`event:${identifier}*`);
    await CacheService.del(`event:${identifier}:roster`);
    await CacheService.delPattern(`*http:*/api/events/${identifier}*`);
    await CacheService.del(`report:${identifier}`);
  }
  if (shareLinkToken) {
    await CacheService.delPattern(`event:${shareLinkToken}*`);
  }
  if (includeListsAndMatching) {
    await CacheService.delPattern('*http:*/api/events*');
    await CacheService.delPattern('matching:recommendations:*');
  }
}

export async function issueTicketAndQr(
  client: any,
  params: {
    event: any;
    registrationId: string;
    attendeeId: string;
    attendeeName: string;
    attendeeEmail: string;
    upsertOnConflict?: boolean;
  }
) {
  const { event, registrationId, attendeeId, attendeeName, attendeeEmail, upsertOnConflict } = params;
  const eventDate = event.rawDate || event.date;
  const ticketCode = generateTicketCode(eventDate);
  const ticketId = (await client.query('SELECT gen_random_uuid() AS id')).rows[0].id;
  const expiresAt = computeEventDayExpiration(eventDate);
  const qrToken = generateTicketToken(ticketId, event.id, eventDate);

  const frontendUrl = getFrontendUrl();
  const verifyUrl = `${frontendUrl}/verify-ticket?token=${encodeURIComponent(qrToken)}&code=${encodeURIComponent(ticketCode)}`;
  const qrPayload = [
    'SHEEBA VERIFIED PASS',
    `Attendee: ${attendeeName}`,
    attendeeEmail ? `Email: ${attendeeEmail}` : '',
    `Event: ${event.title}`,
    `Code: ${ticketCode}`,
    'Status: Valid',
    `Verify: ${verifyUrl}`,
  ]
    .filter(Boolean)
    .join('\n');

  const qrDataUrl = await generateQrDataUrl(qrPayload);

  const conflictSql = upsertOnConflict
    ? `ON CONFLICT (registration_id) DO UPDATE SET 
        status = 'ISSUED', qr_token = EXCLUDED.qr_token, qr_code_data_url = EXCLUDED.qr_code_data_url, updated_at = NOW()`
    : '';

  const ticketRes = await client.query(
    `INSERT INTO tickets (
      id, ticket_code, registration_id, event_id, user_id, qr_token, qr_code_data_url,
      status, is_paid, ticket_price, currency, expires_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'ISSUED', $8, $9, 'ETB', $10)
    ${conflictSql}
    RETURNING *`,
    [ticketId, ticketCode, registrationId, event.id, attendeeId, qrToken, qrDataUrl, event.isPaid, event.ticketPrice, expiresAt]
  );

  const rawTicket = ticketRes.rows[0];
  return {
    rawTicket,
    ticketCode,
    formattedTicket: {
      id: rawTicket.ticket_code || rawTicket.id,
      registrationId,
      eventId: event.id,
      eventTitle: event.title,
      eventType: event.type,
      eventDate: event.date,
      eventTime: event.time,
      eventLocation: event.location,
      attendeeId,
      attendeeName,
      attendeeEmail,
      qrToken: rawTicket.qr_token,
      qrDataUrl: rawTicket.qr_code_data_url,
      status: 'Valid',
      issuedAt: rawTicket.created_at,
      expiresAt: rawTicket.expires_at,
      isPaid: rawTicket.is_paid,
      ticketPrice: rawTicket.ticket_price,
      currency: 'ETB',
    },
  };
}
