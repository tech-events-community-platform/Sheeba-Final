import { query } from '../../config/db';
import { UserRole } from '../../types';
import { computeRetention, RecycleBinItem } from './recycleBinTypes';

export async function fetchDeletedEvents(userId: string, role: UserRole): Promise<RecycleBinItem[]> {
  if (role !== 'organizer' && role !== 'admin') return [];

  let sql = `
    SELECT 
      e.id, e.title, e.event_type, e.event_date, e.location, e.status, e.is_paid, e.ticket_price,
      e.organizer_id, e.deleted_at, e.deleted_by, e.delete_reason,
      u.full_name AS organizer_name,
      del_u.full_name AS deleted_by_name,
      (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id = e.id AND r.deleted_at IS NULL) AS registrations_count,
      (SELECT COUNT(*)::int FROM payments p WHERE p.event_id = e.id AND p.status IN ('SETTLED', 'REFUNDED')) AS settled_payments_count
    FROM events e
    JOIN users u ON e.organizer_id = u.id
    LEFT JOIN users del_u ON e.deleted_by = del_u.id
    WHERE e.deleted_at IS NOT NULL
  `;
  const params: any[] = [];
  if (role !== 'admin') {
    sql += ` AND e.organizer_id = $1`;
    params.push(userId);
  }
  sql += ` ORDER BY e.deleted_at DESC`;

  const res = await query(sql, params);
  return res.rows.map((row) => {
    const { expiresAt, daysRemaining } = computeRetention(row.deleted_at);
    const settledCount = Number(row.settled_payments_count || 0);
    const hasProtectedFinances = settledCount > 0;

    return {
      id: row.id,
      entityType: 'event',
      title: row.title,
      subtitle: `${row.event_type ? row.event_type.toUpperCase() : 'EVENT'} • ${new Date(row.event_date).toLocaleDateString()}`,
      description: `${row.location} • ${row.registrations_count} registered attendee(s)${hasProtectedFinances ? ` • ${settledCount} financial transaction(s)` : ''}`,
      ownerId: row.organizer_id,
      ownerName: row.organizer_name,
      deletedAt: new Date(row.deleted_at).toISOString(),
      deletedBy: row.deleted_by,
      deletedByName: row.deleted_by_name || 'Organizer',
      expiresAt,
      daysRemaining,
      metadata: {
        status: row.status,
        isPaid: row.is_paid,
        ticketPrice: row.ticket_price,
        registrationsCount: row.registrations_count,
        settledPaymentsCount: settledCount,
      },
      canRestore: true,
      canPermanentDelete: !hasProtectedFinances,
      permanentDeleteBlockReason: hasProtectedFinances
        ? `Permanent deletion blocked: Contains ${settledCount} financial transaction(s) (settled or refunded). Financial records must be retained for compliance.`
        : undefined,
    };
  });
}

export async function fetchDeletedRegistrations(userId: string, role: UserRole): Promise<RecycleBinItem[]> {
  if (role !== 'organizer' && role !== 'attendee' && role !== 'admin') return [];

  let sql = `
    SELECT 
      r.id, r.event_id, r.user_id, r.status, r.approval_status, r.payment_status,
      r.deleted_at, r.deleted_by, r.delete_reason,
      e.title AS event_title, e.event_date, e.organizer_id,
      u.full_name AS attendee_name, u.email AS attendee_email,
      del_u.full_name AS deleted_by_name,
      (SELECT COUNT(*)::int FROM payments p WHERE p.event_id = r.event_id AND p.user_id = r.user_id AND p.status IN ('SETTLED', 'REFUNDED')) AS settled_payments_count
    FROM registrations r
    JOIN events e ON r.event_id = e.id
    JOIN users u ON r.user_id = u.id
    LEFT JOIN users del_u ON r.deleted_by = del_u.id
    WHERE r.deleted_at IS NOT NULL
  `;
  const params: any[] = [];
  if (role === 'organizer') {
    sql += ` AND e.organizer_id = $1`;
    params.push(userId);
  } else if (role === 'attendee') {
    sql += ` AND r.user_id = $1`;
    params.push(userId);
  }
  sql += ` ORDER BY r.deleted_at DESC`;

  const res = await query(sql, params);
  return res.rows.map((row) => {
    const { expiresAt, daysRemaining } = computeRetention(row.deleted_at);
    const settledCount = Number(row.settled_payments_count || 0);
    const hasProtectedFinances = settledCount > 0;

    return {
      id: row.id,
      entityType: 'registration',
      title: role === 'attendee' ? `Registration: ${row.event_title}` : `${row.attendee_name} (${row.attendee_email})`,
      subtitle: role === 'attendee' ? `Event Date: ${new Date(row.event_date).toLocaleDateString()}` : `Removed from: ${row.event_title}`,
      description: `Status: ${row.status} • Payment: ${row.payment_status}${hasProtectedFinances ? ' (Protected)' : ''}`,
      ownerId: row.user_id,
      ownerName: row.attendee_name,
      deletedAt: new Date(row.deleted_at).toISOString(),
      deletedBy: row.deleted_by,
      deletedByName: row.deleted_by_name || 'System',
      expiresAt,
      daysRemaining,
      metadata: {
        eventId: row.event_id,
        eventTitle: row.event_title,
        userId: row.user_id,
        attendeeEmail: row.attendee_email,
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

export async function fetchDeletedUsers(role: UserRole): Promise<RecycleBinItem[]> {
  if (role !== 'admin') return [];

  const sql = `
    SELECT 
      u.id, u.full_name, u.email, u.role, u.organization, u.company_name, u.deleted_at, u.deleted_by,
      del_u.full_name AS deleted_by_name
    FROM users u
    LEFT JOIN users del_u ON u.deleted_by = del_u.id
    WHERE u.deleted_at IS NOT NULL
    ORDER BY u.deleted_at DESC
  `;
  const res = await query(sql);
  return res.rows.map((row) => {
    const { expiresAt, daysRemaining } = computeRetention(row.deleted_at);
    return {
      id: row.id,
      entityType: 'user',
      title: `User Account: ${row.full_name} (${row.email})`,
      subtitle: `Role: ${row.role?.toUpperCase()} • Organization: ${row.organization || row.company_name || 'N/A'}`,
      description: `Deleted account eligible for restoration`,
      ownerId: row.id,
      ownerName: row.full_name,
      deletedAt: new Date(row.deleted_at).toISOString(),
      deletedBy: row.deleted_by,
      deletedByName: row.deleted_by_name || 'Admin',
      expiresAt,
      daysRemaining,
      metadata: { email: row.email, role: row.role },
      canRestore: true,
      canPermanentDelete: true,
    };
  });
}
