import { query } from '../../config/db';
import { EmailService } from '../email.service';
import { CacheService } from '../cache.service';

export async function approveSponsorshipApplication(dealId: string, adminId: string, notes?: string) {
  const updateRes = await query(
    `UPDATE sponsorship_deals 
     SET status = 'APPROVED',
         reviewed_by = $1,
         reviewed_at = NOW(),
         sponsor_notes = COALESCE($2, sponsor_notes),
         updated_at = NOW()
     WHERE id = $3 AND status = 'PENDING' AND deleted_at IS NULL
     RETURNING *`,
    [adminId, notes || null, dealId]
  );

  if (!updateRes.rowCount || updateRes.rowCount === 0) {
    const checkRes = await query('SELECT id, status, deleted_at FROM sponsorship_deals WHERE id = $1', [dealId]);
    if (!checkRes.rowCount || checkRes.rowCount === 0 || checkRes.rows[0].deleted_at) {
      const err: any = new Error('Sponsorship application not found.');
      err.statusCode = 404;
      throw err;
    }
    const currentStatus = checkRes.rows[0].status;
    const err: any = new Error(
      `Application cannot be approved. It has already been reviewed (current status: ${currentStatus}).`
    );
    err.statusCode = 409;
    throw err;
  }

  const deal = updateRes.rows[0];
  const metaRes = await query(
    `SELECT 
      sa.event_title,
      u_sponsor.email AS sponsor_email,
      u_sponsor.full_name AS sponsor_name,
      u_sponsor.company_name,
      u_sponsor.phone AS sponsor_phone,
      u_sponsor.company_phone,
      u_org.email AS organizer_email,
      u_org.full_name AS organizer_name,
      u_org.organization AS organizer_organization
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     JOIN users u_sponsor ON sd.sponsor_id = u_sponsor.id
     JOIN users u_org ON sa.organizer_id = u_org.id
     WHERE sd.id = $1`,
    [dealId]
  );

  if (metaRes.rowCount && metaRes.rowCount > 0) {
    const meta = metaRes.rows[0];
    try {
      await EmailService.sendSponsorshipApplicationApprovedEmail(
        meta.sponsor_email,
        meta.sponsor_name,
        meta.company_name || meta.sponsor_name,
        meta.event_title,
        deal.package_name,
        deal.pledged_amount ? Number(deal.pledged_amount) : undefined,
        meta.organizer_name,
        meta.organizer_organization
      );
    } catch (err) {
      console.warn('Failed to send sponsor application approval email:', err);
    }

    try {
      await EmailService.sendOrganizerSponsorApprovedNotificationEmail(
        meta.organizer_email,
        meta.organizer_name,
        meta.event_title,
        meta.company_name || meta.sponsor_name,
        meta.sponsor_name,
        meta.sponsor_email,
        meta.company_phone || meta.sponsor_phone,
        deal.package_name,
        deal.pledged_amount ? Number(deal.pledged_amount) : undefined,
        deal.proposal_message
      );
    } catch (err) {
      console.warn('Failed to send organizer sponsor notification email:', err);
    }
  }

  await CacheService.delPattern('sponsorship:*');
  await CacheService.delPattern('admin:sponsorship*');
  return deal;
}

export async function rejectSponsorshipApplication(dealId: string, adminId: string, rejectionReason: string) {
  if (!rejectionReason || !rejectionReason.trim() || rejectionReason.trim().length < 5) {
    const err: any = new Error('A rejection reason of at least 5 characters is required.');
    err.statusCode = 400;
    throw err;
  }

  const updateRes = await query(
    `UPDATE sponsorship_deals 
     SET status = 'REJECTED',
         rejection_reason = $1,
         reviewed_by = $2,
         reviewed_at = NOW(),
         updated_at = NOW()
     WHERE id = $3 AND status = 'PENDING' AND deleted_at IS NULL
     RETURNING *`,
    [rejectionReason.trim(), adminId, dealId]
  );

  if (!updateRes.rowCount || updateRes.rowCount === 0) {
    const checkRes = await query('SELECT id, status, deleted_at FROM sponsorship_deals WHERE id = $1', [dealId]);
    if (!checkRes.rowCount || checkRes.rowCount === 0 || checkRes.rows[0].deleted_at) {
      const err: any = new Error('Sponsorship application not found.');
      err.statusCode = 404;
      throw err;
    }
    const currentStatus = checkRes.rows[0].status;
    const err: any = new Error(
      `Application cannot be rejected. It has already been reviewed (current status: ${currentStatus}).`
    );
    err.statusCode = 409;
    throw err;
  }

  const deal = updateRes.rows[0];
  const metaRes = await query(
    `SELECT 
      sa.event_title,
      u_sponsor.email AS sponsor_email,
      u_sponsor.full_name AS sponsor_name,
      u_sponsor.company_name
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     JOIN users u_sponsor ON sd.sponsor_id = u_sponsor.id
     WHERE sd.id = $1`,
    [dealId]
  );

  if (metaRes.rowCount && metaRes.rowCount > 0) {
    const meta = metaRes.rows[0];
    try {
      await EmailService.sendSponsorshipApplicationRejectedEmail(
        meta.sponsor_email,
        meta.sponsor_name,
        meta.company_name || meta.sponsor_name,
        meta.event_title,
        deal.package_name,
        rejectionReason.trim()
      );
    } catch (err) {
      console.warn('Failed to send sponsor application rejection email:', err);
    }
  }

  await CacheService.delPattern('sponsorship:*');
  await CacheService.delPattern('admin:sponsorship*');
  return deal;
}
