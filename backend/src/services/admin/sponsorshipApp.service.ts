import { query } from '../../config/db';

export async function getSponsorshipApplications(filters?: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}) {
  const page = Math.max(1, filters?.page || 1);
  const limit = Math.min(100, Math.max(1, filters?.limit || 20));
  const offset = (page - 1) * limit;

  let baseSql = `
    FROM sponsorship_deals sd
    JOIN sponsorship_applications sa ON sd.application_id = sa.id
    JOIN users u_sponsor ON sd.sponsor_id = u_sponsor.id
    JOIN users u_org ON sa.organizer_id = u_org.id
    LEFT JOIN users u_rev ON sd.reviewed_by = u_rev.id
    WHERE sd.deleted_at IS NULL
  `;

  const params: any[] = [];
  let paramIdx = 1;

  if (filters?.status) {
    baseSql += ` AND sd.status = $${paramIdx++}`;
    params.push(filters.status.toUpperCase());
  }

  if (filters?.search && filters.search.trim()) {
    const term = `%${filters.search.trim().toLowerCase()}%`;
    baseSql += ` AND (
      LOWER(sa.event_title) LIKE $${paramIdx} OR
      LOWER(u_sponsor.company_name) LIKE $${paramIdx} OR
      LOWER(u_sponsor.full_name) LIKE $${paramIdx} OR
      LOWER(u_sponsor.email) LIKE $${paramIdx} OR
      LOWER(u_org.organization) LIKE $${paramIdx} OR
      LOWER(u_org.full_name) LIKE $${paramIdx}
    )`;
    params.push(term);
    paramIdx++;
  }

  const countRes = await query(`SELECT COUNT(*)::INT AS total ${baseSql}`, params);
  const total = countRes.rows[0]?.total || 0;

  const selectSql = `
    SELECT 
      sd.id, sd.application_id, sd.sponsor_id, sd.status, sd.package_name, sd.pledged_amount,
      sd.proposal_message, sd.rejection_reason, sd.reviewed_by, sd.reviewed_at, sd.created_at, sd.updated_at,
      sa.event_title, sa.event_type, sa.category, sa.expected_date, sa.location, sa.funding_goal, sa.currency, sa.packages,
      u_sponsor.full_name AS sponsor_representative, u_sponsor.email AS sponsor_email, u_sponsor.phone AS sponsor_phone,
      u_sponsor.company_name, u_sponsor.company_phone, u_sponsor.company_website, u_sponsor.industry_category,
      u_sponsor.avatar_url AS sponsor_logo,
      u_org.full_name AS organizer_name, u_org.organization AS organizer_organization, u_org.email AS organizer_email,
      u_rev.full_name AS reviewer_name, u_rev.email AS reviewer_email
    ${baseSql}
    ORDER BY CASE WHEN sd.status = 'PENDING' THEN 0 ELSE 1 END, sd.created_at DESC
    LIMIT $${paramIdx++} OFFSET $${paramIdx++}
  `;

  const dataRes = await query(selectSql, [...params, limit, offset]);

  return {
    applications: dataRes.rows.map((row) => ({
      id: row.id,
      applicationId: row.application_id,
      sponsorId: row.sponsor_id,
      status: row.status,
      packageName: row.package_name,
      pledgedAmount: row.pledged_amount ? Number(row.pledged_amount) : 0,
      proposalMessage: row.proposal_message,
      rejectionReason: row.rejection_reason,
      reviewedBy: row.reviewed_by,
      reviewedAt: row.reviewed_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      reviewer: row.reviewed_by
        ? { id: row.reviewed_by, name: row.reviewer_name, email: row.reviewer_email }
        : null,
      pitch: {
        id: row.application_id,
        eventTitle: row.event_title,
        eventType: row.event_type,
        category: row.category,
        expectedDate: row.expected_date,
        location: row.location,
        fundingGoal: row.funding_goal ? Number(row.funding_goal) : 0,
        currency: row.currency,
        packages: row.packages,
      },
      sponsor: {
        id: row.sponsor_id,
        representative: row.sponsor_representative,
        email: row.sponsor_email,
        phone: row.company_phone || row.sponsor_phone,
        companyName: row.company_name || row.sponsor_representative,
        companyWebsite: row.company_website,
        industryCategory: row.industry_category,
        logo: row.sponsor_logo,
      },
      organizer: {
        name: row.organizer_name,
        organization: row.organizer_organization || row.organizer_name,
        email: row.organizer_email,
      },
    })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export async function getSponsorshipApplicationDetail(dealId: string) {
  const res = await query(
    `SELECT 
      sd.*,
      sa.event_title, sa.event_type, sa.category, sa.expected_date, sa.location,
      sa.expected_attendees, sa.target_audience, sa.funding_goal, sa.currency,
      sa.description AS pitch_description, sa.packages,
      sa.contact_name AS pitch_contact_name, sa.contact_email AS pitch_contact_email,
      sa.contact_phone AS pitch_contact_phone, sa.pitch_deck_url, sa.organizer_id,
      u_sponsor.full_name AS sponsor_representative, u_sponsor.email AS sponsor_email,
      u_sponsor.phone AS sponsor_phone, u_sponsor.company_name, u_sponsor.company_phone,
      u_sponsor.company_website, u_sponsor.bio AS company_description,
      u_sponsor.industry_category, u_sponsor.avatar_url AS sponsor_logo, u_sponsor.sponsor_preferences,
      u_org.full_name AS organizer_name, u_org.organization AS organizer_organization, u_org.email AS organizer_email,
      u_rev.full_name AS reviewer_name, u_rev.email AS reviewer_email
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     JOIN users u_sponsor ON sd.sponsor_id = u_sponsor.id
     JOIN users u_org ON sa.organizer_id = u_org.id
     LEFT JOIN users u_rev ON sd.reviewed_by = u_rev.id
     WHERE sd.id = $1 AND sd.deleted_at IS NULL`,
    [dealId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Sponsorship application not found.');
    err.statusCode = 404;
    throw err;
  }

  const row = res.rows[0];
  const historyRes = await query(
    `SELECT id, status, package_name, pledged_amount, proposal_message, rejection_reason, reviewed_at, created_at
     FROM sponsorship_deals
     WHERE application_id = $1 AND sponsor_id = $2 AND id != $3
     ORDER BY created_at DESC`,
    [row.application_id, row.sponsor_id, dealId]
  );

  return {
    id: row.id,
    applicationId: row.application_id,
    sponsorId: row.sponsor_id,
    status: row.status,
    packageName: row.package_name,
    pledgedAmount: row.pledged_amount ? Number(row.pledged_amount) : 0,
    proposalMessage: row.proposal_message,
    rejectionReason: row.rejection_reason,
    reviewedBy: row.reviewed_by,
    reviewedAt: row.reviewed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    reviewer: row.reviewed_by
      ? { id: row.reviewed_by, name: row.reviewer_name, email: row.reviewer_email }
      : null,
    pitch: {
      id: row.application_id,
      eventTitle: row.event_title,
      eventType: row.event_type,
      category: row.category,
      expectedDate: row.expected_date,
      location: row.location,
      expectedAttendees: row.expected_attendees,
      targetAudience: row.target_audience,
      fundingGoal: row.funding_goal ? Number(row.funding_goal) : 0,
      currency: row.currency,
      description: row.pitch_description,
      packages: row.packages,
      contactName: row.pitch_contact_name,
      contactEmail: row.pitch_contact_email,
      contactPhone: row.pitch_contact_phone,
      pitchDeckUrl: row.pitch_deck_url,
    },
    sponsor: {
      id: row.sponsor_id,
      representative: row.sponsor_representative,
      email: row.sponsor_email,
      phone: row.company_phone || row.sponsor_phone,
      companyName: row.company_name || row.sponsor_representative,
      companyWebsite: row.company_website,
      companyDescription: row.company_description,
      industryCategory: row.industry_category,
      logo: row.sponsor_logo,
      preferences: row.sponsor_preferences,
    },
    organizer: {
      id: row.organizer_id,
      name: row.organizer_name,
      organization: row.organizer_organization || row.organizer_name,
      email: row.organizer_email,
    },
    previousAttempts: historyRes.rows.map((h) => ({
      id: h.id,
      status: h.status,
      packageName: h.package_name,
      pledgedAmount: h.pledged_amount ? Number(h.pledged_amount) : 0,
      proposalMessage: h.proposal_message,
      rejectionReason: h.rejection_reason,
      reviewedAt: h.reviewed_at,
      createdAt: h.created_at,
    })),
  };
}
