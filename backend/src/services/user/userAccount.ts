import { query } from '../../config/db';
import { RecycleBinService } from '../recycleBin.service';

export async function deleteUserAccount(userId: string): Promise<boolean> {
  const activeEventsRes = await query(
    `SELECT id, title, event_date FROM events 
     WHERE organizer_id = $1 
       AND deleted_at IS NULL
       AND (event_date >= CURRENT_DATE - INTERVAL '1 day')`,
    [userId]
  );

  if (activeEventsRes.rowCount && activeEventsRes.rowCount > 0) {
    const err: any = new Error(
      `Cannot delete account: You have active, ongoing, or upcoming events associated with this organizer profile. Complete or conclude them first.`
    );
    err.statusCode = 400;
    throw err;
  }

  const userRes = await query('SELECT full_name, email, role FROM users WHERE id = $1', [userId]);
  const user = userRes.rows[0];

  await query(
    'UPDATE users SET deleted_at = NOW(), deleted_by = $1, is_active = FALSE, updated_at = NOW() WHERE id = $1',
    [userId]
  );

  await RecycleBinService.recordAuditLog({
    entityType: 'user',
    entityId: userId,
    action: 'soft_delete',
    performedBy: userId,
    entityTitle: user?.full_name || 'User Account',
    metadata: { email: user?.email, role: user?.role },
  });
  return true;
}

export async function exportUserData(userId: string, format: 'json' | 'csv' = 'json') {
  const userRes = await query(
    'SELECT id, email, full_name, role, visibility, member_since, created_at FROM users WHERE id = $1',
    [userId]
  );
  const ticketsRes = await query('SELECT * FROM tickets WHERE user_id = $1', [userId]);
  const badgesRes = await query('SELECT * FROM badge_awards WHERE user_id = $1', [userId]);

  const user = userRes.rows[0];
  const tickets = ticketsRes.rows;
  const badges = badgesRes.rows;

  if (format === 'csv') {
    const header = 'Type,ID,Name_Or_Title,Date,Details\n';
    const userRow = `User,"${user.id}","${user.full_name}","${user.member_since}","${user.email}"\n`;
    const ticketRows = tickets
      .map((t) => `Ticket,"${t.id}","Ticket ${t.ticket_code || t.id}","${t.created_at}","${t.status}"`)
      .join('\n');
    const badgeRows = badges
      .map((b) => `Badge,"${b.id}","${b.badge_label}","${b.awarded_at}","${b.badge_code}"`)
      .join('\n');
    return header + userRow + ticketRows + (ticketRows ? '\n' : '') + badgeRows;
  }

  return {
    user,
    tickets,
    badges,
    exportedAt: new Date().toISOString(),
  };
}

export async function getUserAttendanceHistory(userId: string) {
  const result = await query(
    `SELECT 
      t.id AS ticket_id,
      t.ticket_code,
      t.status AS ticket_status,
      t.checked_in_at,
      t.qr_token,
      r.id AS registration_id,
      r.registered_at,
      e.id AS event_id,
      e.title AS event_title,
      e.description AS event_description,
      e.event_type,
      e.event_date,
      e.start_time,
      e.end_time,
      e.time_str,
      e.location AS event_location,
      e.venue_name,
      e.banner_url AS event_banner_url,
      u.full_name AS organizer_name,
      COALESCE(
        json_agg(
          json_build_object(
            'id', b.id,
            'badgeCode', b.badge_code,
            'badgeLabel', b.badge_label,
            'awardedAt', b.awarded_at
          )
        ) FILTER (WHERE b.id IS NOT NULL AND b.revoked_at IS NULL),
        '[]'::json
      ) AS badges
     FROM tickets t
     JOIN registrations r ON t.registration_id = r.id
     JOIN events e ON t.event_id = e.id
     JOIN users u ON e.organizer_id = u.id
     LEFT JOIN badge_awards b ON b.event_id = e.id AND b.user_id = t.user_id
     WHERE t.user_id = $1 AND t.status = 'CHECKED_IN'
     GROUP BY t.id, r.id, e.id, u.id
     ORDER BY t.checked_in_at DESC`,
    [userId]
  );

  return result.rows.map((row) => ({
    id: row.event_id,
    ticketId: row.ticket_id,
    ticketCode: row.ticket_code || 'SHB-8921',
    title: row.event_title,
    type: row.event_type || 'workshop',
    date: new Date(row.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    time: row.time_str || `${row.start_time} - ${row.end_time}`,
    location: row.event_location,
    organizerName: row.organizer_name,
    checkedInAt: row.checked_in_at,
    badges: row.badges || [],
  }));
}
