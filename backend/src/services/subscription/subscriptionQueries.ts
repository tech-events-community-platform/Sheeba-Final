import { query } from '../../config/db';
import { IOrganizerSubscription } from '../../types';

const SUBSCRIPTION_SELECT_SQL = `
  SELECT 
    s.*,
    u.full_name AS organizer_name,
    u.email AS organizer_email,
    u.organization,
    u.approval_status,
    u.is_active,
    admin_u.full_name AS assigned_by_name
  FROM organizer_subscriptions s
  JOIN users u ON s.organizer_id = u.id
  LEFT JOIN users admin_u ON s.assigned_by = admin_u.id
  WHERE s.organizer_id = $1
`;

function formatSubscriptionRow(row: any): IOrganizerSubscription {
  const maxEvents = parseInt(row.max_events, 10);
  const eventsUsed = parseInt(row.events_used, 10);
  return {
    ...row,
    max_events: maxEvents,
    events_used: eventsUsed,
    remaining_events: Math.max(0, maxEvents - eventsUsed),
  };
}

export async function initializeOrganizerSubscription(
  organizerId: string,
  initialMaxEvents?: number,
  planName?: string,
  assignedBy?: string
): Promise<IOrganizerSubscription> {
  const countRes = await query(
    `SELECT COUNT(*)::INTEGER AS count FROM events WHERE organizer_id = $1 AND deleted_at IS NULL`,
    [organizerId]
  );
  const existingEventsCount = countRes.rows[0]?.count || 0;
  const defaultMax = initialMaxEvents !== undefined ? initialMaxEvents : Math.max(existingEventsCount, 1);
  const defaultPlan =
    planName ||
    (defaultMax > 3
      ? `Enterprise (${defaultMax} Events)`
      : defaultMax > 1
      ? `Growth (${defaultMax} Events)`
      : 'Starter (1 Event)');

  await query(
    `INSERT INTO organizer_subscriptions (
      organizer_id, plan_name, max_events, events_used, payment_status, subscription_status, assigned_by
     ) VALUES ($1, $2, $3, $4, 'paid', 'active', $5)
     ON CONFLICT (organizer_id) DO NOTHING`,
    [organizerId, defaultPlan, defaultMax, existingEventsCount, assignedBy || null]
  );

  const res = await query(SUBSCRIPTION_SELECT_SQL, [organizerId]);
  return formatSubscriptionRow(res.rows[0]);
}

export async function getOrganizerSubscription(organizerId: string): Promise<IOrganizerSubscription> {
  const res = await query(SUBSCRIPTION_SELECT_SQL, [organizerId]);
  if (res.rowCount && res.rowCount > 0) {
    return formatSubscriptionRow(res.rows[0]);
  }
  return initializeOrganizerSubscription(organizerId);
}

export async function getAllSubscriptions(options?: {
  search?: string;
  subscriptionStatus?: string;
  paymentStatus?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, options?.page || 1);
  const limit = Math.min(100, Math.max(1, options?.limit || 20));
  const offset = (page - 1) * limit;

  const conditions: string[] = ['u.deleted_at IS NULL'];
  const values: any[] = [];
  let counter = 1;

  if (options?.subscriptionStatus && options.subscriptionStatus !== 'All') {
    conditions.push(`s.subscription_status = $${counter++}`);
    values.push(options.subscriptionStatus.toLowerCase());
  }

  if (options?.paymentStatus && options.paymentStatus !== 'All') {
    conditions.push(`s.payment_status = $${counter++}`);
    values.push(options.paymentStatus.toLowerCase());
  }

  if (options?.search && options.search.trim()) {
    const term = `%${options.search.trim().toLowerCase()}%`;
    conditions.push(
      `(LOWER(u.full_name) LIKE $${counter} OR LOWER(u.email) LIKE $${counter} OR LOWER(COALESCE(u.organization, '')) LIKE $${counter} OR LOWER(s.plan_name) LIKE $${counter})`
    );
    values.push(term);
    counter++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRes = await query(
    `SELECT COUNT(*)::INTEGER AS total
     FROM users u
     JOIN organizer_subscriptions s ON u.id = s.organizer_id
     ${whereClause}`,
    values
  );
  const total = countRes.rows[0]?.total || 0;

  const listQuery = `
    SELECT 
      s.*,
      u.full_name AS organizer_name,
      u.email AS organizer_email,
      u.phone AS organizer_phone,
      u.organization,
      u.approval_status,
      u.organizer_approval_status,
      u.is_active,
      u.created_at AS registered_at,
      admin_u.full_name AS assigned_by_name,
      (SELECT COUNT(*)::INTEGER FROM events e WHERE e.organizer_id = u.id AND e.deleted_at IS NULL) AS actual_events_count
    FROM users u
    JOIN organizer_subscriptions s ON u.id = s.organizer_id
    LEFT JOIN users admin_u ON s.assigned_by = admin_u.id
    ${whereClause}
    ORDER BY s.updated_at DESC
    LIMIT $${counter++} OFFSET $${counter++}
  `;

  values.push(limit, offset);
  const listRes = await query(listQuery, values);

  const subscriptions = listRes.rows.map((row) => {
    const maxEvents = parseInt(row.max_events, 10);
    const eventsUsed = parseInt(row.actual_events_count !== undefined ? row.actual_events_count : row.events_used, 10);
    return {
      id: row.id,
      organizerId: row.organizer_id,
      organizerName: row.organizer_name,
      organizerEmail: row.organizer_email,
      organizerPhone: row.organizer_phone,
      organization: row.organization || row.organizer_name,
      planName: row.plan_name,
      maxEvents,
      eventsUsed,
      remainingEvents: Math.max(0, maxEvents - eventsUsed),
      paymentStatus: row.payment_status,
      subscriptionStatus: row.subscription_status,
      agreementReference: row.agreement_reference,
      notes: row.notes,
      assignedByName: row.assigned_by_name,
      validUntil: row.valid_until,
      approvalStatus: row.organizer_approval_status || row.approval_status,
      isActive: row.is_active,
      registeredAt: row.registered_at,
      updatedAt: row.updated_at,
    };
  });

  return {
    subscriptions,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
}
