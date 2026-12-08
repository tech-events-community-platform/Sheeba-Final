import { query } from '../../config/db';
import { ensureQuestionnaireTables, isAttendeeSharingAllowed, parseDealStatus } from './sponsorshipHelpers';

export async function getSponsorCheckedInAttendees(
  dealId: string,
  sponsorId: string
): Promise<{ event_title: string; attendees: Array<{ attendee_id: string; attendee_name: string; checked_in_at: string }> }> {
  const dealRes = await query(
    `SELECT sd.id, sd.sponsor_id, sd.application_id, sd.status, sd.sponsor_notes, sa.event_title, sa.organizer_id
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     WHERE sd.id = $1 AND sd.sponsor_id = $2`,
    [dealId, sponsorId]
  );

  if (!dealRes.rowCount || dealRes.rowCount === 0) {
    const err: any = new Error('Event sponsorship relationship not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }

  const deal = dealRes.rows[0];
  const dealStatus = parseDealStatus(deal.status, deal.sponsor_notes);

  if (dealStatus !== 'DEAL_ACCEPTED') {
    const err: any = new Error('Access denied. A sponsorship deal must be accepted by the organizer before attendee lists are accessible.');
    err.statusCode = 403;
    throw err;
  }

  if (!isAttendeeSharingAllowed(deal)) {
    const err: any = new Error(
      'Forbidden. The organizer has not enabled attendee-information sharing for this event, or sharing has been revoked.'
    );
    err.statusCode = 403;
    throw err;
  }

  let eventId: string | null = null;
  const eventMatchRes = await query(
    `SELECT id FROM events 
     WHERE organizer_id = $1 AND (title ILIKE $2 OR title ILIKE $3) AND deleted_at IS NULL
     ORDER BY created_at DESC LIMIT 1`,
    [deal.organizer_id, deal.event_title, `%${deal.event_title.trim()}%`]
  );

  if (eventMatchRes.rowCount && eventMatchRes.rowCount > 0) {
    eventId = eventMatchRes.rows[0].id;
  }

  if (!eventId) {
    return {
      event_title: deal.event_title,
      attendees: [],
    };
  }

  const attendeesRes = await query(
    `SELECT 
      u.id AS attendee_id,
      u.full_name AS attendee_name,
      ci.approved_at AS checked_in_at
     FROM check_ins ci
     JOIN registrations r ON ci.registration_id = r.id
     JOIN users u ON ci.user_id = u.id
     WHERE ci.event_id = $1 AND ci.voided_at IS NULL AND r.deleted_at IS NULL
     ORDER BY ci.approved_at DESC`,
    [eventId]
  );

  let recordedAttendeeMap: Record<string, any> = {};
  try {
    await ensureQuestionnaireTables();
    const respRes = await query(
      `SELECT attendee_id, status, created_at, updated_at
       FROM sponsor_attendee_responses
       WHERE deal_id = $1 AND sponsor_id = $2`,
      [dealId, sponsorId]
    );
    for (const r of respRes.rows) {
      recordedAttendeeMap[r.attendee_id] = r;
    }
  } catch (err) {
    // Safe fallback
  }

  return {
    event_title: deal.event_title,
    attendees: attendeesRes.rows.map((row: any) => {
      const recorded = recordedAttendeeMap[row.attendee_id];
      return {
        attendee_id: row.attendee_id,
        attendee_name: row.attendee_name,
        checked_in_at: row.checked_in_at,
        record_status: recorded ? ('RECORDED' as const) : ('NOT_RECORDED' as const),
        is_recorded: Boolean(recorded),
        recorded_at: recorded?.updated_at || recorded?.created_at || null,
      };
    }),
  };
}
