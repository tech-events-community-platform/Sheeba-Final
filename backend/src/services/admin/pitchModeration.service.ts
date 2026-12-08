import pool, { query } from '../../config/db';
import { EmailService } from '../email.service';
import { CacheService } from '../cache.service';
import { AuditService } from '../audit.service';

export async function getOrganizerPitchesForModeration(filters?: {
  search?: string;
  status?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters?.page || 1);
  const limit = Math.min(100, Math.max(1, filters?.limit || 30));
  const offset = (page - 1) * limit;

  let baseSql = `
    FROM sponsorship_applications sa
    JOIN users u ON sa.organizer_id = u.id
    WHERE sa.deleted_at IS NULL
  `;

  const params: any[] = [];
  let paramIdx = 1;

  if (filters?.status === 'TAKEN_DOWN') {
    baseSql += ` AND sa.is_taken_down = TRUE`;
  } else if (filters?.status === 'ACTIVE' || filters?.status === 'OPEN') {
    baseSql += ` AND (sa.is_taken_down IS NULL OR sa.is_taken_down = FALSE) AND sa.status != 'CLOSED'`;
  } else if (filters?.status === 'CLOSED') {
    baseSql += ` AND sa.status = 'CLOSED'`;
  }

  if (filters?.search && filters.search.trim()) {
    const term = `%${filters.search.trim().toLowerCase()}%`;
    baseSql += ` AND (
      LOWER(sa.event_title) LIKE $${paramIdx} OR
      LOWER(sa.location) LIKE $${paramIdx} OR
      LOWER(sa.description) LIKE $${paramIdx} OR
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
      sa.id, sa.organizer_id, sa.event_title, sa.event_type, sa.category, sa.expected_date,
      sa.location, sa.expected_attendees, sa.target_audience, sa.funding_goal, sa.currency,
      sa.description, sa.packages, sa.contact_name, sa.contact_phone, sa.contact_email,
      sa.contact_telegram, sa.pitch_deck_url, sa.socials, sa.affiliations, sa.status,
      sa.is_taken_down, sa.takedown_reason, sa.taken_down_at, sa.taken_down_by,
      sa.created_at, sa.updated_at,
      u.full_name AS organizer_name, u.email AS organizer_email, u.phone AS organizer_phone,
      u.organization AS organizer_organization, u.avatar_url AS organizer_avatar,
      COALESCE((SELECT COUNT(*)::int FROM sponsorship_deals sd WHERE sd.application_id = sa.id AND sd.deleted_at IS NULL), 0) AS deals_count,
      COALESCE((SELECT COUNT(*)::int FROM sponsorship_deals sd WHERE sd.application_id = sa.id AND sd.status = 'APPROVED' AND sd.deleted_at IS NULL), 0) AS approved_deals_count
    ${baseSql}
    ORDER BY sa.is_taken_down DESC, sa.created_at DESC
    LIMIT $${paramIdx++} OFFSET $${paramIdx++}
  `;

  params.push(limit, offset);
  const listRes = await query(selectSql, params);

  return {
    pitches: listRes.rows,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function takedownOrganizerPitch(params: {
  pitchId: string;
  adminId: string;
  reason: string;
}) {
  const { pitchId, adminId, reason } = params;
  if (!reason || reason.trim().length < 5) {
    const err: any = new Error('A detailed reason (at least 5 characters) is required for content takedown.');
    err.statusCode = 400;
    throw err;
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const checkRes = await client.query(
      `SELECT sa.id, sa.event_title, sa.organizer_id, u.email, u.full_name 
       FROM sponsorship_applications sa 
       JOIN users u ON sa.organizer_id = u.id 
       WHERE sa.id = $1 AND sa.deleted_at IS NULL 
       FOR UPDATE OF sa`,
      [pitchId]
    );

    if (!checkRes.rowCount || checkRes.rowCount === 0) {
      const err: any = new Error('Sponsorship pitch not found or has been deleted.');
      err.statusCode = 404;
      throw err;
    }

    const pitch = checkRes.rows[0];
    const updateRes = await client.query(
      `UPDATE sponsorship_applications 
       SET is_taken_down = TRUE, 
           takedown_reason = $2, 
           taken_down_at = NOW(), 
           taken_down_by = $3, 
           updated_at = NOW() 
       WHERE id = $1 
       RETURNING *`,
      [pitchId, reason.trim(), adminId]
    );

    await client.query(
      `INSERT INTO content_moderation_logs (
        content_type, content_id, action, reason, performed_by, content_title, metadata
      ) VALUES ('sponsorship_pitch', $1, 'takedown', $2, $3, $4, $5)`,
      [
        pitchId,
        reason.trim(),
        adminId,
        pitch.event_title,
        JSON.stringify({ organizer_id: pitch.organizer_id, organizer_email: pitch.email }),
      ]
    );

    await client.query('COMMIT');
    await CacheService.delPattern('sponsorship:*');

    await AuditService.logAction({
      action: 'MODERATION_TAKEDOWN',
      category: 'MODERATION',
      entityType: 'sponsorship_pitch',
      entityId: pitchId,
      entityTitle: pitch.event_title,
      performedBy: adminId,
      details: reason.trim(),
      metadata: { organizer_id: pitch.organizer_id, organizer_email: pitch.email },
    });

    try {
      await EmailService.sendPitchTakedownNotificationEmail({
        toEmail: pitch.email,
        organizerName: pitch.full_name,
        eventTitle: pitch.event_title,
        reason: reason.trim(),
      });
    } catch (mailErr) {
      console.warn('Failed to dispatch pitch takedown email:', mailErr);
    }

    return updateRes.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function restoreOrganizerPitch(params: {
  pitchId: string;
  adminId: string;
  reason?: string;
}) {
  const { pitchId, adminId, reason } = params;

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const checkRes = await client.query(
      `SELECT sa.id, sa.event_title, sa.organizer_id 
       FROM sponsorship_applications sa 
       WHERE sa.id = $1 AND sa.deleted_at IS NULL 
       FOR UPDATE`,
      [pitchId]
    );

    if (!checkRes.rowCount || checkRes.rowCount === 0) {
      const err: any = new Error('Sponsorship pitch not found.');
      err.statusCode = 404;
      throw err;
    }

    const pitch = checkRes.rows[0];
    const updateRes = await client.query(
      `UPDATE sponsorship_applications 
       SET is_taken_down = FALSE, 
           takedown_reason = NULL, 
           taken_down_at = NULL, 
           taken_down_by = NULL, 
           updated_at = NOW() 
       WHERE id = $1 
       RETURNING *`,
      [pitchId]
    );

    await client.query(
      `INSERT INTO content_moderation_logs (
        content_type, content_id, action, reason, performed_by, content_title, metadata
      ) VALUES ('sponsorship_pitch', $1, 'restore', $2, $3, $4, $5)`,
      [
        pitchId,
        reason?.trim() || 'Pitch reinstated by Administrator',
        adminId,
        pitch.event_title,
        JSON.stringify({ restored_at: new Date().toISOString() }),
      ]
    );

    await client.query('COMMIT');
    await CacheService.delPattern('sponsorship:*');

    await AuditService.logAction({
      action: 'MODERATION_RESTORE',
      category: 'MODERATION',
      entityType: 'sponsorship_pitch',
      entityId: pitchId,
      entityTitle: pitch.event_title,
      performedBy: adminId,
      details: reason?.trim() || 'Pitch reinstated by Administrator',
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

export async function getContentModerationHistory(filters?: {
  contentType?: string;
  contentId?: string;
  limit?: number;
}) {
  const limit = Math.min(100, Math.max(1, filters?.limit || 50));

  let sql = `
    SELECT 
      l.id, l.content_type, l.content_id, l.action, l.reason, l.performed_by,
      l.content_title, l.metadata, l.created_at,
      u.full_name AS performer_name, u.email AS performer_email
    FROM content_moderation_logs l
    LEFT JOIN users u ON l.performed_by = u.id
    WHERE 1=1
  `;

  const params: any[] = [];
  let paramIdx = 1;

  if (filters?.contentType) {
    sql += ` AND l.content_type = $${paramIdx++}`;
    params.push(filters.contentType);
  }

  if (filters?.contentId) {
    sql += ` AND l.content_id = $${paramIdx++}`;
    params.push(filters.contentId);
  }

  sql += ` ORDER BY l.created_at DESC LIMIT $${paramIdx++}`;
  params.push(limit);

  const res = await query(sql, params);
  return res.rows;
}
