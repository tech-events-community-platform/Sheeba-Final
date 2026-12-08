import { query } from '../../config/db';
import { verifyTicketToken } from '../../utils/qr.util';
import { EventService } from '../event.service';
import { ScannerService } from '../scanner.service';

export async function lookupAttendee(
  eventIdOrToken: string,
  queryText: string,
  organizerId?: string,
  userRole?: string
) {
  const event = await EventService.getEventById(eventIdOrToken);
  if (!event) return null;
  const realEventId = event.id;

  if (organizerId) {
    await ScannerService.assertScannerOrOrganizerAccess(organizerId, realEventId, userRole);
  }

  const cleanQuery = queryText.trim();
  const isToken = cleanQuery.startsWith('eyJ') || cleanQuery.includes('shb_');
  let targetUserId: string | null = null;
  let targetTicketId: string | null = null;

  if (isToken) {
    try {
      const payload = verifyTicketToken(cleanQuery);
      targetUserId = payload.userId || null;
      targetTicketId = payload.ticketId;
    } catch {
      const tRes = await query('SELECT user_id, id FROM tickets WHERE event_id = $1 AND qr_token = $2', [
        realEventId,
        cleanQuery,
      ]);
      if (tRes.rowCount && tRes.rowCount > 0) {
        targetUserId = tRes.rows[0].user_id;
        targetTicketId = tRes.rows[0].id;
      }
    }
  } else if (cleanQuery.toUpperCase().startsWith('SHB-')) {
    const codeRes = await query('SELECT user_id, id FROM tickets WHERE event_id = $1 AND UPPER(ticket_code) = $2', [
      realEventId,
      cleanQuery.toUpperCase(),
    ]);
    if (codeRes.rowCount && codeRes.rowCount > 0) {
      targetUserId = codeRes.rows[0].user_id;
      targetTicketId = codeRes.rows[0].id;
    }
  }

  const conditions: string[] = ['r.event_id = $1', "r.status = 'registered'", 'r.deleted_at IS NULL'];
  const values: any[] = [realEventId];

  if (targetTicketId) {
    conditions.push('t.id = $2');
    values.push(targetTicketId);
  } else if (targetUserId) {
    conditions.push('u.id = $2');
    values.push(targetUserId);
  } else {
    conditions.push('(u.full_name ILIKE $2 OR u.email ILIKE $2 OR t.ticket_code ILIKE $2)');
    values.push(`%${cleanQuery}%`);
  }

  const queryTextStr = `
    SELECT 
      r.id AS registration_id, u.id AS attendee_id, u.full_name AS name, u.email,
      r.registered_at, r.answers, ci.id AS check_in_id, ci.approved_at AS check_in_time, ci.voided_at,
      t.id AS ticket_id, t.ticket_code, t.status AS ticket_status,
      COALESCE(json_agg(b.badge_code) FILTER (WHERE b.id IS NOT NULL AND b.revoked_at IS NULL), '[]'::json) AS badges
    FROM registrations r
    JOIN users u ON r.user_id = u.id
    LEFT JOIN check_ins ci ON ci.registration_id = r.id AND ci.voided_at IS NULL
    LEFT JOIN tickets t ON t.registration_id = r.id
    LEFT JOIN badge_awards b ON b.event_id = r.event_id AND b.user_id = u.id
    WHERE ${conditions.join(' AND ')}
    GROUP BY r.id, u.id, ci.id, t.id
    LIMIT 1
  `;

  const result = await query(queryTextStr, values);
  if (!result.rowCount || result.rowCount === 0) return null;

  const row = result.rows[0];
  const isCheckedIn = Boolean(row.check_in_id && !row.voided_at);

  return {
    id: row.attendee_id,
    registrationId: row.registration_id,
    attendeeId: row.attendee_id,
    name: row.name,
    email: row.email,
    ticketCode: row.ticket_code,
    registrationDate: new Date(row.registered_at).toISOString().split('T')[0],
    status: isCheckedIn ? 'Checked in' : 'Registered',
    isCheckedIn,
    checkInId: row.check_in_id || null,
    checkInTime: row.check_in_time
      ? new Date(row.check_in_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ' EAT'
      : undefined,
    badges: row.badges || [],
    answers: typeof row.answers === 'string' ? JSON.parse(row.answers) : row.answers || {},
  };
}

export async function searchAttendees(
  eventId: string,
  queryText: string,
  organizerId?: string,
  userRole?: string
) {
  const event = await EventService.getEventById(eventId);
  if (!event) return [];
  const realEventId = event.id;

  if (organizerId) {
    await ScannerService.assertScannerOrOrganizerAccess(organizerId, realEventId, userRole);
  }

  const clean = queryText.trim();
  if (!clean) return [];

  const cleanQuery = `%${clean}%`;
  const res = await query(
    `SELECT 
      u.id, u.full_name AS name, u.email, u.phone, u.avatar_url,
      t.ticket_code, t.status AS ticket_status, ci.approved_at AS check_in_time,
      ci.id AS check_in_id, ci.voided_at, r.registered_at, r.answers,
      EXISTS(SELECT 1 FROM badge_awards b WHERE b.event_id = $1 AND b.user_id = u.id AND b.badge_code = 'attended' AND b.revoked_at IS NULL) AS has_attended_badge
    FROM registrations r
    JOIN users u ON r.user_id = u.id
    LEFT JOIN tickets t ON t.registration_id = r.id
    LEFT JOIN check_ins ci ON ci.registration_id = r.id AND ci.voided_at IS NULL
    WHERE r.event_id = $1 AND r.status = 'registered' AND (u.full_name ILIKE $2 OR u.email ILIKE $2 OR t.ticket_code ILIKE $2)
    ORDER BY u.full_name ASC
    LIMIT 10`,
    [event.id, cleanQuery]
  );

  return res.rows.map((row) => ({
    id: row.id,
    attendeeId: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    avatarUrl: row.avatar_url,
    ticketCode: row.ticket_code,
    ticketStatus: row.ticket_status,
    isCheckedIn: Boolean(row.check_in_id && !row.voided_at),
    checkInTime: row.check_in_time,
    registrationDate: row.registered_at,
    hasAttendedBadge: Boolean(row.has_attended_badge),
    answers: typeof row.answers === 'string' ? JSON.parse(row.answers) : row.answers || {},
  }));
}
