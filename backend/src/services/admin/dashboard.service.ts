import { query } from '../../config/db';
import { CacheService } from '../cache.service';

export async function getDashboardMetrics() {
  const cacheKey = 'admin:dashboard:metrics';
  const cached = await CacheService.get<any>(cacheKey);
  if (cached) {
    return cached;
  }

  const countsRes = await query(`
    SELECT 
      (SELECT COUNT(*)::INTEGER FROM events WHERE deleted_at IS NULL) AS total_events,
      (SELECT COUNT(*)::INTEGER FROM users WHERE (role = 'attendee' OR role IS NULL) AND deleted_at IS NULL) AS total_attendees,
      (SELECT COUNT(*)::INTEGER FROM users WHERE (role = 'organizer' OR is_organizer = TRUE) AND deleted_at IS NULL) AS total_organizers,
      (SELECT COUNT(*)::INTEGER FROM users WHERE ((role = 'organizer' AND approval_status = 'pending') OR organizer_approval_status = 'pending') AND deleted_at IS NULL) AS pending_organizers,
      (SELECT COUNT(*)::INTEGER FROM users WHERE role = 'sponsor' AND deleted_at IS NULL) AS total_sponsors,
      (SELECT COUNT(*)::INTEGER FROM users WHERE role = 'sponsor' AND approval_status = 'pending' AND deleted_at IS NULL) AS pending_sponsors,
      (SELECT COUNT(*)::INTEGER FROM registrations WHERE status = 'registered' AND deleted_at IS NULL) AS total_registrations,
      (SELECT COUNT(DISTINCT r.id)::INTEGER 
       FROM registrations r 
       LEFT JOIN check_ins ci ON r.id = ci.registration_id AND ci.voided_at IS NULL 
       LEFT JOIN tickets t ON t.registration_id = r.id 
       LEFT JOIN badge_awards b ON b.event_id = r.event_id AND b.user_id = r.user_id AND b.badge_code = 'attended' AND b.revoked_at IS NULL 
       WHERE r.deleted_at IS NULL AND ((ci.id IS NOT NULL AND ci.voided_at IS NULL) 
          OR t.status IN ('CHECKED_IN', 'Used') 
          OR (b.id IS NOT NULL AND b.revoked_at IS NULL))
      ) AS total_check_ins,
      (SELECT COUNT(*)::INTEGER FROM badge_awards WHERE revoked_at IS NULL) AS total_badges
  `);

  const row = countsRes.rows[0];
  const totalRegistrations = parseInt(row.total_registrations || '0', 10);
  const totalCheckIns = parseInt(row.total_check_ins || '0', 10);
  const turnoutRate =
    totalRegistrations > 0 ? parseFloat(((totalCheckIns / totalRegistrations) * 100).toFixed(1)) : 0;

  const metrics = {
    totalEvents: parseInt(row.total_events || '0', 10),
    totalAttendees: parseInt(row.total_attendees || '0', 10),
    totalOrganizers: parseInt(row.total_organizers || '0', 10),
    pendingOrganizers: parseInt(row.pending_organizers || '0', 10),
    totalSponsors: parseInt(row.total_sponsors || '0', 10),
    pendingSponsors: parseInt(row.pending_sponsors || '0', 10),
    totalRegistrations,
    totalCheckIns,
    turnoutRate,
    totalBadges: parseInt(row.total_badges || '0', 10),
  };

  await CacheService.set(cacheKey, metrics, 30);
  return metrics;
}

export async function getPaymentIssues() {
  const res = await query(`
    SELECT 
      p.*,
      e.title AS event_title,
      u.email AS attendee_email
    FROM payments p
    JOIN events e ON p.event_id = e.id
    JOIN users u ON p.user_id = u.id
    ORDER BY p.created_at DESC
  `);

  return res.rows.map((p) => ({
    id: p.id,
    transactionId: p.transaction_id,
    eventTitle: p.event_title,
    attendeeEmail: p.attendee_email,
    amount: parseFloat(p.amount),
    commissionAmount: parseFloat(p.commission_amount),
    organizerPayout: parseFloat(p.organizer_payout),
    currency: p.currency,
    status: p.status,
    createdAt: p.created_at,
  }));
}
