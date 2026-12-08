import { query } from '../../config/db';
import { formatDeliverableRow } from './sponsorshipHelpers';

export async function saveDeliverable(sponsorId: string, payload: any): Promise<any> {
  const dealId = payload.deal_id || payload.dealId || null;
  const companyName = payload.company_name || payload.companyName || 'Corporate Partner';
  const website = payload.website || null;
  const tagline = payload.tagline || null;
  const primaryColor = payload.primary_color || payload.primaryColor || '#63474D';
  const secondaryColor = payload.secondary_color || payload.secondaryColor || '#FFA686';
  const mediaKitUrl = payload.media_kit_url || payload.mediaKitUrl || null;
  const bio = payload.bio || null;
  const boothPreference = payload.booth_preference || payload.boothPreference || null;
  const avRequirements = payload.av_requirements || payload.avRequirements || null;
  const ticketVouchersNeeded = payload.ticket_vouchers_needed || payload.ticketVouchersNeeded || null;
  const repName = payload.rep_name || payload.repName || 'Representative';
  const repTitle = payload.rep_title || payload.repTitle || 'Representative';
  const repPhone = payload.rep_phone || payload.repPhone || '';
  const repEmail = payload.rep_email || payload.repEmail || '';
  const status = payload.status || 'SUBMITTED';

  if (dealId) {
    const dealCheck = await query(
      'SELECT id, sponsor_id, status FROM sponsorship_deals WHERE id = $1 AND deleted_at IS NULL',
      [dealId]
    );
    if (!dealCheck.rowCount || dealCheck.rowCount === 0) {
      const err: any = new Error('Sponsorship deal not found.');
      err.statusCode = 404;
      throw err;
    }
    if (dealCheck.rows[0].sponsor_id !== sponsorId) {
      const err: any = new Error('You do not have permission to manage deliverables for this deal.');
      err.statusCode = 403;
      throw err;
    }

    const upsertRes = await query(
      `INSERT INTO sponsorship_deliverables (
        deal_id, sponsor_id, company_name, website, tagline, primary_color, secondary_color,
        media_kit_url, bio, booth_preference, av_requirements, ticket_vouchers_needed,
        rep_name, rep_title, rep_phone, rep_email, status, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, NOW())
      ON CONFLICT (deal_id) WHERE deal_id IS NOT NULL
      DO UPDATE SET
        company_name = EXCLUDED.company_name, website = EXCLUDED.website, tagline = EXCLUDED.tagline,
        primary_color = EXCLUDED.primary_color, secondary_color = EXCLUDED.secondary_color,
        media_kit_url = EXCLUDED.media_kit_url, bio = EXCLUDED.bio,
        booth_preference = EXCLUDED.booth_preference, av_requirements = EXCLUDED.av_requirements,
        ticket_vouchers_needed = EXCLUDED.ticket_vouchers_needed,
        rep_name = EXCLUDED.rep_name, rep_title = EXCLUDED.rep_title,
        rep_phone = EXCLUDED.rep_phone, rep_email = EXCLUDED.rep_email,
        status = EXCLUDED.status, updated_at = NOW()
      RETURNING *`,
      [
        dealId, sponsorId, companyName, website, tagline, primaryColor, secondaryColor,
        mediaKitUrl, bio, boothPreference, avRequirements, ticketVouchersNeeded,
        repName, repTitle, repPhone, repEmail, status,
      ]
    );
    return formatDeliverableRow(upsertRes.rows[0]);
  }

  const defaultRes = await query(
    `INSERT INTO sponsorship_deliverables (
      deal_id, sponsor_id, company_name, website, tagline, primary_color, secondary_color,
      media_kit_url, bio, booth_preference, av_requirements, ticket_vouchers_needed,
      rep_name, rep_title, rep_phone, rep_email, status, updated_at
    ) VALUES (NULL, $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, NOW())
    ON CONFLICT (sponsor_id) WHERE deal_id IS NULL
    DO UPDATE SET
      company_name = EXCLUDED.company_name, website = EXCLUDED.website, tagline = EXCLUDED.tagline,
      primary_color = EXCLUDED.primary_color, secondary_color = EXCLUDED.secondary_color,
      media_kit_url = EXCLUDED.media_kit_url, bio = EXCLUDED.bio,
      booth_preference = EXCLUDED.booth_preference, av_requirements = EXCLUDED.av_requirements,
      ticket_vouchers_needed = EXCLUDED.ticket_vouchers_needed,
      rep_name = EXCLUDED.rep_name, rep_title = EXCLUDED.rep_title,
      rep_phone = EXCLUDED.rep_phone, rep_email = EXCLUDED.rep_email,
      status = EXCLUDED.status, updated_at = NOW()
    RETURNING *`,
    [
      sponsorId, companyName, website, tagline, primaryColor, secondaryColor,
      mediaKitUrl, bio, boothPreference, avRequirements, ticketVouchersNeeded,
      repName, repTitle, repPhone, repEmail, status,
    ]
  );
  return formatDeliverableRow(defaultRes.rows[0]);
}

export async function getDeliverablesForSponsor(sponsorId: string): Promise<any[]> {
  const res = await query(
    `SELECT 
      d.*, sd.package_name, sd.status AS deal_status, sa.event_title AS pitch_title
     FROM sponsorship_deliverables d
     LEFT JOIN sponsorship_deals sd ON d.deal_id = sd.id
     LEFT JOIN sponsorship_applications sa ON sd.application_id = sa.id
     WHERE d.sponsor_id = $1
     ORDER BY (d.deal_id IS NULL) DESC, d.created_at DESC`,
    [sponsorId]
  );
  return res.rows.map((r) => ({
    ...formatDeliverableRow(r),
    packageName: r.package_name,
    dealStatus: r.deal_status,
    pitchTitle: r.pitch_title,
  }));
}

export async function getDeliverableForDeal(
  dealId: string,
  userId: string,
  userRole: string
): Promise<any> {
  const dealRes = await query(
    `SELECT sd.id, sd.sponsor_id, sd.status, sa.organizer_id, sa.event_title
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     WHERE sd.id = $1 AND sd.deleted_at IS NULL`,
    [dealId]
  );

  if (!dealRes.rowCount || dealRes.rowCount === 0) {
    const err: any = new Error('Sponsorship deal not found.');
    err.statusCode = 404;
    throw err;
  }

  const deal = dealRes.rows[0];
  const roleUpper = userRole.toUpperCase();

  if (roleUpper === 'SPONSOR') {
    if (deal.sponsor_id !== userId) {
      const err: any = new Error('You do not have permission to view deliverables for this deal.');
      err.statusCode = 403;
      throw err;
    }
  } else if (roleUpper === 'ORGANIZER') {
    if (deal.organizer_id !== userId || deal.status !== 'APPROVED') {
      const err: any = new Error('Only approved sponsors deliverables can be accessed by the organizer.');
      err.statusCode = 403;
      throw err;
    }
  } else if (roleUpper !== 'ADMIN') {
    const err: any = new Error('Unauthorized.');
    err.statusCode = 403;
    throw err;
  }

  const delRes = await query('SELECT * FROM sponsorship_deliverables WHERE deal_id = $1', [dealId]);
  if (delRes.rowCount && delRes.rowCount > 0) {
    return formatDeliverableRow(delRes.rows[0]);
  }

  const fallbackRes = await query(
    'SELECT * FROM sponsorship_deliverables WHERE sponsor_id = $1 AND deal_id IS NULL',
    [deal.sponsor_id]
  );
  if (fallbackRes.rowCount && fallbackRes.rowCount > 0) {
    return { ...formatDeliverableRow(fallbackRes.rows[0]), isDefaultTemplate: true };
  }

  return null;
}

export async function deleteDeliverable(deliverableId: string, sponsorId: string): Promise<boolean> {
  const res = await query(
    'DELETE FROM sponsorship_deliverables WHERE id = $1 AND sponsor_id = $2 RETURNING id',
    [deliverableId, sponsorId]
  );
  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Deliverable not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }
  return true;
}
