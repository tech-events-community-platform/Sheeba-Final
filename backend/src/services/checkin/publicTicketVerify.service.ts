import { query } from '../../config/db';
import { verifyTicketToken, computeEventDayExpiration } from '../../utils/qr.util';
import { UserRole } from '../../types';
import { extractCleanTokenOrCode } from './checkinHelpers';

const VERIFY_TICKET_SELECT = `
  SELECT t.*, u.id as user_id, u.full_name, u.email, u.phone, u.avatar_url, u.organization,
         e.id as event_id, e.title as event_title, e.description as event_description,
         e.event_date, e.event_type, e.location as event_location, e.venue_name,
         e.organizer_id, e.custom_questions, e.start_time, e.end_time, e.deleted_at as event_deleted_at,
         org.full_name as organizer_name, org.organization as organizer_org, org.email as organizer_email,
         r.id as registration_id, r.registered_at, r.answers, r.status as reg_status, r.deleted_at as reg_deleted_at
  FROM tickets t
  JOIN users u ON t.user_id = u.id
  JOIN events e ON t.event_id = e.id
  JOIN users org ON e.organizer_id = org.id
  JOIN registrations r ON t.registration_id = r.id
`;

export async function getTicketVerification(params: {
  tokenOrCode: string;
  userId?: string;
  userRole?: UserRole;
}) {
  const { tokenOrCode, userId, userRole } = params;
  const cleanInput = extractCleanTokenOrCode(tokenOrCode);

  if (!cleanInput) {
    const err: any = new Error('No ticket token or code provided.');
    err.statusCode = 400;
    throw err;
  }

  let targetTicketId: string | null = null;
  if (cleanInput.startsWith('eyJ')) {
    try {
      const payload = verifyTicketToken(cleanInput);
      targetTicketId = payload.ticketId;
    } catch {}
  }

  let ticketRes;
  if (targetTicketId) {
    ticketRes = await query(`${VERIFY_TICKET_SELECT} WHERE t.id = $1`, [targetTicketId]);
  }

  if (!ticketRes || ticketRes.rowCount === 0) {
    ticketRes = await query(
      `${VERIFY_TICKET_SELECT} WHERE UPPER(t.ticket_code) = UPPER($1) OR t.qr_token = $1 OR UPPER(u.full_name) = UPPER($1) OR u.email ILIKE $1`,
      [cleanInput]
    );
  }

  if (!ticketRes || ticketRes.rowCount === 0) {
    const err: any = new Error('No ticket found matching this QR code or ticket code.');
    err.statusCode = 404;
    err.code = 'TICKET_NOT_FOUND';
    throw err;
  }

  const row = ticketRes.rows[0];
  if (row.event_deleted_at) {
    const err: any = new Error(`Cannot check in: The event "${row.event_title}" is currently in the Recycle Bin.`);
    err.statusCode = 400;
    err.code = 'EVENT_DELETED';
    throw err;
  }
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
    `SELECT ci.id, ci.approved_at, ci.approved_by, u.full_name as approved_by_name
     FROM check_ins ci
     LEFT JOIN users u ON ci.approved_by = u.id
     WHERE ci.registration_id = $1 AND ci.voided_at IS NULL`,
    [row.registration_id]
  );
  const activeCheckIn = ciRes.rowCount && ciRes.rowCount > 0 ? ciRes.rows[0] : null;
  const isAlreadyCheckedIn = Boolean(activeCheckIn || row.status === 'CHECKED_IN');

  const badgeRes = await query(
    `SELECT id, badge_label, awarded_at
     FROM badge_awards
     WHERE event_id = $1 AND user_id = $2 AND badge_code = 'attended' AND revoked_at IS NULL`,
    [row.event_id, row.user_id]
  );
  const hasAttendedBadge = Boolean(badgeRes.rowCount && badgeRes.rowCount > 0);
  const isOrganizer = Boolean(userId && (userId === row.organizer_id || userRole?.toLowerCase() === 'admin'));

  const answers = typeof row.answers === 'string' ? JSON.parse(row.answers) : row.answers || {};
  const questions = row.custom_questions
    ? typeof row.custom_questions === 'string'
      ? JSON.parse(row.custom_questions)
      : row.custom_questions
    : [];

  return {
    ticket: {
      id: row.id,
      ticketCode: row.ticket_code,
      status: isExpired ? 'EXPIRED' : isCancelled ? 'CANCELLED' : isAlreadyCheckedIn ? 'CHECKED_IN' : row.status,
      rawStatus: row.status,
      expiresAt: row.expires_at,
      isPaid: Boolean(row.is_paid),
      ticketPrice: parseFloat(row.ticket_price || '0'),
      currency: row.currency || 'ETB',
    },
    event: {
      id: row.event_id,
      title: row.event_title,
      description: row.event_description,
      date: row.event_date ? new Date(row.event_date).toISOString().split('T')[0] : '',
      time: row.start_time && row.end_time ? `${row.start_time} - ${row.end_time}` : row.start_time || 'Full Day',
      location: row.event_location,
      venueName: row.venue_name,
      organizerId: row.organizer_id,
      organizerName: row.organizer_org || row.organizer_name || 'Event Organizer',
    },
    attendee: {
      id: row.user_id,
      name: row.full_name,
      email: row.email,
      phone: isOrganizer ? row.phone : undefined,
      organization: row.organization,
      avatarUrl: row.avatar_url,
      registrationDate: row.registered_at,
      answers,
      customQuestions: questions,
    },
    checkIn: activeCheckIn
      ? {
          id: activeCheckIn.id,
          approvedAt: activeCheckIn.approved_at,
          approvedByName: activeCheckIn.approved_by_name || 'Organizer',
        }
      : null,
    hasAttendedBadge,
    isOrganizer,
    canCheckIn: isOrganizer && !isExpired && !isCancelled && !isAlreadyCheckedIn,
    isAlreadyCheckedIn,
    isExpired,
    isCancelled,
  };
}
