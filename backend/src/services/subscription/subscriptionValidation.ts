import pool from '../../config/db';
import { IOrganizerSubscription } from '../../types';
import { CacheService } from '../cache.service';

export const EVENT_LIMIT_REACHED_MESSAGE =
  'You have reached your event creation limit. Please contact Sheeba to upgrade your plan or purchase additional event credits. If you believe this is a mistake, please contact the administrators.';

export async function validateCanCreateEvent(organizerId: string, client: any): Promise<IOrganizerSubscription> {
  const userRes = await client.query(
    `SELECT id, is_active, approval_status, organizer_approval_status, role, is_organizer 
     FROM users 
     WHERE id = $1 AND deleted_at IS NULL`,
    [organizerId]
  );

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error('Organizer account not found or deactivated.');
    err.statusCode = 404;
    throw err;
  }

  const user = userRes.rows[0];
  if (!user.is_active) {
    const err: any = new Error('Your organizer account is suspended or inactive. Please contact Sheeba administrators.');
    err.statusCode = 403;
    throw err;
  }

  const effApproval =
    user.organizer_approval_status && user.organizer_approval_status !== 'none'
      ? user.organizer_approval_status
      : user.approval_status;

  if (effApproval !== 'approved' && user.role !== 'admin') {
    const err: any = new Error('Your organizer account is pending approval by administrators.');
    err.statusCode = 403;
    throw err;
  }

  let subRes = await client.query(
    `SELECT * FROM organizer_subscriptions WHERE organizer_id = $1 FOR UPDATE`,
    [organizerId]
  );

  if (!subRes.rowCount || subRes.rowCount === 0) {
    const countRes = await client.query(
      `SELECT COUNT(*)::INTEGER AS count FROM events WHERE organizer_id = $1 AND deleted_at IS NULL`,
      [organizerId]
    );
    const existingEventsCount = countRes.rows[0]?.count || 0;
    const initialMax = Math.max(existingEventsCount, 1);
    const planName = initialMax > 1 ? `Growth (${initialMax} Events)` : 'Starter (1 Event)';

    await client.query(
      `INSERT INTO organizer_subscriptions (
        organizer_id, plan_name, max_events, events_used, payment_status, subscription_status
       ) VALUES ($1, $2, $3, $4, 'paid', 'active')
       ON CONFLICT (organizer_id) DO NOTHING`,
      [organizerId, planName, initialMax, existingEventsCount]
    );

    subRes = await client.query(
      `SELECT * FROM organizer_subscriptions WHERE organizer_id = $1 FOR UPDATE`,
      [organizerId]
    );
  }

  const sub = subRes.rows[0];

  if (sub.subscription_status === 'suspended') {
    const err: any = new Error('Your organizer subscription is currently suspended. Please contact Sheeba administrators.');
    err.statusCode = 403;
    throw err;
  }

  const actualEventsRes = await client.query(
    `SELECT COUNT(*)::INTEGER AS count FROM events WHERE organizer_id = $1 AND deleted_at IS NULL`,
    [organizerId]
  );
  const actualEventsCount = actualEventsRes.rows[0]?.count || 0;
  const maxEvents = parseInt(sub.max_events, 10);

  if (actualEventsCount >= maxEvents) {
    const err: any = new Error(EVENT_LIMIT_REACHED_MESSAGE);
    err.statusCode = 403;
    err.code = 'EVENT_LIMIT_REACHED';
    err.details = {
      maxEvents,
      eventsCreated: actualEventsCount,
      remainingEvents: 0,
      planName: sub.plan_name,
    };
    throw err;
  }

  return {
    ...sub,
    max_events: maxEvents,
    events_used: actualEventsCount,
    remaining_events: Math.max(0, maxEvents - actualEventsCount),
  };
}

export async function syncEventsUsed(organizerId: string, client?: any): Promise<number> {
  const dbClient = client || pool;
  const countRes = await dbClient.query(
    `SELECT COUNT(*)::INTEGER AS count FROM events WHERE organizer_id = $1 AND deleted_at IS NULL`,
    [organizerId]
  );
  const count = countRes.rows[0]?.count || 0;

  await dbClient.query(
    `UPDATE organizer_subscriptions 
     SET events_used = $2, 
         updated_at = NOW() 
     WHERE organizer_id = $1`,
    [organizerId, count]
  );

  await CacheService.del(`organizer:${organizerId}:subscription`);
  await CacheService.delPattern('admin:subscriptions*');
  return count;
}
