import { query } from '../../config/db';
import { verifyTicketToken, computeEventDayExpiration } from '../../utils/qr.util';
import { UserRole } from '../../types';
import { ScannerService } from '../scanner.service';
import { assertActiveEventForCheckin, extractCleanTokenOrCode } from './checkinHelpers';

export async function verifyTicketForScanner(params: {
  eventId: string;
  tokenOrCode: string;
  organizerId: string;
  userRole?: UserRole;
}) {
  const { eventId, tokenOrCode, organizerId, userRole } = params;
  const event = await assertActiveEventForCheckin(eventId);
  const realEventId = event.id;

  await ScannerService.assertScannerOrOrganizerAccess(organizerId, realEventId, userRole);

  const cleanInput = extractCleanTokenOrCode(tokenOrCode);
  if (!cleanInput) {
    const err: any = new Error('Please scan a QR code or enter a ticket token / code.');
    err.statusCode = 400;
    throw err;
  }

  let targetTicketId: string | null = null;
  if (cleanInput.startsWith('eyJ')) {
    let payload;
    try {
      payload = verifyTicketToken(cleanInput);
    } catch (tokenErr: any) {
      if (tokenErr.code === 'TOKEN_EXPIRED') {
        const err: any = new Error(
          'This ticket QR token has expired. Tickets are only valid until the end of the event day.'
        );
        err.statusCode = 400;
        err.code = 'TOKEN_EXPIRED';
        throw err;
      }
      const err: any = new Error('Invalid or corrupted ticket QR token signature.');
      err.statusCode = 400;
      err.code = 'INVALID_QR_SIGNATURE';
      throw err;
    }

    targetTicketId = payload.ticketId;
    if (payload.eventId && payload.eventId !== realEventId) {
      const wrongEventRes = await query('SELECT title FROM events WHERE id = $1', [payload.eventId]);
      const wrongEventTitle = wrongEventRes.rows[0]?.title || 'another event';
      const err: any = new Error(`Ticket is for "${wrongEventTitle}", not for this event.`);
      err.statusCode = 400;
      err.code = 'EVENT_MISMATCH';
      throw err;
    }
  }

  const baseSelect = `
    SELECT t.*, u.full_name, u.email, u.phone, u.avatar_url, u.organization,
           r.registered_at, r.answers, r.status as reg_status, r.deleted_at as reg_deleted_at
    FROM tickets t
    JOIN users u ON t.user_id = u.id
    JOIN registrations r ON t.registration_id = r.id
  `;

  const ticketRes = targetTicketId
    ? await query(`${baseSelect} WHERE t.id = $1 AND t.event_id = $2`, [targetTicketId, realEventId])
    : await query(
        `${baseSelect} WHERE (UPPER(t.ticket_code) = UPPER($1) OR t.qr_token = $1 OR UPPER(u.full_name) = UPPER($1) OR u.email ILIKE $1) AND t.event_id = $2`,
        [cleanInput, realEventId]
      );

  if (!ticketRes.rowCount || ticketRes.rowCount === 0) {
    const otherEvt = await query(
      `SELECT e.title FROM tickets t JOIN events e ON t.event_id = e.id JOIN users u ON t.user_id = u.id WHERE UPPER(t.ticket_code) = UPPER($1) OR t.qr_token = $1 OR UPPER(u.full_name) = UPPER($1) OR u.email ILIKE $1`,
      [cleanInput]
    );
    if (otherEvt.rowCount && otherEvt.rowCount > 0) {
      const err: any = new Error(`Ticket is for "${otherEvt.rows[0].title}", not for this event.`);
      err.statusCode = 400;
      err.code = 'EVENT_MISMATCH';
      throw err;
    }

    const err: any = new Error('No ticket found matching this QR code or ticket code.');
    err.statusCode = 404;
    err.code = 'TICKET_NOT_FOUND';
    throw err;
  }

  const row = ticketRes.rows[0];
  if (row.reg_deleted_at) {
    const err: any = new Error('Cannot check in: This attendee registration is currently in the Recycle Bin.');
    err.statusCode = 400;
    err.code = 'REGISTRATION_DELETED';
    throw err;
  }

  const now = new Date();
  const expDate = row.expires_at
    ? new Date(row.expires_at)
    : row.event_date
    ? computeEventDayExpiration(row.event_date)
    : null;
  const isExpired = expDate ? now.getTime() > expDate.getTime() : false;
  const isCancelled = row.status === 'CANCELLED' || row.reg_status === 'cancelled';

  const ciRes = await query(
    `SELECT id, approved_at, approved_by, voided_at FROM check_ins WHERE registration_id = $1 AND voided_at IS NULL`,
    [row.registration_id]
  );
  const activeCheckIn = ciRes.rowCount && ciRes.rowCount > 0 ? ciRes.rows[0] : null;
  const isAlreadyCheckedIn = Boolean(activeCheckIn || row.status === 'CHECKED_IN');

  const badgeRes = await query(
    `SELECT id, badge_label, awarded_at FROM badge_awards WHERE event_id = $1 AND user_id = $2 AND badge_code = 'attended' AND revoked_at IS NULL`,
    [realEventId, row.user_id]
  );
  const hasAttendedBadge = Boolean(badgeRes.rowCount && badgeRes.rowCount > 0);
  const answers = typeof row.answers === 'string' ? JSON.parse(row.answers) : row.answers || {};

  let statusDisplay = row.status;
  if (isExpired) statusDisplay = 'EXPIRED';
  if (isCancelled) statusDisplay = 'CANCELLED';
  if (isAlreadyCheckedIn) statusDisplay = 'CHECKED_IN';

  return {
    success: true,
    ticket: {
      id: row.id,
      ticketCode: row.ticket_code,
      status: statusDisplay,
      rawStatus: row.status,
      expiresAt: row.expires_at,
      isPaid: row.is_paid,
      ticketPrice: row.ticket_price,
      currency: row.currency || 'ETB',
    },
    attendee: {
      id: row.user_id,
      name: row.full_name,
      email: row.email,
      phone: row.phone,
      avatarUrl: row.avatar_url,
      organization: row.organization,
      registrationDate: row.registered_at,
      answers,
    },
    checkIn: activeCheckIn
      ? { id: activeCheckIn.id, approvedAt: activeCheckIn.approved_at, approvedBy: activeCheckIn.approved_by }
      : null,
    hasAttendedBadge,
    isExpired,
    isCancelled,
    canCheckIn: !isExpired && !isCancelled && !isAlreadyCheckedIn,
    canUndo: isAlreadyCheckedIn,
    message: isExpired
      ? 'Ticket has expired (valid until end of event day).'
      : isCancelled
      ? 'This ticket has been cancelled.'
      : isAlreadyCheckedIn
      ? `Already checked in at ${new Date(activeCheckIn?.approved_at || row.checked_in_at || now).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })} EAT.`
      : 'Valid ticket ready for check-in.',
  };
}
