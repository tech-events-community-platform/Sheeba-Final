import { query } from '../../config/db';
import { ISponsorshipDeal, SponsorshipDealStatus } from '../../types';
import { CacheService } from '../cache.service';

export async function expressInterestOrDecline(
  sponsorId: string,
  applicationId: string,
  status: SponsorshipDealStatus,
  data?: {
    package_name?: string;
    pledged_amount?: number;
    proposal_message?: string;
    sponsor_notes?: string;
  }
): Promise<ISponsorshipDeal> {
  const appRes = await query<{ id: string; organizer_id: string }>(
    'SELECT id, organizer_id FROM sponsorship_applications WHERE id = $1 AND deleted_at IS NULL',
    [applicationId]
  );
  if (!appRes.rowCount || appRes.rowCount === 0) {
    const err: any = new Error('Application does not exist.');
    err.statusCode = 404;
    throw err;
  }

  if (appRes.rows[0].organizer_id === sponsorId) {
    const err: any = new Error('Organizers cannot express sponsorship interest in their own pitches.');
    err.statusCode = 400;
    throw err;
  }

  const { package_name, pledged_amount, sponsor_notes, proposal_message } = data || {};

  const existingRes = await query(
    `SELECT id, status, package_name, pledged_amount, sponsor_notes
     FROM sponsorship_deals
     WHERE application_id = $1 AND sponsor_id = $2
     LIMIT 1`,
    [applicationId, sponsorId]
  );

  let deal: ISponsorshipDeal;

  if (existingRes.rowCount && existingRes.rowCount > 0) {
    const existingId = existingRes.rows[0].id;
    const updateRes = await query<ISponsorshipDeal>(
      `UPDATE sponsorship_deals
       SET status = $1,
           package_name = COALESCE($2, package_name),
           pledged_amount = COALESCE($3, pledged_amount),
           sponsor_notes = COALESCE($4, sponsor_notes),
           proposal_message = COALESCE($5, proposal_message),
           deleted_at = NULL,
           deleted_by = NULL,
           updated_at = NOW()
       WHERE id = $6
       RETURNING *`,
      [
        status,
        package_name || null,
        pledged_amount ? Number(pledged_amount) : null,
        sponsor_notes || null,
        proposal_message || null,
        existingId,
      ]
    );
    deal = updateRes.rows[0];
  } else {
    const insertRes = await query<ISponsorshipDeal>(
      `INSERT INTO sponsorship_deals (
        application_id, sponsor_id, status, package_name, pledged_amount,
        proposal_message, sponsor_notes, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      RETURNING *`,
      [
        applicationId,
        sponsorId,
        status,
        package_name || null,
        pledged_amount ? Number(pledged_amount) : null,
        proposal_message || null,
        sponsor_notes || null,
      ]
    );
    deal = insertRes.rows[0];
  }

  await CacheService.delPattern(`sponsorship:deals:${sponsorId}*`);
  await CacheService.delPattern(`sponsorship:app:${applicationId}*`);
  await CacheService.delPattern(`*http:*user:${sponsorId}*sponsorship*`);
  await CacheService.delPattern('*http:*/api/sponsorship/organizer*');

  return deal;
}

export async function updateDealStatus(
  dealId: string,
  sponsorId: string,
  status?: SponsorshipDealStatus,
  notes?: string,
  proposal_message?: string
): Promise<ISponsorshipDeal> {
  if (status !== undefined && status !== null) {
    if (!['INTERESTED', 'DECLINED'].includes(status)) {
      const err: any = new Error(
        `Sponsors cannot set deal status to '${status}'. Only 'INTERESTED' or 'DECLINED' are permitted.`
      );
      err.statusCode = 400;
      throw err;
    }
  }

  const res = await query<ISponsorshipDeal>(
    `UPDATE sponsorship_deals 
     SET status = COALESCE($1, status), 
         sponsor_notes = COALESCE($2, sponsor_notes), 
         proposal_message = COALESCE($3, proposal_message),
         updated_at = NOW()
     WHERE id = $4 AND sponsor_id = $5 AND deleted_at IS NULL
     RETURNING *`,
    [status || null, notes || null, proposal_message || null, dealId, sponsorId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Deal not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }

  const deal = res.rows[0];

  await CacheService.delPattern(`sponsorship:deals:${sponsorId}*`);
  await CacheService.delPattern(`sponsorship:app:${deal.application_id}*`);
  await CacheService.delPattern(`*http:*user:${sponsorId}*sponsorship*`);
  await CacheService.delPattern('*http:*/api/sponsorship/organizer*');

  return deal;
}
