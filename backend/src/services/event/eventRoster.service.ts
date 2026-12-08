import { query } from '../../config/db';
import { UserRole, AttendeeRosterItem, RegistrationApprovalStatus } from '../../types';
import { CacheService } from '../cache.service';
import { RecycleBinService } from '../recycleBin.service';
import { getEventById } from './eventQueries.service';
import { invalidateEventCaches } from './eventFormatter';

export async function getEventRoster(
  eventId: string,
  userId?: string,
  userRole?: string
): Promise<AttendeeRosterItem[]> {
  const event = await getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  if (userId && event.organizerId !== userId && userRole !== 'admin') {
    const err: any = new Error('Unauthorized. You are not the organizer of this event.');
    err.statusCode = 403;
    throw err;
  }

  const cacheKey = `event:${event.id}:roster`;
  const cached = await CacheService.get<AttendeeRosterItem[]>(cacheKey);
  if (cached) return cached;

  const queryText = `
    SELECT 
      r.id AS roster_id, r.id AS registration_id, r.approval_status, r.notification_status, r.notification_error,
      u.id AS attendee_id, u.full_name AS name, u.email, u.phone, u.organization,
      r.registered_at, r.answers,
      BOOL_OR(ci.id IS NOT NULL AND ci.voided_at IS NULL) AS has_active_checkin,
      MAX(ci.approved_at) FILTER (WHERE ci.voided_at IS NULL) AS check_in_time,
      t.status AS ticket_status,
      COALESCE(json_agg(DISTINCT b.badge_code) FILTER (WHERE b.id IS NOT NULL AND b.revoked_at IS NULL), '[]'::json) AS badges
    FROM registrations r
    JOIN users u ON r.user_id = u.id
    LEFT JOIN check_ins ci ON ci.registration_id = r.id AND ci.voided_at IS NULL
    LEFT JOIN tickets t ON t.registration_id = r.id
    LEFT JOIN badge_awards b ON b.event_id = r.event_id AND b.user_id = u.id
    WHERE r.event_id = $1 AND r.status = 'registered' AND r.deleted_at IS NULL
    GROUP BY r.id, u.id, t.id
    ORDER BY r.registered_at ASC
  `;

  const result = await query(queryText, [event.id]);
  const addisDateFormatter = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: 'Africa/Addis_Ababa',
  });

  const roster = result.rows.map((row) => {
    const badgesList = Array.isArray(row.badges) ? row.badges : [];
    const isCheckedIn = Boolean(
      row.has_active_checkin ||
        row.ticket_status === 'CHECKED_IN' ||
        row.ticket_status === 'Used' ||
        badgesList.includes('attended')
    );
    const regDateObj = row.registered_at ? new Date(row.registered_at) : null;
    return {
      id: row.attendee_id,
      registrationId: row.registration_id,
      attendeeId: row.attendee_id,
      name: row.name,
      email: row.email,
      phone: row.phone || undefined,
      organization: row.organization || undefined,
      registrationDate: regDateObj && !isNaN(regDateObj.getTime()) ? addisDateFormatter.format(regDateObj) : '',
      registeredAtIso: regDateObj && !isNaN(regDateObj.getTime()) ? regDateObj.toISOString() : undefined,
      status: (isCheckedIn ? 'Checked in' : 'Registered') as 'Checked in' | 'Registered',
      approvalStatus: (row.approval_status || 'approved') as RegistrationApprovalStatus,
      checkInTime: row.check_in_time
        ? new Date(row.check_in_time).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: 'Africa/Addis_Ababa',
          }) + ' EAT'
        : undefined,
      badges: badgesList,
      answers: typeof row.answers === 'string' ? JSON.parse(row.answers) : row.answers || {},
      notificationStatus: row.notification_status || 'pending',
      notificationError: row.notification_error || null,
    };
  });

  await CacheService.set(cacheKey, roster, 20);
  return roster;
}

export async function removeAttendeeFromEvent(
  eventId: string,
  targetId: string,
  userId: string,
  userRole: UserRole
): Promise<boolean> {
  const existing = await query(
    'SELECT id, organizer_id, title FROM events WHERE id::text = $1 OR share_link_token = $1',
    [eventId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const realEventId = (existing.rows[0] as any).id;
  if (existing.rows[0].organizer_id !== userId && userRole !== 'admin') {
    const err: any = new Error('Unauthorized. You are not the organizer of this event.');
    err.statusCode = 403;
    throw err;
  }

  const regRes = await query(
    `SELECT r.id, r.user_id, u.full_name AS attendee_name 
     FROM registrations r
     JOIN users u ON r.user_id = u.id
     WHERE r.event_id = $1 AND (r.id::text = $2 OR r.user_id::text = $2 OR r.user_id IN (SELECT id FROM users WHERE email = $2))`,
    [realEventId, targetId]
  );

  if (regRes.rowCount && regRes.rowCount > 0) {
    const regId = regRes.rows[0].id;
    const targetUserId = regRes.rows[0].user_id;
    const attendeeName = regRes.rows[0].attendee_name;

    await query(`UPDATE registrations SET deleted_at = NOW(), deleted_by = $1, status = 'cancelled' WHERE id = $2`, [
      userId,
      regId,
    ]);
    await query(`UPDATE tickets SET status = 'CANCELLED' WHERE registration_id = $1`, [regId]);

    await RecycleBinService.recordAuditLog({
      entityType: 'registration',
      entityId: regId,
      action: 'soft_delete',
      performedBy: userId,
      entityTitle: `${attendeeName} - Registration for ${(existing.rows[0] as any).title || 'Event'}`,
      metadata: { eventId: realEventId, userId: targetUserId },
    });
  }

  await invalidateEventCaches(realEventId, eventId);
  return true;
}
