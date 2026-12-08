import { query } from '../../config/db';
import { isAttendeeSharingAllowed, parseDealStatus } from './sponsorshipHelpers';

export async function getOrganizerMySponsors(organizerId: string): Promise<any[]> {
  try {
    const sql = `
      SELECT 
        sd.id AS deal_id, sd.application_id, sd.sponsor_id,
        sd.status AS raw_deal_status, sd.package_name, sd.pledged_amount,
        sd.sponsor_notes, sd.allow_attendee_sharing,
        sd.created_at AS interest_expressed_at, sd.updated_at AS deal_updated_at,
        sa.event_title, sa.event_type, sa.category, sa.expected_date, sa.location,
        sa.expected_attendees, sa.funding_goal, sa.currency, sa.status AS application_status,
        u.id AS sponsor_user_id, u.full_name AS sponsor_name, u.email AS sponsor_email,
        u.phone AS sponsor_phone, u.company_name AS sponsor_company_name,
        u.industry_category AS sponsor_industry, u.company_website AS sponsor_website,
        u.company_phone AS sponsor_company_phone, u.avatar_url AS sponsor_avatar,
        u.bio AS sponsor_bio
      FROM sponsorship_deals sd
      JOIN sponsorship_applications sa ON sd.application_id = sa.id
      JOIN users u ON sd.sponsor_id = u.id
      WHERE sa.organizer_id = $1 AND sd.sponsor_id != sa.organizer_id AND sd.deleted_at IS NULL AND sa.deleted_at IS NULL
      ORDER BY sd.updated_at DESC
    `;

    const res = await query(sql, [organizerId]);

    return res.rows.map((row: any) => ({
      deal_id: row.deal_id,
      application_id: row.application_id,
      sponsor_id: row.sponsor_id,
      deal_status: parseDealStatus(row.raw_deal_status, row.sponsor_notes),
      package_name: row.package_name || null,
      pledged_amount: row.pledged_amount ? Number(row.pledged_amount) : 0,
      sponsor_notes: row.sponsor_notes || null,
      allow_attendee_sharing: isAttendeeSharingAllowed(row),
      interest_expressed_at: row.interest_expressed_at,
      deal_updated_at: row.deal_updated_at,
      application: {
        id: row.application_id,
        event_title: row.event_title,
        event_type: row.event_type,
        category: row.category,
        expected_date: row.expected_date,
        location: row.location,
        expected_attendees: row.expected_attendees ? Number(row.expected_attendees) : 0,
        funding_goal: row.funding_goal ? Number(row.funding_goal) : 0,
        currency: row.currency || 'ETB',
        status: row.application_status,
      },
      sponsor: {
        id: row.sponsor_user_id,
        name: row.sponsor_company_name || row.sponsor_name,
        representative_name: row.sponsor_name,
        email: row.sponsor_email,
        phone: row.sponsor_company_phone || row.sponsor_phone,
        company_name: row.sponsor_company_name,
        industry_category: row.sponsor_industry,
        company_website: row.sponsor_website,
        company_phone: row.sponsor_company_phone,
        avatar_url: row.sponsor_avatar,
        bio: row.sponsor_bio,
      },
    }));
  } catch (err: any) {
    console.warn('Failed to retrieve organizer my-sponsors from database, returning safe fallback:', err?.message);
    return [];
  }
}

export async function getSponsorProfile(sponsorId: string): Promise<any> {
  const res = await query(
    `SELECT 
      id, full_name, email, company_name, industry_category,
      company_website, company_phone, avatar_url, bio, member_since, role
    FROM users
    WHERE id = $1 AND deleted_at IS NULL`,
    [sponsorId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Sponsor profile not found.');
    err.statusCode = 404;
    throw err;
  }

  const row = res.rows[0];
  return {
    id: row.id,
    name: row.company_name || row.full_name,
    representativeName: row.full_name,
    email: row.email,
    companyName: row.company_name || undefined,
    industryCategory: row.industry_category || undefined,
    website: row.company_website || undefined,
    phone: row.company_phone || undefined,
    avatarUrl: row.avatar_url || undefined,
    bio: row.bio || undefined,
    memberSince: row.member_since || 'August 2026',
  };
}
