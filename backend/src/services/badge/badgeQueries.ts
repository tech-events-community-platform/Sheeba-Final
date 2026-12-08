import { query } from '../../config/db';
import { BadgeCode } from '../../types';

const BADGE_SELECT_SQL = `
  SELECT 
    b.id, b.badge_code, b.badge_label, b.event_id, b.user_id, b.awarded_by, b.awarded_at, b.revoked_at, b.revocation_reason, b.organizer_note,
    e.title AS event_title, e.event_type, e.event_date, e.location AS event_location, e.description AS event_description, e.start_time, e.end_time,
    u.full_name AS attendee_name, u.email AS attendee_email,
    org.full_name AS issuer_name,
    COALESCE(org.organization, org.full_name, 'Organizer') AS organizer_name,
    org.organization AS organizer_organization
  FROM badge_awards b
  JOIN events e ON b.event_id = e.id
  JOIN users u ON b.user_id = u.id
  JOIN users org ON e.organizer_id = org.id
`;

export function formatBadge(row: any): any {
  const badgeLabels: Record<string, string> = {
    attended: 'Attended',
    participant: 'Participant',
    winner: 'Winner',
    speaker: 'Speaker',
  };

  const organizerName = row.organizer_organization || row.organizer_name || row.issuer_name || 'Organizer';
  const givenBy = row.given_by || `Given by ${organizerName}`;

  return {
    id: row.id,
    badgeCode: row.badge_code as BadgeCode,
    badgeLabel: row.badge_label || badgeLabels[row.badge_code] || 'Verified Badge',
    eventId: row.event_id,
    eventTitle: row.event_title || 'Tech Event',
    eventType: row.event_type || 'workshop',
    eventDate: row.event_date
      ? new Date(row.event_date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
      : '2026',
    eventLocation: row.event_location || 'Addis Ababa',
    eventDescription: row.event_description || row.description || null,
    eventTime: row.event_time || (row.start_time ? `${row.start_time}${row.end_time ? ` - ${row.end_time}` : ''}` : null),
    organizerNote: row.organizer_note || null,
    attendeeId: row.user_id,
    attendeeName: row.attendee_name || row.user_name || 'Attendee',
    attendeeEmail: row.attendee_email || row.user_email || '',
    issuerName: organizerName,
    organizerName,
    givenBy,
    awardedBy: row.awarded_by,
    awardedAt: row.awarded_at ? new Date(row.awarded_at).toISOString() : new Date().toISOString(),
    revokedAt: row.revoked_at ? new Date(row.revoked_at).toISOString() : null,
    revocationReason: row.revocation_reason || null,
  };
}

export async function getAllBadgeAwards(): Promise<any[]> {
  const result = await query(`${BADGE_SELECT_SQL} ORDER BY b.awarded_at DESC`);
  return result.rows.map(formatBadge);
}

export async function getBadgeAwardsPaginated(params: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}): Promise<{
  badges: any[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}> {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.max(1, Math.min(100, Number(params.limit) || 15));
  const offset = (page - 1) * limit;

  const conditions: string[] = [];
  const values: any[] = [];
  let pIdx = 1;

  if (params.status === 'active') conditions.push(`b.revoked_at IS NULL`);
  else if (params.status === 'revoked') conditions.push(`b.revoked_at IS NOT NULL`);

  if (params.search && params.search.trim()) {
    const term = `%${params.search.trim().toLowerCase()}%`;
    values.push(term);
    conditions.push(
      `(LOWER(u.full_name) LIKE $${pIdx} OR LOWER(u.email) LIKE $${pIdx} OR LOWER(e.title) LIKE $${pIdx} OR LOWER(b.badge_label) LIKE $${pIdx} OR LOWER(COALESCE(org.organization, org.full_name, '')) LIKE $${pIdx})`
    );
    pIdx++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countSql = `
    SELECT COUNT(*)::INTEGER AS total
    FROM badge_awards b
    JOIN events e ON b.event_id = e.id
    JOIN users u ON b.user_id = u.id
    JOIN users org ON e.organizer_id = org.id
    ${whereClause}
  `;
  const countRes = await query(countSql, values);
  const total = countRes.rows[0]?.total || 0;
  const totalPages = Math.ceil(total / limit) || 1;

  const dataRes = await query(
    `${BADGE_SELECT_SQL} ${whereClause} ORDER BY b.awarded_at DESC LIMIT $${pIdx} OFFSET $${pIdx + 1}`,
    [...values, limit, offset]
  );

  return {
    badges: dataRes.rows.map(formatBadge),
    pagination: { page, limit, total, totalPages },
  };
}

export async function getAttendeeBadges(userId: string): Promise<any[]> {
  const result = await query(
    `${BADGE_SELECT_SQL} WHERE b.user_id = $1 AND b.revoked_at IS NULL ORDER BY b.awarded_at DESC`,
    [userId]
  );
  return result.rows.map(formatBadge);
}

export async function getBadgeById(badgeId: string): Promise<any> {
  const result = await query(`${BADGE_SELECT_SQL} WHERE b.id = $1`, [badgeId]);
  if (!result.rowCount || result.rowCount === 0) {
    const err: any = new Error('Badge not found.');
    err.statusCode = 404;
    throw err;
  }
  return formatBadge(result.rows[0]);
}

export async function getAttendedBadgeHolders(eventId: string): Promise<any[]> {
  const result = await query(
    `SELECT 
      ci.id AS checkin_id, ci.approved_at AS check_in_time,
      r.id AS registration_id, r.registered_at, r.answers,
      u.id AS attendee_id, u.full_name AS name, u.email,
      COALESCE(json_agg(b.badge_code) FILTER (WHERE b.id IS NOT NULL AND b.revoked_at IS NULL), '[]'::json) AS badges
     FROM registrations r
     JOIN users u ON r.user_id = u.id
     LEFT JOIN check_ins ci ON ci.registration_id = r.id AND ci.voided_at IS NULL
     LEFT JOIN tickets t ON t.registration_id = r.id
     LEFT JOIN badge_awards b ON b.event_id = r.event_id AND b.user_id = u.id
     WHERE r.event_id = $1 
       AND r.status = 'registered'
       AND (
         (ci.id IS NOT NULL AND ci.voided_at IS NULL)
         OR t.status IN ('CHECKED_IN', 'Used')
         OR EXISTS (
           SELECT 1 FROM badge_awards ba 
           WHERE ba.event_id = r.event_id 
             AND ba.user_id = u.id 
             AND ba.badge_code = 'attended' 
             AND ba.revoked_at IS NULL
         )
       )
     GROUP BY ci.id, r.id, u.id
     ORDER BY COALESCE(ci.approved_at, r.registered_at) ASC`,
    [eventId]
  );

  return result.rows.map((row) => ({
    id: row.attendee_id,
    registrationId: row.registration_id,
    attendeeId: row.attendee_id,
    name: row.name,
    email: row.email,
    registrationDate: new Date(row.registered_at).toISOString().split('T')[0],
    status: 'Checked in' as const,
    checkInTime: row.check_in_time
      ? new Date(row.check_in_time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) + ' EAT'
      : undefined,
    badges: row.badges || ['attended'],
    answers: typeof row.answers === 'string' ? JSON.parse(row.answers) : row.answers || {},
  }));
}
