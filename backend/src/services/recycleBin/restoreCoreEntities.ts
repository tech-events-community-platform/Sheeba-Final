import { query } from '../../config/db';
import { CacheService } from '../cache.service';
import { SubscriptionService } from '../subscription.service';
import { UserRole } from '../../types';
import { recordAuditLog } from './recycleBinTypes';

export async function restoreEvent(userId: string, role: UserRole, entityId: string) {
  const existing = await query('SELECT * FROM events WHERE id = $1 AND deleted_at IS NOT NULL', [entityId]);
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Deleted event not found or already restored.');
    err.statusCode = 404;
    throw err;
  }
  const event = existing.rows[0];

  if (event.organizer_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized. You can only restore events that you own.');
    err.statusCode = 403;
    throw err;
  }

  const expDate = new Date(event.event_date);
  const isPassed = new Date().getTime() > expDate.getTime();
  let restoredStatus = event.status || 'open';
  if (isPassed && (restoredStatus === 'open' || restoredStatus === 'published')) {
    restoredStatus = 'completed';
  }

  const res = await query(
    `UPDATE events 
     SET deleted_at = NULL, deleted_by = NULL, delete_reason = NULL, status = $1, updated_at = NOW() 
     WHERE id = $2 
     RETURNING *`,
    [restoredStatus, entityId]
  );

  await SubscriptionService.syncEventsUsed(event.organizer_id);

  await CacheService.delPattern('events:list*');
  await CacheService.delPattern(`event:${entityId}*`);
  if (event.share_link_token) {
    await CacheService.delPattern(`event:${event.share_link_token}*`);
  }
  await CacheService.delPattern('*http:*/api/events*');
  await CacheService.delPattern('matching:recommendations:*');

  await recordAuditLog({
    entityType: 'event',
    entityId,
    action: 'restore',
    performedBy: userId,
    entityTitle: event.title,
    metadata: { restoredStatus, originalStatus: event.status },
  });

  return {
    success: true,
    message: `Event "${event.title}" has been restored successfully with all registrations and settings preserved.`,
    restoredItem: res.rows[0],
  };
}

export async function restoreRegistration(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    `SELECT r.*, e.organizer_id, e.title AS event_title, e.deleted_at AS event_deleted_at, e.capacity,
            (SELECT COUNT(*)::int FROM registrations active_r WHERE active_r.event_id = r.event_id AND active_r.status = 'registered' AND active_r.deleted_at IS NULL) AS active_registered_count
     FROM registrations r
     JOIN events e ON r.event_id = e.id
     WHERE r.id = $1 AND r.deleted_at IS NOT NULL`,
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Deleted registration not found or already active.');
    err.statusCode = 404;
    throw err;
  }
  const reg = existing.rows[0];

  if (reg.user_id !== userId && reg.organizer_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized to restore this registration.');
    err.statusCode = 403;
    throw err;
  }

  if (reg.event_deleted_at) {
    const err: any = new Error(
      `Cannot restore registration: The event "${reg.event_title}" is currently in the Recycle Bin. Please restore the event first.`
    );
    err.statusCode = 400;
    throw err;
  }

  const duplicateActive = await query(
    `SELECT id FROM registrations WHERE event_id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [reg.event_id, reg.user_id]
  );
  if (duplicateActive.rowCount && duplicateActive.rowCount > 0) {
    const err: any = new Error(
      'Cannot restore registration: An active registration already exists for this attendee on this event.'
    );
    err.statusCode = 400;
    throw err;
  }

  const capacityCheck = await query(
    `SELECT capacity, 
            (SELECT COUNT(*)::int FROM registrations WHERE event_id = $1 AND status = 'registered' AND deleted_at IS NULL) AS active_count
     FROM events WHERE id = $1`,
    [reg.event_id]
  );
  if (capacityCheck.rowCount && capacityCheck.rows[0].capacity) {
    const cap = Number(capacityCheck.rows[0].capacity);
    const activeCount = Number(capacityCheck.rows[0].active_count || 0);
    if (activeCount >= cap) {
      const err: any = new Error(
        `Cannot restore registration: The event "${reg.event_title}" has reached its maximum capacity of ${cap} attendees.`
      );
      err.statusCode = 400;
      throw err;
    }
  }

  const res = await query(
    `UPDATE registrations 
     SET deleted_at = NULL, deleted_by = NULL, delete_reason = NULL, status = 'registered', updated_at = NOW() 
     WHERE id = $1 
     RETURNING *`,
    [entityId]
  );

  await query(
    `UPDATE tickets 
     SET status = 'ISSUED', updated_at = NOW() 
     WHERE registration_id = $1 AND status = 'CANCELLED'`,
    [entityId]
  );

  await CacheService.delPattern('events:list*');
  await CacheService.delPattern(`event:${reg.event_id}*`);
  await CacheService.del(`event:${reg.event_id}:roster`);
  await CacheService.delPattern(`*http:*user:${reg.user_id}*`);
  await CacheService.delPattern('*http:*/api/tickets*');

  await recordAuditLog({
    entityType: 'registration',
    entityId,
    action: 'restore',
    performedBy: userId,
    entityTitle: `Registration for ${reg.event_title}`,
    metadata: { eventId: reg.event_id, userId: reg.user_id },
  });

  return {
    success: true,
    message: `Registration for "${reg.event_title}" has been restored successfully.`,
    restoredItem: res.rows[0],
  };
}

export async function restoreUser(userId: string, role: UserRole, entityId: string) {
  if (role !== 'admin') {
    const err: any = new Error('Unauthorized. Only platform administrators can restore user accounts.');
    err.statusCode = 403;
    throw err;
  }

  const existing = await query('SELECT * FROM users WHERE id = $1 AND deleted_at IS NOT NULL', [entityId]);
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Deleted user account not found.');
    err.statusCode = 404;
    throw err;
  }
  const userToRestore = existing.rows[0];

  const res = await query(
    `UPDATE users 
     SET deleted_at = NULL, deleted_by = NULL,updated_at = NOW() 
     WHERE id = $1 
     RETURNING id, email, full_name, role, is_active`,
    [entityId]
  );

  await CacheService.delPattern('*http:*/api/admin*');
  await CacheService.delPattern(`*http:*user:${entityId}*`);

  await recordAuditLog({
    entityType: 'user',
    entityId,
    action: 'restore',
    performedBy: userId,
    entityTitle: userToRestore.full_name,
    metadata: { email: userToRestore.email, role: userToRestore.role },
  });

  return {
    success: true,
    message: `User account "${userToRestore.full_name}" (${userToRestore.email}) restored successfully.`,
    restoredItem: res.rows[0],
  };
}
