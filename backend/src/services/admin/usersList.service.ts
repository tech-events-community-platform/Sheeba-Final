import { query } from '../../config/db';
import { mapAttendee, mapOrganizer, mapSponsor } from './userMappers';

const ATTENDEE_SELECT = `
  SELECT 
    u.id, u.full_name, u.email, u.phone, u.role, u.is_active, u.approval_status, u.created_at,
    COUNT(DISTINCT r.id)::INTEGER AS events_registered,
    COUNT(DISTINCT CASE 
      WHEN (ci.id IS NOT NULL AND ci.voided_at IS NULL) 
        OR t.status IN ('CHECKED_IN', 'Used') 
        OR (b.id IS NOT NULL AND b.revoked_at IS NULL) 
      THEN r.id 
    END)::INTEGER AS events_attended
  FROM users u
  LEFT JOIN registrations r ON u.id = r.user_id AND r.status = 'registered'
  LEFT JOIN check_ins ci ON r.id = ci.registration_id AND ci.voided_at IS NULL
  LEFT JOIN tickets t ON u.id = t.user_id
  LEFT JOIN badge_awards b ON b.event_id = r.event_id AND b.user_id = u.id AND b.badge_code = 'attended' AND b.revoked_at IS NULL
`;

const ORGANIZER_SELECT = `
  SELECT 
    u.id, u.full_name, u.email, u.phone, u.organization, u.role, u.is_active, u.approval_status,
    u.is_organizer, u.organizer_approval_status, u.created_at,
    u.applicant_type, u.organization_type, u.applicant_position, u.organization_description,
    u.organization_website, u.organization_logo, u.organizer_rejection_reason,
    u.organizer_info_requested_notes, u.organizer_applied_at, u.bio, u.organizer_bio, u.avatar_url,
    COUNT(DISTINCT e.id)::INTEGER AS events_count,
    COUNT(DISTINCT CASE 
      WHEN (ci.id IS NOT NULL AND ci.voided_at IS NULL) 
        OR t.status IN ('CHECKED_IN', 'Used') 
        OR (b.id IS NOT NULL AND b.revoked_at IS NULL) 
      THEN r.id 
    END)::INTEGER AS total_check_ins
  FROM users u
  LEFT JOIN events e ON u.id = e.organizer_id AND e.deleted_at IS NULL
  LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'registered' AND r.deleted_at IS NULL
  LEFT JOIN check_ins ci ON r.id = ci.registration_id AND ci.voided_at IS NULL
  LEFT JOIN tickets t ON e.id = t.event_id AND t.registration_id = r.id
  LEFT JOIN badge_awards b ON b.event_id = e.id AND b.user_id = r.user_id AND b.badge_code = 'attended' AND b.revoked_at IS NULL
`;

const SPONSOR_SELECT = `
  SELECT 
    u.id, u.full_name, u.email, u.phone, u.company_name, u.industry_category,
    u.company_phone, u.company_website, u.bio, u.avatar_url, u.sponsor_preferences, u.organization, u.role, u.is_active,
    u.approval_status, u.created_at
  FROM users u
`;

export async function getUsersList(options?: {
  role?: 'organizer' | 'sponsor' | 'attendee';
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  if (!options || !options.role) {
    const [attendeesRes, organizersRes, sponsorsRes] = await Promise.all([
      query(`${ATTENDEE_SELECT} WHERE (u.role = 'attendee' OR u.role IS NULL) AND u.deleted_at IS NULL GROUP BY u.id ORDER BY u.created_at DESC`),
      query(`${ORGANIZER_SELECT} WHERE (u.role = 'organizer' OR u.is_organizer = TRUE OR (u.organizer_approval_status IS NOT NULL AND u.organizer_approval_status != 'none')) AND u.deleted_at IS NULL GROUP BY u.id ORDER BY CASE WHEN (u.organizer_approval_status = 'pending' OR u.approval_status = 'pending' OR u.organizer_approval_status = 'more_info_needed') THEN 0 ELSE 1 END, COALESCE(u.organizer_applied_at, u.created_at) DESC`),
      query(`${SPONSOR_SELECT} WHERE u.role = 'sponsor' AND u.deleted_at IS NULL ORDER BY CASE WHEN u.approval_status = 'pending' THEN 0 ELSE 1 END, u.created_at DESC`),
    ]);

    return {
      attendees: attendeesRes.rows.map(mapAttendee),
      organizers: organizersRes.rows.map(mapOrganizer),
      sponsors: sponsorsRes.rows.map(mapSponsor),
    };
  }

  const role = options.role;
  const status = (options.status || 'all').toLowerCase();
  const search = (options.search || '').trim().toLowerCase();
  const page = Math.max(1, options.page || 1);
  const limit = Math.max(1, Math.min(100, options.limit || 15));
  const offset = (page - 1) * limit;

  const summaryRes = await query(`
    SELECT
      COUNT(CASE WHEN (u.role = 'organizer' OR u.is_organizer = TRUE OR (u.organizer_approval_status IS NOT NULL AND u.organizer_approval_status != 'none')) THEN 1 END)::INTEGER AS org_total,
      COUNT(CASE WHEN (u.role = 'organizer' OR u.is_organizer = TRUE OR (u.organizer_approval_status IS NOT NULL AND u.organizer_approval_status != 'none')) 
        AND COALESCE(NULLIF(u.organizer_approval_status, 'none'), u.approval_status, 'pending') = 'pending' THEN 1 END)::INTEGER AS org_pending,
      COUNT(CASE WHEN (u.role = 'organizer' OR u.is_organizer = TRUE OR (u.organizer_approval_status IS NOT NULL AND u.organizer_approval_status != 'none')) 
        AND COALESCE(NULLIF(u.organizer_approval_status, 'none'), u.approval_status, 'pending') = 'approved' THEN 1 END)::INTEGER AS org_approved,
      COUNT(CASE WHEN (u.role = 'organizer' OR u.is_organizer = TRUE OR (u.organizer_approval_status IS NOT NULL AND u.organizer_approval_status != 'none')) 
        AND COALESCE(NULLIF(u.organizer_approval_status, 'none'), u.approval_status, 'pending') IN ('rejected', 'more_info_needed') THEN 1 END)::INTEGER AS org_rejected,
      COUNT(CASE WHEN (u.role = 'organizer' OR u.is_organizer = TRUE OR (u.organizer_approval_status IS NOT NULL AND u.organizer_approval_status != 'none')) 
        AND COALESCE(NULLIF(u.organizer_approval_status, 'none'), u.approval_status, 'pending') = 'more_info_needed' THEN 1 END)::INTEGER AS org_more_info_needed,
      COUNT(CASE WHEN u.role = 'sponsor' THEN 1 END)::INTEGER AS sponsor_total,
      COUNT(CASE WHEN u.role = 'sponsor' AND COALESCE(u.approval_status, 'pending') = 'pending' THEN 1 END)::INTEGER AS sponsor_pending,
      COUNT(CASE WHEN u.role = 'sponsor' AND u.approval_status = 'approved' THEN 1 END)::INTEGER AS sponsor_approved,
      COUNT(CASE WHEN u.role = 'sponsor' AND u.approval_status = 'rejected' THEN 1 END)::INTEGER AS sponsor_rejected,
      COUNT(CASE WHEN (u.role = 'attendee' OR u.role IS NULL) THEN 1 END)::INTEGER AS attendee_total
    FROM users u
    WHERE u.deleted_at IS NULL
  `);
  const sc = summaryRes.rows[0] || {};

  let records: any[] = [];
  let total = 0;

  if (role === 'organizer') {
    let whereSql = `WHERE (u.role = 'organizer' OR u.is_organizer = TRUE OR (u.organizer_approval_status IS NOT NULL AND u.organizer_approval_status != 'none')) AND u.deleted_at IS NULL`;
    const params: any[] = [];
    let pIdx = 1;

    if (status === 'pending') {
      whereSql += ` AND COALESCE(NULLIF(u.organizer_approval_status, 'none'), u.approval_status, 'pending') = 'pending'`;
    } else if (status === 'approved') {
      whereSql += ` AND COALESCE(NULLIF(u.organizer_approval_status, 'none'), u.approval_status, 'pending') = 'approved'`;
    } else if (status === 'rejected') {
      whereSql += ` AND COALESCE(NULLIF(u.organizer_approval_status, 'none'), u.approval_status, 'pending') IN ('rejected', 'more_info_needed')`;
    }

    if (search) {
      whereSql += ` AND (LOWER(u.full_name) LIKE $${pIdx} OR LOWER(u.email) LIKE $${pIdx} OR LOWER(COALESCE(u.organization, '')) LIKE $${pIdx})`;
      params.push(`%${search}%`);
      pIdx++;
    }

    const countRes = await query(`SELECT COUNT(DISTINCT u.id)::INTEGER AS total FROM users u ${whereSql}`, params);
    total = countRes.rows[0]?.total || 0;

    const dataRes = await query(
      `${ORGANIZER_SELECT} ${whereSql} GROUP BY u.id ORDER BY COALESCE(u.organizer_applied_at, u.created_at) DESC LIMIT $${pIdx++} OFFSET $${pIdx++}`,
      [...params, limit, offset]
    );
    records = dataRes.rows.map(mapOrganizer);
  } else if (role === 'sponsor') {
    let whereSql = `WHERE u.role = 'sponsor' AND u.deleted_at IS NULL`;
    const params: any[] = [];
    let pIdx = 1;

    if (status === 'pending') whereSql += ` AND COALESCE(u.approval_status, 'pending') = 'pending'`;
    else if (status === 'approved') whereSql += ` AND u.approval_status = 'approved'`;
    else if (status === 'rejected') whereSql += ` AND u.approval_status = 'rejected'`;

    if (search) {
      whereSql += ` AND (LOWER(u.full_name) LIKE $${pIdx} OR LOWER(u.email) LIKE $${pIdx} OR LOWER(COALESCE(u.company_name, '')) LIKE $${pIdx} OR LOWER(COALESCE(u.industry_category, '')) LIKE $${pIdx})`;
      params.push(`%${search}%`);
      pIdx++;
    }

    const countRes = await query(`SELECT COUNT(u.id)::INTEGER AS total FROM users u ${whereSql}`, params);
    total = countRes.rows[0]?.total || 0;

    const dataRes = await query(
      `${SPONSOR_SELECT} ${whereSql} ORDER BY u.created_at DESC LIMIT $${pIdx++} OFFSET $${pIdx++}`,
      [...params, limit, offset]
    );
    records = dataRes.rows.map(mapSponsor);
  } else if (role === 'attendee') {
    let whereSql = `WHERE (u.role = 'attendee' OR u.role IS NULL) AND u.deleted_at IS NULL`;
    const params: any[] = [];
    let pIdx = 1;

    if (search) {
      whereSql += ` AND (LOWER(u.full_name) LIKE $${pIdx} OR LOWER(u.email) LIKE $${pIdx})`;
      params.push(`%${search}%`);
      pIdx++;
    }

    const countRes = await query(`SELECT COUNT(DISTINCT u.id)::INTEGER AS total FROM users u ${whereSql}`, params);
    total = countRes.rows[0]?.total || 0;

    const dataRes = await query(
      `${ATTENDEE_SELECT} ${whereSql} GROUP BY u.id ORDER BY u.created_at DESC LIMIT $${pIdx++} OFFSET $${pIdx++}`,
      [...params, limit, offset]
    );
    records = dataRes.rows.map(mapAttendee);
  }

  return {
    role,
    status,
    records,
    organizers: role === 'organizer' ? records : [],
    sponsors: role === 'sponsor' ? records : [],
    attendees: role === 'attendee' ? records : [],
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
    counts: {
      pending: role === 'organizer' ? sc.org_pending || 0 : role === 'sponsor' ? sc.sponsor_pending || 0 : 0,
      approved:
        role === 'organizer'
          ? sc.org_approved || 0
          : role === 'sponsor'
          ? sc.sponsor_approved || 0
          : sc.attendee_total || 0,
      rejected: role === 'organizer' ? sc.org_rejected || 0 : role === 'sponsor' ? sc.sponsor_rejected || 0 : 0,
      more_info_needed: role === 'organizer' ? sc.org_more_info_needed || 0 : 0,
      total:
        role === 'organizer' ? sc.org_total || 0 : role === 'sponsor' ? sc.sponsor_total || 0 : sc.attendee_total || 0,
    },
    summary: {
      organizersTotal: sc.org_total || 0,
      organizersPending: sc.org_pending || 0,
      organizersApproved: sc.org_approved || 0,
      organizersRejected: sc.org_rejected || 0,
      sponsorsTotal: sc.sponsor_total || 0,
      sponsorsPending: sc.sponsor_pending || 0,
      sponsorsApproved: sc.sponsor_approved || 0,
      sponsorsRejected: sc.sponsor_rejected || 0,
      attendeesTotal: sc.attendee_total || 0,
    },
  };
}
