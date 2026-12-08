import { query } from '../../config/db';
import { CacheService } from '../cache.service';
import { UserRole } from '../../types';
import { recordAuditLog } from './recycleBinTypes';

export async function permanentlyDeleteSponsorshipApp(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    'SELECT * FROM sponsorship_applications WHERE id = $1 AND deleted_at IS NOT NULL',
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Sponsorship pitch not found in Recycle Bin.');
    err.statusCode = 404;
    throw err;
  }
  const app = existing.rows[0];

  if (app.organizer_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized.');
    err.statusCode = 403;
    throw err;
  }

  await query('DELETE FROM sponsorship_applications WHERE id = $1', [entityId]);

  await CacheService.delPattern('sponsorship:explore*');
  await CacheService.delPattern(`sponsorship:organizer:${app.organizer_id}*`);

  await recordAuditLog({
    entityType: 'sponsorship_application',
    entityId,
    action: 'permanent_delete',
    performedBy: userId,
    entityTitle: app.event_title,
  });

  return {
    success: true,
    message: `Sponsorship pitch permanently deleted.`,
  };
}

export async function permanentlyDeleteSponsorshipDeal(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    'SELECT * FROM sponsorship_deals WHERE id = $1 AND deleted_at IS NOT NULL',
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Deal not found in Recycle Bin.');
    err.statusCode = 404;
    throw err;
  }
  const deal = existing.rows[0];

  if (deal.sponsor_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized.');
    err.statusCode = 403;
    throw err;
  }

  await query('DELETE FROM sponsorship_deals WHERE id = $1', [entityId]);

  await CacheService.delPattern(`sponsorship:deals:${deal.sponsor_id}*`);

  await recordAuditLog({
    entityType: 'sponsorship_deal',
    entityId,
    action: 'permanent_delete',
    performedBy: userId,
  });

  return {
    success: true,
    message: `Sponsorship deal permanently deleted.`,
  };
}

export async function permanentlyDeleteVendor(userId: string, role: UserRole, entityId: string) {
  const existing = await query(
    `SELECT ev.*, e.organizer_id FROM event_vendors ev 
     JOIN events e ON ev.event_id = e.id 
     WHERE ev.id = $1 AND ev.deleted_at IS NOT NULL`,
    [entityId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Exhibitor record not found in Recycle Bin.');
    err.statusCode = 404;
    throw err;
  }
  const vendor = existing.rows[0];

  if (vendor.user_id !== userId && vendor.organizer_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized.');
    err.statusCode = 403;
    throw err;
  }

  const payCheck = await query(
    `SELECT COUNT(*)::int AS settled_count FROM payments WHERE vendor_id = $1 AND status IN ('SETTLED', 'REFUNDED')`,
    [entityId]
  );
  if (Number(payCheck.rows[0]?.settled_count || 0) > 0) {
    const err: any = new Error(
      'Cannot permanently delete exhibitor booking: Settled or refunded booth payment exists and must be retained.'
    );
    err.statusCode = 400;
    throw err;
  }

  await query('DELETE FROM exhibitor_booth_visitors WHERE vendor_id = $1', [entityId]);
  await query('DELETE FROM event_vendors WHERE id = $1', [entityId]);

  await CacheService.delPattern(`exhibitors:public:${vendor.event_id}*`);

  await recordAuditLog({
    entityType: 'event_vendor',
    entityId,
    action: 'permanent_delete',
    performedBy: userId,
    entityTitle: vendor.business_name,
  });

  return {
    success: true,
    message: `Exhibitor booth record permanently deleted.`,
  };
}

export async function permanentlyDeleteReview(userId: string, role: UserRole, entityId: string) {
  const existing = await query('SELECT * FROM event_reviews WHERE id = $1 AND deleted_at IS NOT NULL', [entityId]);
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Review not found in Recycle Bin.');
    err.statusCode = 404;
    throw err;
  }
  const rev = existing.rows[0];

  if (rev.user_id !== userId && role !== 'admin') {
    const err: any = new Error('Unauthorized.');
    err.statusCode = 403;
    throw err;
  }

  await query('DELETE FROM event_reviews WHERE id = $1', [entityId]);

  await recordAuditLog({
    entityType: 'review',
    entityId,
    action: 'permanent_delete',
    performedBy: userId,
  });

  return {
    success: true,
    message: `Review permanently deleted.`,
  };
}
