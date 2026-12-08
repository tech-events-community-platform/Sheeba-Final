import { getClient, query } from '../../config/db';
import { CacheService } from '../cache.service';
import { SubscriptionService } from '../subscription.service';
import { UserRole } from '../../types';
import { recordAuditLog } from './recycleBinTypes';

export async function hardDeleteUserRow(targetUserId: string): Promise<void> {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    await client.query('UPDATE tickets SET checked_in_by = NULL WHERE checked_in_by = $1', [targetUserId]);
    await client.query('UPDATE badge_awards SET revoked_by = NULL WHERE revoked_by = $1', [targetUserId]);
    await client.query('UPDATE event_reports SET updated_by = NULL WHERE updated_by = $1', [targetUserId]);
    await client.query('DELETE FROM users WHERE id = $1', [targetUserId]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function permanentlyDeleteEvent(userId: string, role: UserRole, entityId: string) {
  const existing = await query('SELECT * FROM events WHERE id = $1 AND deleted_at IS NOT NULL', [entityId]);
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Item not found in Recycle Bin.');
    err.statusCode = 404;
    throw err;
  }
  const event = existing.rows[0];

  if (event.organizer_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized to permanently delete this event.');
    err.statusCode = 403;
    throw err;
  }

  const payCheck = await query(
    `SELECT COUNT(*)::int AS settled_count FROM payments WHERE event_id = $1 AND status IN ('SETTLED', 'REFUNDED')`,
    [entityId]
  );
  const settledCount = Number(payCheck.rows[0]?.settled_count || 0);
  if (settledCount > 0) {
    const err: any = new Error(
      `Cannot permanently delete event: Contains ${settledCount} settled financial transaction(s) (or refunded). Financial records must be retained for legal compliance.`
    );
    err.statusCode = 400;
    throw err;
  }

  await query('DELETE FROM events WHERE id = $1', [entityId]);
  await SubscriptionService.syncEventsUsed(event.organizer_id);

  await CacheService.delPattern('events:list*');
  await CacheService.delPattern(`event:${entityId}*`);
  await CacheService.delPattern('*http:*/api/events*');

  await recordAuditLog({
    entityType: 'event',
    entityId,
    action: 'permanent_delete',
    performedBy: userId,
    entityTitle: event.title,
  });

  return {
    success: true,
    message: `Event "${event.title}" has been permanently deleted.`,
  };
}

export async function permanentlyDeleteRegistration(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    `SELECT r.*, e.organizer_id, e.title AS event_title 
     FROM registrations r 
     JOIN events e ON r.event_id = e.id 
     WHERE r.id = $1 AND r.deleted_at IS NOT NULL`,
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Registration not found in Recycle Bin.');
    err.statusCode = 404;
    throw err;
  }
  const reg = existing.rows[0];

  if (reg.user_id !== userId && reg.organizer_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized to permanently delete this registration.');
    err.statusCode = 403;
    throw err;
  }

  const payCheck = await query(
    `SELECT COUNT(*)::int AS settled_count FROM payments WHERE event_id = $1 AND user_id = $2 AND status IN ('SETTLED', 'REFUNDED')`,
    [reg.event_id, reg.user_id]
  );
  if (Number(payCheck.rows[0]?.settled_count || 0) > 0) {
    const err: any = new Error(
      'Cannot permanently delete registration: Settled or refunded payment record exists and must be retained.'
    );
    err.statusCode = 400;
    throw err;
  }

  await query('DELETE FROM tickets WHERE registration_id = $1', [entityId]);
  await query('DELETE FROM registrations WHERE id = $1', [entityId]);

  await CacheService.delPattern(`event:${reg.event_id}*`);
  await CacheService.del(`event:${reg.event_id}:roster`);
  await CacheService.delPattern(`*http:*user:${reg.user_id}*`);

  await recordAuditLog({
    entityType: 'registration',
    entityId,
    action: 'permanent_delete',
    performedBy: userId,
    entityTitle: `Registration for ${reg.event_title}`,
  });

  return {
    success: true,
    message: `Registration record permanently deleted.`,
  };
}

export async function permanentlyDeleteUser(userId: string, role: UserRole, entityId: string) {
  if (role !== 'admin') {
    const err: any = new Error('Unauthorized. Only administrators can permanently delete accounts.');
    err.statusCode = 403;
    throw err;
  }

  const existing = await query('SELECT * FROM users WHERE id = $1 AND deleted_at IS NOT NULL', [entityId]);
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('User account not found in Recycle Bin.');
    err.statusCode = 404;
    throw err;
  }
  const userToDelete = existing.rows[0];

  const payCheck = await query(
    `SELECT COUNT(*)::int AS count FROM payments WHERE user_id = $1 AND status IN ('SETTLED', 'REFUNDED')`,
    [entityId]
  );
  if (Number(payCheck.rows[0]?.count || 0) > 0) {
    const err: any = new Error(
      'Cannot permanently remove user: User is tied to settled or refunded financial transactions. Account record must be preserved for tax/financial audits.'
    );
    err.statusCode = 400;
    throw err;
  }

  await hardDeleteUserRow(entityId);

  await CacheService.delPattern('*http:*/api/admin*');

  await recordAuditLog({
    entityType: 'user',
    entityId,
    action: 'permanent_delete',
    performedBy: userId,
    entityTitle: userToDelete.full_name,
  });

  return {
    success: true,
    message: `User account "${userToDelete.full_name}" permanently removed.`,
  };
}
