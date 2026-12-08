import { query } from '../../config/db';
import { CacheService } from '../cache.service';

let schemaEnsured = false;

export async function ensureExhibitorSchema(): Promise<void> {
  if (schemaEnsured) return;
  try {
    await query(`
      ALTER TABLE exhibitor_calls ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT TRUE;
      ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT TRUE;
      ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
      ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS deleted_by UUID DEFAULT NULL;
      ALTER TABLE exhibitor_calls DROP CONSTRAINT IF EXISTS exhibitor_calls_pricing_mode_check;
      ALTER TABLE exhibitor_calls ADD CONSTRAINT exhibitor_calls_pricing_mode_check CHECK (pricing_mode IN ('per_sqm', 'fixed', 'free'));
      ALTER TABLE event_vendors DROP CONSTRAINT IF EXISTS event_vendors_pricing_mode_check;
      ALTER TABLE event_vendors ADD CONSTRAINT event_vendors_pricing_mode_check CHECK (pricing_mode IN ('per_sqm', 'fixed', 'free'));
      DROP INDEX IF EXISTS idx_event_vendors_active_user;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_event_vendors_active_user ON event_vendors (event_id, user_id) WHERE user_id IS NOT NULL AND status NOT IN ('rejected', 'cancelled') AND deleted_at IS NULL;
      DROP INDEX IF EXISTS idx_event_vendors_active_email;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_event_vendors_active_email ON event_vendors (event_id, LOWER(contact_email)) WHERE status NOT IN ('rejected', 'cancelled') AND deleted_at IS NULL;
    `);
    schemaEnsured = true;
  } catch (e) {
    console.warn('[ExhibitorService] Schema auto-ensure warning:', e);
  }
}

export async function verifyEventOwnership(
  organizerId: string,
  eventId: string,
  isAdmin: boolean = false
): Promise<any> {
  const res = await query('SELECT * FROM events WHERE id = $1', [eventId]);
  if (res.rows.length === 0) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }
  const event = res.rows[0];
  if (!isAdmin && event.organizer_id !== organizerId) {
    const err: any = new Error('Unauthorized. You do not own this event.');
    err.statusCode = 403;
    throw err;
  }
  return event;
}

export function mapVendorRow(row: any): any {
  if (!row) return row;
  return {
    ...row,
    id: row.id,
    eventId: row.event_id,
    exhibitorCallId: row.exhibitor_call_id,
    userId: row.user_id,
    source: row.source,
    businessName: row.business_name,
    category: row.category,
    contactName: row.contact_name,
    contactEmail: row.contact_email,
    contactPhone: row.contact_phone,
    showcaseDescription: row.showcase_description,
    specialRequirements: row.special_requirements,
    pricingMode: row.pricing_mode || 'per_sqm',
    isPaid: row.is_paid !== false && row.pricing_mode !== 'free',
    is_paid: row.is_paid !== false && row.pricing_mode !== 'free',
    spaceSqm: parseFloat(row.space_sqm) || 0,
    organizerPricePerSqm: parseFloat(row.organizer_price_per_sqm) || 0,
    sheebaCutPercent: parseFloat(row.sheeba_cut_percent) || 0,
    totalOrganizerAmount: parseFloat(row.total_organizer_amount) || 0,
    totalCutAmount: parseFloat(row.total_cut_amount) || 0,
    totalFinalAmount: parseFloat(row.total_final_amount) || 0,
    questionAnswers: row.question_answers || {},
    boothNumber: row.booth_number,
    status: row.status,
    rejectionReason: row.rejection_reason,
    paymentReference: row.payment_reference,
    paymentStatus: row.payment_status,
    paidAt: row.paid_at,
    logoUrl: row.logo_url,
    websiteUrl: row.website_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    eventTitle: row.event_title,
    eventDate: row.event_date,
    eventLocation: row.event_location,
    latestReceipt: row.latest_receipt || null,
  };
}

export async function invalidateExhibitorCaches(
  eventId: string,
  userId?: string | null,
  includeExplore = false
): Promise<void> {
  await CacheService.delPattern(`exhibitors:public:${eventId}*`);
  await CacheService.delPattern(`event:${eventId}*`);
  await CacheService.delPattern(`*http:*/api/exhibitors/events/${eventId}*`);
  await CacheService.delPattern('*http:*/api/exhibitors/*');
  await CacheService.delPattern(`*http:*/api/events/${eventId}*`);
  if (includeExplore) {
    await CacheService.delPattern('exhibitors:explore*');
    await CacheService.delPattern('*http:*/api/exhibitors/explore*');
  }
  if (userId) {
    await CacheService.delPattern(`*http:*user:${userId}*`);
  }
}
