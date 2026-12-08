import { query } from '../../config/db';
import { CacheService } from '../cache.service';
import { UserRole } from '../../types';
import { recordAuditLog } from './recycleBinTypes';

export async function restoreSponsorshipApp(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    'SELECT * FROM sponsorship_applications WHERE id = $1 AND deleted_at IS NOT NULL',
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Deleted sponsorship application not found.');
    err.statusCode = 404;
    throw err;
  }
  const app = existing.rows[0];

  if (app.organizer_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized to restore this sponsorship pitch.');
    err.statusCode = 403;
    throw err;
  }

  const res = await query(
    `UPDATE sponsorship_applications 
     SET deleted_at = NULL, deleted_by = NULL, updated_at = NOW() 
     WHERE id = $1 
     RETURNING *`,
    [entityId]
  );

  await CacheService.delPattern('sponsorship:explore*');
  await CacheService.delPattern(`sponsorship:organizer:${app.organizer_id}*`);
  await CacheService.delPattern('*http:*/api/sponsorship*');

  await recordAuditLog({
    entityType: 'sponsorship_application',
    entityId,
    action: 'restore',
    performedBy: userId,
    entityTitle: app.event_title,
  });

  return {
    success: true,
    message: `Sponsorship pitch "${app.event_title}" restored to active applications.`,
    restoredItem: res.rows[0],
  };
}

export async function restoreSponsorshipDeal(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    `SELECT sd.*, sa.event_title FROM sponsorship_deals sd 
      JOIN sponsorship_applications sa ON sd.application_id = sa.id 
      WHERE sd.id = $1 AND sd.deleted_at IS NOT NULL`,
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Deleted sponsorship deal not found.');
    err.statusCode = 404;
    throw err;
  }
  const deal = existing.rows[0];

  if (deal.sponsor_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized to restore this deal.');
    err.statusCode = 403;
    throw err;
  }

  const res = await query(
    `UPDATE sponsorship_deals 
      SET deleted_at = NULL, deleted_by = NULL, status = 'INTERESTED', updated_at = NOW() 
     WHERE id = $1 
     RETURNING *`,
    [entityId]
  );

  await CacheService.delPattern(`sponsorship:deals:${deal.sponsor_id}*`);
  await CacheService.delPattern(`sponsorship:app:${deal.application_id}*`);
  await CacheService.delPattern('*http:*/api/sponsorship*');

  await recordAuditLog({
    entityType: 'sponsorship_deal',
    entityId,
    action: 'restore',
    performedBy: userId,
    entityTitle: `Deal for ${deal.event_title}`,
  });

  return {
    success: true,
    message: `Sponsorship pledge for "${deal.event_title}" restored to your pipeline.`,
    restoredItem: res.rows[0],
  };
}

export async function restoreEventVendor(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    `SELECT ev.*, e.organizer_id, e.title AS event_title, e.deleted_at AS event_deleted_at 
     FROM event_vendors ev 
     JOIN events e ON ev.event_id = e.id 
     WHERE ev.id = $1 AND ev.deleted_at IS NOT NULL`,
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Deleted exhibitor record not found.');
    err.statusCode = 404;
    throw err;
  }
  const vendor = existing.rows[0];

  if (vendor.user_id !== userId && vendor.organizer_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized to restore this exhibitor record.');
    err.statusCode = 403;
    throw err;
  }

  if (vendor.event_deleted_at) {
    const err: any = new Error(
      `Cannot restore booth booking: The event "${vendor.event_title}" is in the Recycle Bin. Restore the event first.`
    );
    err.statusCode = 400;
    throw err;
  }

  const res = await query(
    `UPDATE event_vendors 
     SET deleted_at = NULL, deleted_by = NULL, updated_at = NOW() 
     WHERE id = $1 
     RETURNING *`,
    [entityId]
  );

  await CacheService.delPattern(`exhibitors:public:${vendor.event_id}*`);
  await CacheService.delPattern(`event:${vendor.event_id}*`);
  await CacheService.delPattern(`*http:*/api/exhibitors/events/${vendor.event_id}*`);

  await recordAuditLog({
    entityType: 'event_vendor',
    entityId,
    action: 'restore',
    performedBy: userId,
    entityTitle: vendor.business_name,
  });

  return {
    success: true,
    message: `Exhibitor booth for "${vendor.business_name}" restored successfully.`,
    restoredItem: res.rows[0],
  };
}

export async function restoreReview(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    `SELECT er.*, e.title AS event_title FROM event_reviews er 
     JOIN events e ON er.event_id = e.id 
     WHERE er.id = $1 AND er.deleted_at IS NOT NULL`,
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Deleted review not found.');
    err.statusCode = 404;
    throw err;
  }
  const rev = existing.rows[0];

  if (rev.user_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized. You can only restore your own reviews.');
    err.statusCode = 403;
    throw err;
  }

  const res = await query(
    `UPDATE event_reviews 
     SET deleted_at = NULL, deleted_by = NULL, updated_at = NOW() 
     WHERE id = $1 
     RETURNING *`,
    [entityId]
  );

  await CacheService.delPattern(`*http:*/api/reviews/event/${rev.event_id}*`);
  await CacheService.delPattern(`event:${rev.event_id}*`);

  await recordAuditLog({
    entityType: 'review',
    entityId,
    action: 'restore',
    performedBy: userId,
    entityTitle: `Review on ${rev.event_title}`,
  });

  return {
    success: true,
    message: `Review on "${rev.event_title}" restored successfully.`,
    restoredItem: res.rows[0],
  };
}
