import pool, { query } from '../../config/db';
import { EmailService } from '../email.service';
import { CacheService } from '../cache.service';
import { AuditService } from '../audit.service';

export async function getPublicizedEventsForModeration(filters?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters?.page || 1);
  const limit = Math.min(100, Math.max(1, filters?.limit || 30));
  const offset = (page - 1) * limit;

  let baseSql = `
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    WHERE e.deleted_at IS NULL
  `;

  const params: any[] = [];
  let paramIdx = 1;

  if (filters?.status === 'PUBLICIZED') {
    baseSql += ` AND e.is_publicized = TRUE`;
  } else if (filters?.status === 'MODERATED') {
    baseSql += ` AND e.is_publicity_moderated = TRUE`;
  } else if (filters?.status === 'DIRECT_LINK_ONLY') {
    baseSql += ` AND e.is_publicized = FALSE AND e.is_publicity_moderated = FALSE`;
  }

  if (filters?.search && filters.search.trim()) {
    const term = `%${filters.search.trim().toLowerCase()}%`;
    baseSql += ` AND (
      LOWER(e.title) LIKE $${paramIdx} OR
      LOWER(e.location) LIKE $${paramIdx} OR
      LOWER(e.description) LIKE $${paramIdx} OR
      LOWER(u.full_name) LIKE $${paramIdx} OR
      LOWER(u.email) LIKE $${paramIdx} OR
      LOWER(u.organization) LIKE $${paramIdx}
    )`;
    params.push(term);
    paramIdx++;
  }

  const countRes = await query(`SELECT COUNT(*)::INT AS total ${baseSql}`, params);
  const total = countRes.rows[0]?.total || 0;

  const selectSql = `
    SELECT 
      e.id, e.title, e.description, e.event_type, e.category, e.event_date, e.time_str,
      e.location, e.venue_name, e.capacity, e.status, e.is_paid, e.ticket_price, e.currency,
      e.share_link_token, e.banner_url, e.poster_image_url, e.is_publicized, e.is_publicity_moderated,
      e.publicity_takedown_reason, e.publicity_moderated_at, e.created_at,
      u.id AS organizer_id, u.full_name AS organizer_name, u.email AS organizer_email,
      u.phone AS organizer_phone, u.organization AS organizer_organization, u.avatar_url AS organizer_avatar,
      COALESCE((SELECT COUNT(*)::INT FROM registrations r WHERE r.event_id = e.id AND r.deleted_at IS NULL), 0) AS registered_count,
      COALESCE((SELECT COUNT(*)::INT FROM check_ins ci WHERE ci.event_id = e.id AND ci.voided_at IS NULL), 0) AS checked_in_count
    ${baseSql}
    ORDER BY e.is_publicity_moderated DESC, e.is_publicized DESC, e.created_at DESC
    LIMIT $${paramIdx++} OFFSET $${paramIdx++}
  `;

  params.push(limit, offset);
  const listRes = await query(selectSql, params);

  return {
    events: listRes.rows,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function takedownEventPublicity(params: {
  eventId: string;
  adminId: string;
  reason: string;
}) {
  const { eventId, adminId, reason } = params;
  if (!reason || reason.trim().length < 5) {
    const err: any = new Error('A detailed reason (at least 5 characters) is required for content takedown.');
    err.statusCode = 400;
    throw err;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const checkRes = await client.query(
      `SELECT e.id, e.title, e.organizer_id, u.email, u.full_name 
       FROM events e 
       JOIN users u ON e.organizer_id = u.id 
       WHERE e.id = $1 AND e.deleted_at IS NULL 
       FOR UPDATE OF e`,
      [eventId]
    );

    if (!checkRes.rowCount || checkRes.rowCount === 0) {
      const err: any = new Error('Event not found or has been deleted.');
      err.statusCode = 404;
      throw err;
    }

    const event = checkRes.rows[0];
    const updateRes = await client.query(
      `UPDATE events 
       SET is_publicized = FALSE, 
           is_publicity_moderated = TRUE, 
           publicity_takedown_reason = $2, 
           publicity_moderated_at = NOW(), 
           publicity_moderated_by = $3, 
           updated_at = NOW() 
       WHERE id = $1 
       RETURNING *`,
      [eventId, reason.trim(), adminId]
    );

    await client.query(
      `INSERT INTO content_moderation_logs (
        content_type, content_id, action, reason, performed_by, content_title, metadata
      ) VALUES ('publicized_event', $1, 'takedown', $2, $3, $4, $5)`,
      [
        eventId,
        reason.trim(),
        adminId,
        event.title,
        JSON.stringify({ organizer_id: event.organizer_id, organizer_email: event.email }),
      ]
    );

    await client.query('COMMIT');
    await CacheService.delPattern('events:*');

    await AuditService.logAction({
      action: 'MODERATION_TAKEDOWN',
      category: 'MODERATION',
      entityType: 'publicized_event',
      entityId: eventId,
      entityTitle: event.title,
      performedBy: adminId,
      details: reason.trim(),
      metadata: { organizer_id: event.organizer_id, organizer_email: event.email },
    });

    try {
      await EmailService.sendEventPublicityTakedownNotificationEmail({
        toEmail: event.email,
        organizerName: event.full_name,
        eventTitle: event.title,
        reason: reason.trim(),
      });
    } catch (mailErr) {
      console.warn('Failed to dispatch publicity takedown email:', mailErr);
    }

    return updateRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function restoreEventPublicity(params: {
  eventId: string;
  adminId: string;
  reason?: string;
}) {
  const { eventId, adminId, reason } = params;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const checkRes = await client.query(
      `SELECT e.id, e.title, e.organizer_id 
       FROM events e 
       WHERE e.id = $1 AND e.deleted_at IS NULL 
       FOR UPDATE`,
      [eventId]
    );

    if (!checkRes.rowCount || checkRes.rowCount === 0) {
      const err: any = new Error('Event not found.');
      err.statusCode = 404;
      throw err;
    }

    const event = checkRes.rows[0];
    const updateRes = await client.query(
      `UPDATE events 
       SET is_publicized = TRUE, 
           is_publicity_moderated = FALSE, 
           publicity_takedown_reason = NULL, 
           publicity_moderated_at = NULL, 
           publicity_moderated_by = NULL, 
           updated_at = NOW() 
       WHERE id = $1 
       RETURNING *`,
      [eventId]
    );

    await client.query(
      `INSERT INTO content_moderation_logs (
        content_type, content_id, action, reason, performed_by, content_title, metadata
      ) VALUES ('publicized_event', $1, 'restore', $2, $3, $4, $5)`,
      [
        eventId,
        reason?.trim() || 'Restored to Public Discovery by Administrator',
        adminId,
        event.title,
        JSON.stringify({ restored_at: new Date().toISOString() }),
      ]
    );

    await client.query('COMMIT');
    await CacheService.delPattern('events:*');

    await AuditService.logAction({
      action: 'MODERATION_RESTORE',
      category: 'MODERATION',
      entityType: 'publicized_event',
      entityId: eventId,
      entityTitle: event.title,
      performedBy: adminId,
      details: reason?.trim() || 'Restored to Public Discovery by Administrator',
      metadata: { restored_at: new Date().toISOString() },
    });

    return updateRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
