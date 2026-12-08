import { query, getClient } from '../../config/db';
import {
  IOrganizerSubscription,
  IOrganizerAllowanceHistory,
  AllowanceChangeType,
} from '../../types';
import { AuditService } from '../audit.service';
import { CacheService } from '../cache.service';

export async function updateAllowance(
  organizerId: string,
  adminId: string,
  data: {
    maxEvents?: number;
    planName?: string;
    paymentStatus?: 'paid' | 'pending' | 'waived' | 'overdue';
    subscriptionStatus?: 'active' | 'suspended' | 'expired' | 'depleted';
    notes?: string;
    agreementReference?: string;
    reason?: string;
    grantCredits?: number;
  }
): Promise<IOrganizerSubscription> {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const adminRes = await client.query('SELECT full_name, email, role FROM users WHERE id = $1', [adminId]);
    const adminUser = adminRes.rows[0] || { full_name: 'Administrator', email: '' };

    let subRes = await client.query(
      'SELECT * FROM organizer_subscriptions WHERE organizer_id = $1 FOR UPDATE',
      [organizerId]
    );

    if (!subRes.rowCount || subRes.rowCount === 0) {
      await client.query(
        `INSERT INTO organizer_subscriptions (organizer_id, plan_name, max_events, events_used, payment_status, subscription_status)
         VALUES ($1, 'Starter (1 Event)', 1, 0, 'paid', 'active')
         ON CONFLICT (organizer_id) DO NOTHING`,
        [organizerId]
      );
      subRes = await client.query(
        'SELECT * FROM organizer_subscriptions WHERE organizer_id = $1 FOR UPDATE',
        [organizerId]
      );
    }

    const currentSub = subRes.rows[0];
    const prevMax = parseInt(currentSub.max_events, 10);
    const prevPlan = currentSub.plan_name;

    let newMax = prevMax;
    if (data.grantCredits !== undefined && data.grantCredits > 0) {
      newMax = prevMax + data.grantCredits;
    } else if (data.maxEvents !== undefined) {
      newMax = Math.max(0, data.maxEvents);
    }

    let changeType: AllowanceChangeType = 'STATUS_CHANGE';
    if (newMax > prevMax) {
      changeType = data.grantCredits ? 'CREDIT_GRANT' : 'ALLOWANCE_INCREASE';
    } else if (newMax < prevMax) {
      changeType = 'ALLOWANCE_DECREASE';
    } else if (data.planName && data.planName !== prevPlan) {
      changeType = 'PLAN_CHANGE';
    }

    const updatedPlan = data.planName || currentSub.plan_name;
    const updatedPaymentStatus = data.paymentStatus || currentSub.payment_status;
    const updatedSubStatus = data.subscriptionStatus || currentSub.subscription_status;
    const updatedNotes = data.notes !== undefined ? data.notes : currentSub.notes;
    const updatedRef = data.agreementReference !== undefined ? data.agreementReference : currentSub.agreement_reference;

    const updateRes = await client.query(
      `UPDATE organizer_subscriptions
       SET max_events = $1,
           plan_name = $2,
           payment_status = $3,
           subscription_status = $4,
           notes = $5,
           agreement_reference = $6,
           assigned_by = $7,
           updated_at = NOW()
       WHERE organizer_id = $8
       RETURNING *`,
      [newMax, updatedPlan, updatedPaymentStatus, updatedSubStatus, updatedNotes, updatedRef, adminId, organizerId]
    );

    await client.query(
      `INSERT INTO organizer_allowance_history (
        organizer_id, changed_by, previous_max_events, new_max_events,
        previous_plan, new_plan, change_type, reason, metadata
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        organizerId,
        adminId,
        prevMax,
        newMax,
        prevPlan,
        updatedPlan,
        changeType,
        data.reason || `Updated by administrator ${adminUser.full_name}`,
        JSON.stringify({
          paymentStatus: updatedPaymentStatus,
          subscriptionStatus: updatedSubStatus,
          grantCredits: data.grantCredits || 0,
        }),
      ]
    );

    await client.query('COMMIT');

    await CacheService.del(`organizer:${organizerId}:subscription`);
    await CacheService.delPattern('admin:subscriptions*');

    const orgRes = await query('SELECT full_name, email, organization FROM users WHERE id = $1', [organizerId]);
    const orgUser = orgRes.rows[0] || {};

    await AuditService.logAction({
      action: 'ORGANIZER_ALLOWANCE_UPDATED',
      category: 'USER_MANAGEMENT',
      entityType: 'organizer_subscription',
      entityId: organizerId,
      entityTitle: orgUser.organization || orgUser.full_name,
      performedBy: adminId,
      performedByName: adminUser.full_name,
      performedByEmail: adminUser.email,
      details: `Allowance changed for ${orgUser.full_name}: ${prevMax} -> ${newMax} events (Plan: ${updatedPlan}, Status: ${updatedSubStatus})`,
      metadata: {
        previousMax: prevMax,
        newMax,
        changeType,
        reason: data.reason,
      },
    });

    return {
      ...updateRes.rows[0],
      max_events: newMax,
      events_used: parseInt(updateRes.rows[0].events_used, 10),
      remaining_events: Math.max(0, newMax - parseInt(updateRes.rows[0].events_used, 10)),
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getAllowanceHistory(organizerId: string): Promise<IOrganizerAllowanceHistory[]> {
  const res = await query(
    `SELECT 
      h.*,
      u.full_name AS changed_by_name,
      u.email AS changed_by_email
     FROM organizer_allowance_history h
     LEFT JOIN users u ON h.changed_by = u.id
     WHERE h.organizer_id = $1
     ORDER BY h.created_at DESC`,
    [organizerId]
  );

  return res.rows.map((row) => ({
    id: row.id,
    organizer_id: row.organizer_id,
    changed_by: row.changed_by,
    changed_by_name: row.changed_by_name || 'System / Administrator',
    changed_by_email: row.changed_by_email || '',
    previous_max_events: parseInt(row.previous_max_events, 10),
    new_max_events: parseInt(row.new_max_events, 10),
    previous_plan: row.previous_plan,
    new_plan: row.new_plan,
    change_type: row.change_type,
    reason: row.reason,
    metadata: typeof row.metadata === 'string' ? JSON.parse(row.metadata) : row.metadata || {},
    created_at: row.created_at,
  }));
}
