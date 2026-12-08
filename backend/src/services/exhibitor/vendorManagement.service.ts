import { query } from '../../config/db';
import { IEventVendor } from '../../types';
import { RecycleBinService } from '../recycleBin.service';
import {
  ensureExhibitorSchema,
  verifyEventOwnership,
  mapVendorRow,
  invalidateExhibitorCaches,
} from './exhibitorHelpers';

export async function getEventVendors(
  organizerId: string,
  eventId: string,
  filters?: { search?: string; source?: string; status?: string },
  isAdmin: boolean = false
): Promise<{ vendors: IEventVendor[]; totalCount: number; confirmedCount: number; pendingCount: number }> {
  await ensureExhibitorSchema();
  await verifyEventOwnership(organizerId, eventId, isAdmin);

  let sql = `
    SELECT v.*,
      COALESCE(u.company_name, u.organization, v.business_name) as business_name,
      COALESCE(u.industry_category, v.category) as category,
      COALESCE(u.full_name, v.contact_name) as contact_name,
      COALESCE(u.email, v.contact_email) as contact_email,
      COALESCE(u.company_phone, u.phone, v.contact_phone) as contact_phone,
      COALESCE(u.company_website, v.website_url) as website_url,
      COALESCE(v.logo_url, u.avatar_url) as logo_url,
      e.title as event_title, e.event_date, e.location as event_location,
      (
        SELECT json_build_object(
          'id', p.id, 'transactionId', p.transaction_id, 'status', p.status,
          'screenshotUrl', p.screenshot_url, 'failureReason', p.failure_reason,
          'paymentMethod', p.payment_method, 'verifiedAt', p.verified_at, 'createdAt', p.created_at,
          'transactionReference', (p.provider_response->>'transactionReference'),
          'notes', (p.provider_response->>'notes')
        )
        FROM payments p
        WHERE p.vendor_id = v.id AND p.payment_type = 'exhibitor_booth'
        ORDER BY p.created_at DESC LIMIT 1
      ) as latest_receipt
    FROM event_vendors v
    JOIN events e ON e.id = v.event_id
    LEFT JOIN users u ON u.id = v.user_id
    WHERE v.event_id = $1 AND v.deleted_at IS NULL
  `;
  const params: any[] = [eventId];
  let paramIndex = 2;

  if (filters?.source && filters.source !== 'all') {
    sql += ` AND v.source = $${paramIndex++}`;
    params.push(filters.source);
  }
  if (filters?.status && filters.status !== 'all') {
    sql += ` AND v.status = $${paramIndex++}`;
    params.push(filters.status);
  }
  if (filters?.search && filters.search.trim().length > 0) {
    const q = `%${filters.search.trim()}%`;
    sql += ` AND (
      COALESCE(u.company_name, u.organization, v.business_name) ILIKE $${paramIndex}
      OR COALESCE(u.full_name, v.contact_name) ILIKE $${paramIndex}
      OR COALESCE(u.email, v.contact_email) ILIKE $${paramIndex}
      OR v.booth_number ILIKE $${paramIndex}
    )`;
    params.push(q);
    paramIndex++;
  }

  sql += ` ORDER BY v.created_at DESC`;
  const res = await query(sql, params);

  const countRes = await query(
    `SELECT 
       COUNT(*)::int as total,
       COUNT(*) FILTER (WHERE status = 'confirmed')::int as confirmed,
       COUNT(*) FILTER (WHERE status = 'pending')::int as pending
     FROM event_vendors 
     WHERE event_id = $1 AND deleted_at IS NULL`,
    [eventId]
  );

  return {
    vendors: res.rows.map(mapVendorRow),
    totalCount: countRes.rows[0]?.total || 0,
    confirmedCount: countRes.rows[0]?.confirmed || 0,
    pendingCount: countRes.rows[0]?.pending || 0,
  };
}

export async function addManualVendor(
  organizerId: string,
  eventId: string,
  data: {
    businessName: string;
    category?: string | null;
    contactName: string;
    contactEmail: string;
    contactPhone?: string | null;
    showcaseDescription?: string | null;
    specialRequirements?: string | null;
    spaceSqm: number;
    isPaid?: boolean;
    boothNumber?: string | null;
    source?: 'manual' | 'sponsorship';
    logoUrl?: string | null;
    websiteUrl?: string | null;
  },
  isAdmin: boolean = false
): Promise<IEventVendor> {
  await ensureExhibitorSchema();
  await verifyEventOwnership(organizerId, eventId, isAdmin);

  const callRes = await query('SELECT id FROM exhibitor_calls WHERE event_id = $1', [eventId]);
  const callId = callRes.rows[0]?.id || null;
  const isPaid = data.isPaid !== undefined ? Boolean(data.isPaid) : false;

  const res = await query(
    `INSERT INTO event_vendors (
      event_id, exhibitor_call_id, source, business_name, category,
      contact_name, contact_email, contact_phone, showcase_description, special_requirements,
      space_sqm, organizer_price_per_sqm, sheeba_cut_percent,
      total_organizer_amount, total_cut_amount, total_final_amount,
      booth_number, status, payment_status, is_paid, logo_url, website_url, paid_at
    ) VALUES (
      $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
      $11, 0, 0, 0, 0, 0, $12, 'confirmed', 'paid', $13, $14, $15, NOW()
    ) RETURNING *`,
    [
      eventId,
      callId,
      data.source || 'manual',
      data.businessName.trim(),
      data.category?.trim() || null,
      data.contactName.trim(),
      data.contactEmail.trim().toLowerCase(),
      data.contactPhone?.trim() || null,
      data.showcaseDescription || null,
      data.specialRequirements?.trim() || null,
      data.spaceSqm || 1,
      data.boothNumber?.trim() || null,
      isPaid,
      data.logoUrl || null,
      data.websiteUrl || null,
    ]
  );

  await invalidateExhibitorCaches(eventId);
  return mapVendorRow(res.rows[0]);
}

export async function deleteVendor(
  organizerId: string,
  eventId: string,
  vendorId: string,
  isAdmin: boolean = false
): Promise<void> {
  await verifyEventOwnership(organizerId, eventId, isAdmin);

  const vendorRes = await query('SELECT user_id, business_name FROM event_vendors WHERE id = $1 AND event_id = $2', [
    vendorId,
    eventId,
  ]);
  if (vendorRes.rows.length === 0) {
    const err: any = new Error('Vendor record not found.');
    err.statusCode = 404;
    throw err;
  }
  const vendorUserId = vendorRes.rows[0].user_id;
  const businessName = vendorRes.rows[0].business_name;

  await query(
    `UPDATE event_vendors SET deleted_at = NOW(), deleted_by = $1, status = 'cancelled' WHERE id = $2 AND event_id = $3`,
    [organizerId, vendorId, eventId]
  );

  await RecycleBinService.recordAuditLog({
    entityType: 'event_vendor',
    entityId: vendorId,
    action: 'soft_delete',
    performedBy: organizerId,
    entityTitle: businessName,
    metadata: { eventId, vendorUserId },
  });

  await invalidateExhibitorCaches(eventId, vendorUserId);
}
