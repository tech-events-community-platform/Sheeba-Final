import { query } from '../../config/db';
import { SponsorshipDealStatus } from '../../types';
import { parseDealStatus } from './sponsorshipHelpers';

export async function getSponsorDeals(
  sponsorId: string,
  statusFilter?: SponsorshipDealStatus
): Promise<any[]> {
  let sql = `
    SELECT 
      sd.*,
      sa.event_title, sa.event_type, sa.category, sa.expected_date, sa.location,
      sa.expected_attendees, sa.target_audience, sa.funding_goal, sa.currency,
      sa.description AS application_description, sa.packages,
      sa.contact_name, sa.contact_phone, sa.contact_email, sa.contact_telegram,
      sa.pitch_deck_url, sa.socials, sa.affiliations, sa.status AS application_status,
      u.organization AS organizer_organization,
      u.full_name AS organizer_name,
      u.avatar_url AS organizer_avatar
    FROM sponsorship_deals sd
    JOIN sponsorship_applications sa ON sd.application_id = sa.id
    LEFT JOIN users u ON sa.organizer_id = u.id
    WHERE sd.sponsor_id = $1 AND sd.deleted_at IS NULL
  `;

  const params: any[] = [sponsorId];

  if (statusFilter) {
    if (statusFilter === 'INTERESTED') {
      sql += ` AND (sd.status = 'INTERESTED' OR sd.status = 'DEAL_ACCEPTED' OR (sd.sponsor_notes IS NOT NULL AND sd.sponsor_notes LIKE '%[STATUS:DEAL_ACCEPTED]%'))`;
    } else if (statusFilter === 'DECLINED') {
      sql += ` AND (sd.status = 'DECLINED' OR sd.status = 'WITHDRAWN' OR (sd.sponsor_notes IS NOT NULL AND sd.sponsor_notes LIKE '%[STATUS:WITHDRAWN]%'))`;
    } else {
      sql += ` AND sd.status = $2`;
      params.push(statusFilter);
    }
  }

  sql += ` ORDER BY sd.created_at DESC, sd.updated_at DESC`;

  const res = await query(sql, params);
  return res.rows.map((row: any) => ({
    id: row.id,
    application_id: row.application_id,
    sponsor_id: row.sponsor_id,
    status: parseDealStatus(row.status, row.sponsor_notes),
    package_name: row.package_name,
    pledged_amount: row.pledged_amount ? Number(row.pledged_amount) : null,
    proposal_message: row.proposal_message,
    rejection_reason: row.rejection_reason,
    reviewed_by: row.reviewed_by,
    reviewed_at: row.reviewed_at,
    sponsor_notes: row.sponsor_notes,
    created_at: row.created_at,
    updated_at: row.updated_at,
    application: {
      id: row.application_id,
      event_title: row.event_title,
      event_type: row.event_type,
      category: row.category,
      expected_date: row.expected_date,
      location: row.location,
      expected_attendees: row.expected_attendees ? Number(row.expected_attendees) : 0,
      target_audience: row.target_audience,
      funding_goal: row.funding_goal ? Number(row.funding_goal) : 0,
      currency: row.currency,
      description: row.application_description,
      packages: row.packages,
      contact_name: row.contact_name,
      contact_phone: row.contact_phone,
      contact_email: row.contact_email,
      contact_telegram: row.contact_telegram,
      pitch_deck_url: row.pitch_deck_url,
      socials: row.socials,
      affiliations: row.affiliations,
      status: row.application_status,
      organizer_organization: row.organizer_organization,
      organizer_name: row.organizer_name,
      organizer_avatar: row.organizer_avatar,
    },
  }));
}

export async function getApprovedSponsorsForPitch(
  pitchId: string,
  organizerId: string,
  userRole?: string
): Promise<{ pitchTitle: string; approvedSponsors: any[] }> {
  const pitchRes = await query<{ id: string; event_title: string; organizer_id: string }>(
    `SELECT id, event_title, organizer_id 
     FROM sponsorship_applications 
     WHERE id = $1 AND deleted_at IS NULL`,
    [pitchId]
  );

  if (!pitchRes.rowCount || pitchRes.rowCount === 0) {
    const err: any = new Error('Sponsorship pitch not found.');
    err.statusCode = 404;
    throw err;
  }

  const pitch = pitchRes.rows[0];
  if (userRole?.toUpperCase() !== 'ADMIN' && pitch.organizer_id !== organizerId) {
    const err: any = new Error('You are not authorized to view sponsors for this pitch.');
    err.statusCode = 403;
    throw err;
  }

  const sponsorsRes = await query(
    `SELECT 
      sd.id AS deal_id, sd.package_name, sd.pledged_amount, sd.proposal_message,
      sd.reviewed_at, sd.created_at AS application_date,
      u.id AS sponsor_id, u.full_name AS representative_name, u.email AS contact_email,
      u.phone AS representative_phone, u.company_name, u.company_phone,
      u.company_website, u.bio AS company_description, u.avatar_url AS company_logo,
      u.industry_category
     FROM sponsorship_deals sd
     JOIN users u ON sd.sponsor_id = u.id
     WHERE sd.application_id = $1 
       AND sd.status = 'APPROVED' 
       AND sd.deleted_at IS NULL
     ORDER BY sd.reviewed_at DESC, sd.updated_at DESC`,
    [pitchId]
  );

  return {
    pitchTitle: pitch.event_title,
    approvedSponsors: sponsorsRes.rows.map((row) => ({
      dealId: row.deal_id,
      packageName: row.package_name,
      pledgedAmount: row.pledged_amount ? Number(row.pledged_amount) : 0,
      proposalMessage: row.proposal_message,
      reviewedAt: row.reviewed_at,
      applicationDate: row.application_date,
      sponsor: {
        id: row.sponsor_id,
        representativeName: row.representative_name,
        contactEmail: row.contact_email,
        phone: row.company_phone || row.representative_phone,
        companyName: row.company_name || row.representative_name,
        companyWebsite: row.company_website,
        companyDescription: row.company_description,
        companyLogo: row.company_logo,
        industryCategory: row.industry_category,
      },
    })),
  };
}
