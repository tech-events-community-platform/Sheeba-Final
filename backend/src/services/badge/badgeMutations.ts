import { query } from '../../config/db';
import { BadgeCode, UserRole } from '../../types';
import { AuditService } from '../audit.service';
import { getBadgeById } from './badgeQueries';

export async function awardBadge(params: {
  eventId: string;
  attendeeId: string;
  badgeCode: BadgeCode;
  awardedByOrganizerId: string;
  userRole?: UserRole;
  notes?: string;
}): Promise<any> {
  const { eventId, attendeeId, badgeCode, awardedByOrganizerId, userRole, notes } = params;

  const eventRes = await query('SELECT organizer_id FROM events WHERE id = $1', [eventId]);
  if (!eventRes.rowCount || eventRes.rowCount === 0) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  if (eventRes.rows[0].organizer_id !== awardedByOrganizerId && userRole && userRole !== 'admin') {
    const err: any = new Error('Unauthorized. You cannot award badges for an event you do not organize.');
    err.statusCode = 403;
    throw err;
  }

  const validHigherTierBadges = ['participant', 'winner', 'speaker'];
  if (!validHigherTierBadges.includes(badgeCode.toLowerCase())) {
    const err: any = new Error(
      `Invalid badge type: "${badgeCode}". Manual awards can only be Participant, Winner, or Speaker.`
    );
    err.statusCode = 400;
    throw err;
  }

  const normBadgeCode = badgeCode.toLowerCase() as BadgeCode;

  const attendedCheck = await query(
    `SELECT id FROM badge_awards 
     WHERE event_id = $1 AND user_id = $2 AND badge_code = 'attended' AND revoked_at IS NULL`,
    [eventId, attendeeId]
  );

  if (!attendedCheck.rowCount || attendedCheck.rowCount === 0) {
    const checkinCheck = await query(
      `SELECT id FROM check_ins WHERE event_id = $1 AND user_id = $2 AND voided_at IS NULL`,
      [eventId, attendeeId]
    );
    if (!checkinCheck.rowCount || checkinCheck.rowCount === 0) {
      const err: any = new Error(
        'Cannot award badge. Attendee must hold verified "Attended" status for this event first.'
      );
      err.statusCode = 400;
      throw err;
    }
  }

  const badgeLabels: Record<BadgeCode, string> = {
    attended: 'Attended',
    participant: 'Participant',
    winner: 'Winner',
    speaker: 'Speaker',
  };

  const badgeLabel = badgeLabels[normBadgeCode] || 'Participant';

  const insertRes = await query(
    `INSERT INTO badge_awards (badge_code, badge_label, event_id, user_id, awarded_by, awarded_at, organizer_note)
     VALUES ($1, $2, $3, $4, $5, NOW(), $6)
     ON CONFLICT (event_id, user_id, badge_code)
     DO UPDATE SET revoked_at = NULL, awarded_at = NOW(), revocation_reason = NULL, organizer_note = COALESCE($6, badge_awards.organizer_note)
     RETURNING *`,
    [normBadgeCode, badgeLabel, eventId, attendeeId, awardedByOrganizerId, notes?.trim() || null]
  );

  const raw = insertRes.rows[0];
  await AuditService.logAction({
    action: 'BADGE_AWARDED',
    category: 'BADGES',
    entityType: 'badge_award',
    entityId: raw.id,
    entityTitle: `${badgeLabel} Badge`,
    performedBy: awardedByOrganizerId,
    details: `${badgeLabel} badge awarded to attendee`,
    metadata: { eventId, attendeeId, badgeCode: normBadgeCode },
  });
  return getBadgeById(raw.id);
}

export async function bulkAwardBadges(params: {
  eventId: string;
  attendeeUserIds: string[];
  badgeCode: BadgeCode;
  awardedByOrganizerId: string;
  userRole?: UserRole;
  notes?: string;
}): Promise<{ awardedCount: number }> {
  const { eventId, attendeeUserIds, badgeCode, awardedByOrganizerId, userRole, notes } = params;

  const eventRes = await query('SELECT organizer_id FROM events WHERE id = $1', [eventId]);
  if (!eventRes.rowCount || eventRes.rowCount === 0) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  if (eventRes.rows[0].organizer_id !== awardedByOrganizerId && userRole && userRole !== 'admin') {
    const err: any = new Error('Unauthorized. You cannot award badges for an event you do not organize.');
    err.statusCode = 403;
    throw err;
  }

  let count = 0;
  for (const userId of attendeeUserIds) {
    try {
      await awardBadge({
        eventId,
        attendeeId: userId,
        badgeCode,
        awardedByOrganizerId,
        userRole,
        notes,
      });
      count++;
    } catch (err) {
      console.warn(`Skipping award for user ${userId}:`, (err as any).message);
    }
  }

  return { awardedCount: count };
}

export async function adminRevokeBadge(
  badgeAwardId: string,
  revokedByUserId?: string,
  reason?: string
): Promise<boolean> {
  const res = await query(
    `UPDATE badge_awards
     SET revoked_at = NOW(),
         revoked_by = $1,
         revocation_reason = $2,
         updated_at = NOW()
     WHERE id = $3
     RETURNING id, badge_label, event_id, user_id`,
    [revokedByUserId || null, reason || 'Admin revocation action', badgeAwardId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Badge award record not found.');
    err.statusCode = 404;
    throw err;
  }

  const row = res.rows[0];
  await AuditService.logAction({
    action: 'BADGE_REVOKED',
    category: 'BADGES',
    entityType: 'badge_award',
    entityId: badgeAwardId,
    entityTitle: `${row.badge_label || 'Badge'} Award`,
    performedBy: revokedByUserId,
    details: reason || 'Badge credential revoked by administration',
    metadata: { badgeAwardId, eventId: row.event_id, recipientUserId: row.user_id },
  });

  return true;
}

export async function adminReinstateBadge(badgeAwardId: string, reinstatedByUserId?: string): Promise<boolean> {
  const res = await query(
    `UPDATE badge_awards
     SET revoked_at = NULL,
         revoked_by = NULL,
         revocation_reason = NULL,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, badge_label, event_id, user_id`,
    [badgeAwardId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Badge award record not found.');
    err.statusCode = 404;
    throw err;
  }

  const row = res.rows[0];
  await AuditService.logAction({
    action: 'BADGE_REINSTATED',
    category: 'BADGES',
    entityType: 'badge_award',
    entityId: badgeAwardId,
    entityTitle: `${row.badge_label || 'Badge'} Award`,
    performedBy: reinstatedByUserId,
    details: 'Previously revoked badge credential reinstated to active status by administration',
    metadata: { badgeAwardId, eventId: row.event_id, recipientUserId: row.user_id },
  });

  return true;
}
