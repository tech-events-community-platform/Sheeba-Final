import { getClient } from '../../config/db';
import { computeEventDayExpiration } from '../../utils/qr.util';
import { UserRole } from '../../types';
import { BadgeService } from '../badge.service';
import { EventService } from '../event.service';
import { ScannerService } from '../scanner.service';
import { assertActiveEventForCheckin, invalidateCheckinCaches } from './checkinHelpers';
import { lookupAttendee } from './checkinLookup.service';

export async function markAttended(params: {
  eventId: string;
  attendeeId: string;
  approvedByOrganizerId: string;
  userRole?: UserRole;
  notes?: string;
}) {
  const { eventId, attendeeId, approvedByOrganizerId, userRole, notes } = params;
  const event = await assertActiveEventForCheckin(eventId);
  const realEventId = event.id;

  await ScannerService.assertScannerOrOrganizerAccess(approvedByOrganizerId, realEventId, userRole);

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const regRes = await client.query(
      `SELECT r.id, r.user_id, r.status, r.deleted_at, u.full_name, u.email 
       FROM registrations r 
       JOIN users u ON r.user_id = u.id 
       WHERE r.event_id = $1 AND r.user_id = $2 FOR UPDATE`,
      [realEventId, attendeeId]
    );

    if (!regRes.rowCount || regRes.rowCount === 0) {
      const err: any = new Error('No active registration found for this attendee.');
      err.statusCode = 404;
      throw err;
    }

    const registration = regRes.rows[0];
    if (registration.deleted_at) {
      const err: any = new Error('Cannot check in: This registration is currently in the Recycle Bin.');
      err.statusCode = 400;
      err.code = 'REGISTRATION_DELETED';
      throw err;
    }
    if (registration.status === 'cancelled') {
      const err: any = new Error('Cannot check in. Registration has been cancelled.');
      err.statusCode = 400;
      err.code = 'REGISTRATION_CANCELLED';
      throw err;
    }

    const ticketRes = await client.query(
      `SELECT id, status, expires_at FROM tickets WHERE registration_id = $1 FOR UPDATE`,
      [registration.id]
    );
    if (ticketRes.rowCount && ticketRes.rowCount > 0) {
      const ticketRow = ticketRes.rows[0];
      if (ticketRow.status === 'CANCELLED') {
        const err: any = new Error('Cannot check in. This ticket has been cancelled.');
        err.statusCode = 400;
        err.code = 'TICKET_CANCELLED';
        throw err;
      }
      const ticketExp = ticketRow.expires_at
        ? new Date(ticketRow.expires_at)
        : event.date
        ? computeEventDayExpiration(event.date)
        : null;
      if (ticketExp && new Date().getTime() > ticketExp.getTime()) {
        const err: any = new Error('Cannot check in. This ticket has expired (valid until end of event day).');
        err.statusCode = 400;
        err.code = 'TICKET_EXPIRED';
        throw err;
      }
    }

    const existingCheckIn = await client.query(
      `SELECT id, approved_at FROM check_ins WHERE registration_id = $1 AND voided_at IS NULL`,
      [registration.id]
    );

    if (existingCheckIn.rowCount && existingCheckIn.rowCount > 0) {
      const prevCheckIn = existingCheckIn.rows[0];
      const formattedTime = new Date(prevCheckIn.approved_at).toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const err: any = new Error(`Already Checked In! This ticket was verified at ${formattedTime} EAT.`);
      err.statusCode = 409;
      err.code = 'ALREADY_CHECKED_IN';
      err.data = {
        checkedInAt: prevCheckIn.approved_at,
        attendee: { id: registration.user_id, name: registration.full_name, email: registration.email },
      };
      throw err;
    }

    const now = new Date();
    const ciRes = await client.query(
      `INSERT INTO check_ins (registration_id, event_id, user_id, approved_by, approved_at, notes)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, approved_at`,
      [registration.id, realEventId, attendeeId, approvedByOrganizerId, now, notes?.trim() || null]
    );
    const checkInId = ciRes.rows[0].id;

    const badgeRes = await client.query(
      `INSERT INTO badge_awards (badge_code, badge_label, event_id, user_id, awarded_by, awarded_at, organizer_note)
       VALUES ('attended', 'Attended', $1, $2, $3, $4, $5)
       ON CONFLICT (event_id, user_id, badge_code)
       DO UPDATE SET revoked_at = NULL, awarded_at = $4, revocation_reason = NULL, organizer_note = COALESCE($5, badge_awards.organizer_note)
       RETURNING id, badge_code, badge_label, event_id, user_id, awarded_by, awarded_at, organizer_note`,
      [realEventId, attendeeId, approvedByOrganizerId, now, notes?.trim() || null]
    );

    await client.query(
      `UPDATE tickets
       SET status = 'CHECKED_IN', checked_in_at = $1, checked_in_by = $2, updated_at = $1
       WHERE registration_id = $3`,
      [now, approvedByOrganizerId, registration.id]
    );

    await client.query('COMMIT');
    await invalidateCheckinCaches(realEventId, eventId, attendeeId);

    const updatedAttendee = await lookupAttendee(realEventId, attendeeId);
    const badgeAwarded = BadgeService.formatBadge({
      ...badgeRes.rows[0],
      event_title: event.title,
      event_type: event.type,
      event_date: event.date,
      event_location: event.location,
      attendee_name: updatedAttendee?.name,
      attendee_email: updatedAttendee?.email,
      issuer_name: event.venueName || event.organizerName || 'GDG Addis',
    });

    return {
      success: true,
      message: 'Check-in confirmed and Attended badge awarded!',
      checkInId,
      checkedInAt: now.toISOString(),
      badgeAwarded,
      rosterItem: updatedAttendee,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function undoCheckIn(params: {
  eventId: string;
  attendeeId: string;
  undoneByOrganizerId: string;
  userRole?: UserRole;
  reason?: string;
}) {
  const { eventId, attendeeId, undoneByOrganizerId, userRole, reason } = params;

  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }
  const realEventId = event.id;

  await ScannerService.assertScannerOrOrganizerAccess(undoneByOrganizerId, realEventId, userRole);

  const client = await getClient();
  try {
    await client.query('BEGIN');
    const now = new Date();

    await client.query(
      `UPDATE check_ins SET voided_at = $1, voided_by = $2, updated_at = $1
       WHERE event_id = $3 AND user_id = $4 AND voided_at IS NULL`,
      [now, undoneByOrganizerId, realEventId, attendeeId]
    );

    await client.query(
      `UPDATE badge_awards
       SET revoked_at = $1, revoked_by = $2, revocation_reason = COALESCE($5, 'Check-in undone by organizer'), updated_at = $1
       WHERE event_id = $3 AND user_id = $4 AND badge_code = 'attended'`,
      [now, undoneByOrganizerId, realEventId, attendeeId, reason || 'Check-in soft-voided by organizer']
    );

    await client.query(
      `UPDATE tickets SET status = 'ISSUED', checked_in_at = NULL, checked_in_by = NULL, updated_at = $1
       WHERE event_id = $2 AND user_id = $3`,
      [now, realEventId, attendeeId]
    );

    await client.query('COMMIT');
    await invalidateCheckinCaches(realEventId, eventId, attendeeId);

    const updatedAttendee = await lookupAttendee(realEventId, attendeeId);
    return {
      success: true,
      message: 'Check-in soft-voided successfully. Ticket reset to ISSUED.',
      rosterItem: updatedAttendee,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function approveCheckIn(params: {
  eventId: string;
  attendeeId: string;
  approvedByOrganizerId: string;
  userRole: UserRole;
}) {
  return markAttended(params);
}
