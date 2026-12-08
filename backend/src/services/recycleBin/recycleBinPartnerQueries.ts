import { query } from '../../config/db';
import { UserRole } from '../../types';
import { computeRetention, RecycleBinItem } from './recycleBinTypes';

export async function fetchDeletedSponsorshipApps(userId: string, role: UserRole): Promise<RecycleBinItem[]> {
  if (role !== 'organizer' && role !== 'admin') return [];

  let sql = `
    SELECT 
      sa.id, sa.event_title, sa.event_type, sa.category, sa.funding_goal, sa.currency, sa.status,
      sa.deleted_at, sa.deleted_by, sa.organizer_id,
      u.full_name AS organizer_name, del_u.full_name AS deleted_by_name
    FROM sponsorship_applications sa
    JOIN users u ON sa.organizer_id = u.id
    LEFT JOIN users del_u ON sa.deleted_by = del_u.id
    WHERE sa.deleted_at IS NOT NULL
  `;
  const params: any[] = [];
  if (role !== 'admin') {
    sql += ` AND sa.organizer_id = $1`;
    params.push(userId);
  }
  sql += ` ORDER BY sa.deleted_at DESC`;

  const res = await query(sql, params);
  return res.rows.map((row) => {
    const { expiresAt, daysRemaining } = computeRetention(row.deleted_at);
    return {
      id: row.id,
      entityType: 'sponsorship_application',
      title: `Sponsorship Pitch: ${row.event_title}`,
      subtitle: `${row.category || 'Tech'} • Funding Goal: ${row.funding_goal} ${row.currency || 'ETB'}`,
      description: `Status: ${row.status}`,
      ownerId: row.organizer_id,
      ownerName: row.organizer_name,
      deletedAt: new Date(row.deleted_at).toISOString(),
      deletedBy: row.deleted_by,
      deletedByName: row.deleted_by_name || 'Organizer',
      expiresAt,
      daysRemaining,
      metadata: { eventTitle: row.event_title, fundingGoal: row.funding_goal },
      canRestore: true,
      canPermanentDelete: true,
    };
  });
}

export async function fetchDeletedSponsorshipDeals(userId: string, role: UserRole): Promise<RecycleBinItem[]> {
  if (role !== 'sponsor' && role !== 'admin') return [];

  let sql = `
    SELECT 
      sd.id, sd.application_id, sd.sponsor_id, sd.status, sd.package_name, sd.pledged_amount,
      sd.deleted_at, sd.deleted_by, sa.event_title,
      u.full_name AS sponsor_name, del_u.full_name AS deleted_by_name
    FROM sponsorship_deals sd
    JOIN sponsorship_applications sa ON sd.application_id = sa.id
    JOIN users u ON sd.sponsor_id = u.id
    LEFT JOIN users del_u ON sd.deleted_by = del_u.id
    WHERE sd.deleted_at IS NOT NULL
  `;
  const params: any[] = [];
  if (role !== 'admin') {
    sql += ` AND sd.sponsor_id = $1`;
    params.push(userId);
  }
  sql += ` ORDER BY sd.deleted_at DESC`;

  const res = await query(sql, params);
  return res.rows.map((row) => {
    const { expiresAt, daysRemaining } = computeRetention(row.deleted_at);
    return {
      id: row.id,
      entityType: 'sponsorship_deal',
      title: `Sponsorship Pledge: ${row.event_title}`,
      subtitle: `Package: ${row.package_name || 'Standard'} • Pledged: ${row.pledged_amount || 0} ETB`,
      description: `Status: ${row.status}`,
      ownerId: row.sponsor_id,
      ownerName: row.sponsor_name,
      deletedAt: new Date(row.deleted_at).toISOString(),
      deletedBy: row.deleted_by,
      deletedByName: row.deleted_by_name || 'Sponsor',
      expiresAt,
      daysRemaining,
      metadata: { applicationId: row.application_id, packageName: row.package_name, pledgedAmount: row.pledged_amount },
      canRestore: true,
      canPermanentDelete: true,
    };
  });
}

export async function fetchDeletedVendors(userId: string, role: UserRole): Promise<RecycleBinItem[]> {
  if (role !== 'exhibitor' && role !== 'organizer' && role !== 'admin') return [];

  let sql = `
    SELECT 
      ev.id, ev.event_id, ev.user_id, ev.business_name, ev.contact_email, ev.status, ev.pricing_mode,
      ev.total_final_amount, ev.payment_status, ev.deleted_at, ev.deleted_by,
      e.title AS event_title, e.organizer_id, del_u.full_name AS deleted_by_name,
      (SELECT COUNT(*)::int FROM payments p WHERE p.vendor_id = ev.id AND p.status IN ('SETTLED', 'REFUNDED')) AS settled_payments_count
    FROM event_vendors ev
    JOIN events e ON ev.event_id = e.id
    LEFT JOIN users del_u ON ev.deleted_by = del_u.id
    WHERE ev.deleted_at IS NOT NULL
  `;
  const params: any[] = [];
  if (role === 'exhibitor') {
    sql += ` AND ev.user_id = $1`;
    params.push(userId);
  } else if (role === 'organizer') {
    sql += ` AND e.organizer_id = $1`;
    params.push(userId);
  }
  sql += ` ORDER BY ev.deleted_at DESC`;

  const res = await query(sql, params);
  return res.rows.map((row) => {
    const { expiresAt, daysRemaining } = computeRetention(row.deleted_at);
    const settledCount = Number(row.settled_payments_count || 0);
    const hasProtectedFinances = settledCount > 0;

    return {
      id: row.id,
      entityType: 'event_vendor',
      title: `Exhibitor Booth: ${row.business_name}`,
      subtitle: `Event: ${row.event_title} • Mode: ${row.pricing_mode || 'per_sqm'}`,
      description: `Contact: ${row.contact_email} • Payment: ${row.payment_status}${hasProtectedFinances ? ' (Protected)' : ''}`,
      ownerId: row.user_id,
      ownerName: row.business_name,
      deletedAt: new Date(row.deleted_at).toISOString(),
      deletedBy: row.deleted_by,
      deletedByName: row.deleted_by_name || 'User',
      expiresAt,
      daysRemaining,
      metadata: {
        eventId: row.event_id,
        eventTitle: row.event_title,
        paymentStatus: row.payment_status,
        settledPaymentsCount: settledCount,
      },
      canRestore: true,
      canPermanentDelete: !hasProtectedFinances,
      permanentDeleteBlockReason: hasProtectedFinances
        ? 'Permanent deletion blocked: Financial payment records (settled or refunded) must be retained for auditing.'
        : undefined,
    };
  });
}

export async function fetchDeletedReviews(userId: string, role: UserRole): Promise<RecycleBinItem[]> {
  if (role !== 'attendee' && role !== 'admin') return [];

  let sql = `
    SELECT 
      er.id, er.event_id, er.user_id, er.rating, er.comment, er.deleted_at, er.deleted_by,
      e.title AS event_title, u.full_name AS attendee_name, del_u.full_name AS deleted_by_name
    FROM event_reviews er
    JOIN events e ON er.event_id = e.id
    JOIN users u ON er.user_id = u.id
    LEFT JOIN users del_u ON er.deleted_by = del_u.id
    WHERE er.deleted_at IS NOT NULL
  `;
  const params: any[] = [];
  if (role !== 'admin') {
    sql += ` AND er.user_id = $1`;
    params.push(userId);
  }
  sql += ` ORDER BY er.deleted_at DESC`;

  const res = await query(sql, params);
  return res.rows.map((row) => {
    const { expiresAt, daysRemaining } = computeRetention(row.deleted_at);
    return {
      id: row.id,
      entityType: 'review',
      title: `Feedback on: ${row.event_title}`,
      subtitle: `Rating: ${'★'.repeat(row.rating)}${'☆'.repeat(5 - row.rating)} (${row.rating}/5)`,
      description: row.comment?.length > 100 ? `${row.comment.substring(0, 97)}...` : row.comment,
      ownerId: row.user_id,
      ownerName: row.attendee_name,
      deletedAt: new Date(row.deleted_at).toISOString(),
      deletedBy: row.deleted_by,
      deletedByName: row.deleted_by_name || 'User',
      expiresAt,
      daysRemaining,
      metadata: { eventId: row.event_id, rating: row.rating },
      canRestore: true,
      canPermanentDelete: true,
    };
  });
}
