import { getClient } from '../../config/db';
import { IEventVendor } from '../../types';
import { AuditService } from '../audit.service';
import {
  ensureExhibitorSchema,
  verifyEventOwnership,
  mapVendorRow,
  invalidateExhibitorCaches,
} from './exhibitorHelpers';

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  pending: ['confirmed', 'accepted_awaiting_payment', 'rejected', 'cancelled'],
  accepted_awaiting_payment: ['confirmed', 'rejected', 'cancelled'],
  confirmed: ['rejected', 'cancelled', 'pending'],
  rejected: ['confirmed', 'pending', 'accepted_awaiting_payment'],
  cancelled: ['confirmed', 'pending'],
};

export async function updateVendor(
  organizerId: string,
  eventId: string,
  vendorId: string,
  data: Partial<{
    businessName: string;
    category: string;
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    showcaseDescription: string;
    specialRequirements: string;
    spaceSqm: number;
    isPaid: boolean;
    pricePerSqm: number;
    totalFinalAmount: number;
    boothNumber: string;
    status: string;
    paymentStatus: string;
    rejectionReason: string;
    logoUrl: string;
    websiteUrl: string;
  }>,
  isAdmin: boolean = false
): Promise<IEventVendor> {
  await ensureExhibitorSchema();
  await verifyEventOwnership(organizerId, eventId, isAdmin);

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const vendorRes = await client.query(
      'SELECT * FROM event_vendors WHERE id = $1 AND event_id = $2 FOR UPDATE',
      [vendorId, eventId]
    );
    if (vendorRes.rows.length === 0) {
      const err: any = new Error('Vendor record not found.');
      err.statusCode = 404;
      throw err;
    }

    const current = vendorRes.rows[0];
    let targetStatus = data.status || current.status;
    if (data.status === 'confirmed' || data.status === 'accepted_awaiting_payment') {
      targetStatus = 'confirmed';
    } else if (data.status === 'rejected') {
      targetStatus = 'rejected';
    } else if (data.status) {
      targetStatus = data.status;
    }

    const newSpaceSqm = data.spaceSqm !== undefined ? Number(data.spaceSqm) : Number(current.space_sqm);

    if (targetStatus !== current.status) {
      const validNext = ALLOWED_TRANSITIONS[current.status] || [];
      if (!validNext.includes(targetStatus)) {
        const err: any = new Error(`Invalid status transition from '${current.status}' to '${targetStatus}'.`);
        err.statusCode = 400;
        throw err;
      }
    }

    const isBecomingCommitted = ['confirmed', 'accepted_awaiting_payment'].includes(targetStatus);
    const wasAlreadyCommitted = ['confirmed', 'accepted_awaiting_payment'].includes(current.status);

    if (isBecomingCommitted && (!wasAlreadyCommitted || newSpaceSqm > Number(current.space_sqm))) {
      const callRes = await client.query(
        'SELECT total_space_sqm, max_exhibitors FROM exhibitor_calls WHERE event_id = $1 FOR UPDATE',
        [eventId]
      );
      if (callRes.rows.length > 0) {
        const totalSpace = parseFloat(callRes.rows[0].total_space_sqm) || 0;
        const otherSpaceRes = await client.query(
          `SELECT COALESCE(SUM(space_sqm), 0)::float as other_space
           FROM event_vendors
           WHERE event_id = $1 AND id != $2 AND status IN ('confirmed', 'accepted_awaiting_payment')`,
          [eventId, vendorId]
        );
        const otherSpace = otherSpaceRes.rows[0]?.other_space || 0;
        if (totalSpace > 0 && otherSpace + newSpaceSqm > totalSpace) {
          const remainingForThis = Math.max(0, totalSpace - otherSpace);
          const err: any = new Error(
            `Cannot commit vendor. Space required (${newSpaceSqm} sqm) exceeds remaining available space (${remainingForThis} sqm).`
          );
          err.statusCode = 400;
          throw err;
        }

        if (!wasAlreadyCommitted) {
          const maxExhibitors = parseInt(callRes.rows[0].max_exhibitors, 10) || 0;
          if (maxExhibitors > 0) {
            const otherCountRes = await client.query(
              `SELECT COUNT(*)::int as count
               FROM event_vendors
               WHERE event_id = $1 AND id != $2 AND status IN ('confirmed', 'accepted_awaiting_payment')`,
              [eventId, vendorId]
            );
            const currentCount = otherCountRes.rows[0]?.count || 0;
            if (currentCount + 1 > maxExhibitors) {
              const err: any = new Error(
                `Cannot accept vendor. Maximum exhibitor limit (${maxExhibitors}) has been reached.`
              );
              err.statusCode = 400;
              throw err;
            }
          }
        }
      }
    }

    const updateSql = `
      UPDATE event_vendors SET
        business_name = COALESCE($1, business_name),
        category = COALESCE($2, category),
        contact_name = COALESCE($3, contact_name),
        contact_email = COALESCE($4, contact_email),
        contact_phone = COALESCE($5, contact_phone),
        showcase_description = COALESCE($6, showcase_description),
        special_requirements = COALESCE($7, special_requirements),
        space_sqm = COALESCE($8, space_sqm),
        is_paid = COALESCE($18, is_paid),
        pricing_mode = CASE WHEN $18 = false THEN 'free' ELSE pricing_mode END,
        organizer_price_per_sqm = CASE WHEN $18 = false THEN 0 ELSE COALESCE($16, organizer_price_per_sqm) END,
        total_organizer_amount = CASE
          WHEN $18 = false THEN 0
          WHEN pricing_mode = 'fixed' THEN total_organizer_amount
          WHEN ($8 IS NOT NULL OR $16 IS NOT NULL) THEN (ROUND((COALESCE($8, space_sqm) * COALESCE($16, organizer_price_per_sqm))::numeric, 2))
          ELSE total_organizer_amount
        END,
        total_cut_amount = CASE
          WHEN $18 = false THEN 0
          WHEN pricing_mode = 'fixed' THEN total_cut_amount
          WHEN ($8 IS NOT NULL OR $16 IS NOT NULL) THEN (ROUND(((COALESCE($8, space_sqm) * COALESCE($16, organizer_price_per_sqm)) * (sheeba_cut_percent / 100))::numeric, 2))
          ELSE total_cut_amount
        END,
        total_final_amount = CASE
          WHEN $18 = false THEN 0
          WHEN pricing_mode = 'fixed' THEN total_final_amount
          WHEN ($8 IS NOT NULL OR $16 IS NOT NULL) THEN (ROUND(((COALESCE($8, space_sqm) * COALESCE($16, organizer_price_per_sqm)) * (1 + sheeba_cut_percent / 100))::numeric, 2))
          ELSE total_final_amount
        END,
        booth_number = COALESCE($9, booth_number),
        status = COALESCE($10, status),
        rejection_reason = COALESCE($11, rejection_reason),
        logo_url = COALESCE($12, logo_url),
        website_url = COALESCE($13, website_url),
        payment_status = COALESCE($17, CASE
          WHEN $10 = 'confirmed' THEN 'paid'
          WHEN $10 = 'accepted_awaiting_payment' THEN 'unpaid'
          ELSE payment_status
        END),
        payment_reference = CASE
          WHEN $10 = 'confirmed' THEN COALESCE(payment_reference, 'DEAL_AGREED')
          ELSE payment_reference
        END,
        paid_at = CASE WHEN $10 = 'confirmed' THEN COALESCE(paid_at, NOW()) ELSE paid_at END,
        updated_at = NOW()
      WHERE id = $14 AND event_id = $15
      RETURNING *;
    `;

    const res = await client.query(updateSql, [
      data.businessName?.trim() ?? null,
      data.category?.trim() ?? null,
      data.contactName?.trim() ?? null,
      data.contactEmail?.trim()?.toLowerCase() ?? null,
      data.contactPhone?.trim() ?? null,
      data.showcaseDescription ?? null,
      data.specialRequirements ?? null,
      data.spaceSqm !== undefined ? Number(data.spaceSqm) : null,
      data.boothNumber?.trim() ?? null,
      targetStatus ?? null,
      data.rejectionReason ?? null,
      data.logoUrl ?? null,
      data.websiteUrl ?? null,
      vendorId,
      eventId,
      data.pricePerSqm !== undefined ? Number(data.pricePerSqm) : null,
      data.paymentStatus ?? null,
      data.isPaid !== undefined ? Boolean(data.isPaid) : null,
    ]);

    await client.query('COMMIT');

    if (targetStatus && targetStatus !== current.status) {
      await AuditService.logAction({
        action: `EXHIBITOR_APPLICATION_${targetStatus.toUpperCase()}`,
        category: 'ORGANIZER_SPONSOR',
        entityType: 'event_vendor',
        entityId: vendorId,
        entityTitle: current.business_name,
        performedBy: organizerId,
        details: `Booth application status changed from "${current.status}" to "${targetStatus}" for "${current.business_name}"`,
        metadata: { eventId, vendorId, oldStatus: current.status, newStatus: targetStatus },
      });
    }

    await invalidateExhibitorCaches(eventId, vendorRes.rows[0]?.user_id);
    return mapVendorRow(res.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
