import { query } from '../../config/db';
import { ISponsorshipDeal } from '../../types';
import { CacheService } from '../cache.service';
import { EmailService } from '../email.service';
import { AuditService } from '../audit.service';

export async function submitFormalApplication(
  sponsorId: string,
  data: {
    applicationId: string;
    package_name: string;
    pledged_amount: number;
    proposal_message: string;
    sponsor_notes?: string;
  }
): Promise<ISponsorshipDeal> {
  const { applicationId, package_name, pledged_amount, proposal_message, sponsor_notes } = data;

  const appRes = await query<{
    id: string;
    event_title: string;
    status: string;
    packages: any;
    organizer_id: string;
    is_taken_down?: boolean;
  }>(
    `SELECT id, event_title, status, packages, organizer_id, is_taken_down 
     FROM sponsorship_applications 
     WHERE id = $1 AND deleted_at IS NULL`,
    [applicationId]
  );

  if (!appRes.rowCount || appRes.rowCount === 0) {
    const err: any = new Error('Sponsorship pitch not found or has been deleted.');
    err.statusCode = 404;
    throw err;
  }

  const pitch = appRes.rows[0];
  if (pitch.organizer_id === sponsorId) {
    const err: any = new Error('Organizers cannot submit sponsorship applications to their own pitches.');
    err.statusCode = 400;
    throw err;
  }
  if (pitch.is_taken_down) {
    const err: any = new Error('This sponsorship pitch is currently suspended for administrative review and cannot accept applications.');
    err.statusCode = 403;
    err.code = 'PITCH_MODERATED';
    throw err;
  }
  if (pitch.status === 'CLOSED') {
    const err: any = new Error('This sponsorship pitch has been closed by the organizer.');
    err.statusCode = 400;
    throw err;
  }

  const sponsorRes = await query<{
    id: string;
    full_name: string;
    email: string;
    company_name: string;
    organization: string;
    approval_status: string;
    role: string;
  }>(
    `SELECT id, full_name, email, company_name, organization, approval_status, role 
     FROM users WHERE id = $1 AND deleted_at IS NULL`,
    [sponsorId]
  );

  if (!sponsorRes.rowCount || sponsorRes.rowCount === 0) {
    const err: any = new Error('Sponsor account not found.');
    err.statusCode = 404;
    throw err;
  }

  const sponsor = sponsorRes.rows[0];
  if (sponsor.approval_status !== 'approved' && sponsor.role?.toLowerCase() !== 'admin') {
    const err: any = new Error('Your sponsor account must be reviewed and approved by Sheeba Administration before applying.');
    err.statusCode = 403;
    throw err;
  }

  const activeRes = await query<ISponsorshipDeal>(
    `SELECT id, status FROM sponsorship_deals 
     WHERE application_id = $1 AND sponsor_id = $2 AND deleted_at IS NULL 
       AND status IN ('PENDING', 'APPROVED', 'INTERESTED')
     ORDER BY created_at DESC LIMIT 1`,
    [applicationId, sponsorId]
  );

  let deal: ISponsorshipDeal;

  if (activeRes.rowCount && activeRes.rowCount > 0) {
    const existing = activeRes.rows[0];
    if (existing.status === 'PENDING') {
      const err: any = new Error('You already have a sponsorship application pending review for this pitch.');
      err.statusCode = 409;
      throw err;
    }
    if (existing.status === 'APPROVED') {
      const err: any = new Error('Your sponsorship application for this pitch has already been approved.');
      err.statusCode = 409;
      throw err;
    }
    const updateRes = await query<ISponsorshipDeal>(
      `UPDATE sponsorship_deals 
       SET status = 'PENDING',
           package_name = $1,
           pledged_amount = $2,
           proposal_message = $3,
           sponsor_notes = COALESCE($4, sponsor_notes),
           updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [
        package_name.trim(),
        Number(pledged_amount),
        proposal_message.trim(),
        sponsor_notes ? sponsor_notes.trim() : null,
        existing.id,
      ]
    );
    deal = updateRes.rows[0];
  } else {
    try {
      const insertRes = await query<ISponsorshipDeal>(
        `INSERT INTO sponsorship_deals (
          application_id, sponsor_id, status, package_name, pledged_amount,
          proposal_message, sponsor_notes, created_at, updated_at
        ) VALUES ($1, $2, 'PENDING', $3, $4, $5, $6, NOW(), NOW())
        RETURNING *`,
        [
          applicationId,
          sponsorId,
          package_name.trim(),
          Number(pledged_amount),
          proposal_message.trim(),
          sponsor_notes ? sponsor_notes.trim() : null,
        ]
      );
      deal = insertRes.rows[0];
    } catch (dbErr: any) {
      if (dbErr.code === '23505') {
        const err: any = new Error('A concurrent application was already submitted for this pitch.');
        err.statusCode = 409;
        throw err;
      }
      throw dbErr;
    }
  }

  try {
    await EmailService.sendSponsorshipApplicationSubmittedEmail(
      sponsor.email,
      sponsor.full_name,
      sponsor.company_name || sponsor.organization || sponsor.full_name,
      pitch.event_title,
      deal.package_name,
      deal.pledged_amount ? Number(deal.pledged_amount) : undefined
    );
  } catch (emailErr) {
    console.warn('Failed to dispatch application submission email:', emailErr);
  }

  await CacheService.delPattern(`sponsorship:deals:${sponsorId}*`);
  await CacheService.delPattern(`sponsorship:app:${applicationId}*`);
  await CacheService.delPattern(`*http:*user:${sponsorId}*sponsorship*`);
  await CacheService.delPattern('*http:*/api/admin/sponsorship*');

  await AuditService.logAction({
    action: 'SPONSOR_PROPOSAL_SUBMITTED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'sponsorship_deal',
    entityId: deal.id,
    entityTitle: pitch.event_title,
    performedBy: sponsorId,
    performedByName: sponsor.full_name,
    performedByEmail: sponsor.email,
    details: `Proposal submitted for "${pitch.event_title}" (Package: ${deal.package_name}, Amount: ${deal.pledged_amount} ETB)`,
    metadata: { applicationId, packageName: deal.package_name, pledgedAmount: deal.pledged_amount },
  });

  return deal;
}
