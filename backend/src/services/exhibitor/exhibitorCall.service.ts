import { query } from '../../config/db';
import { IExhibitorCall, ExhibitorPricingMode, RegistrationQuestion, IExhibitorPaymentConfig } from '../../types';
import { ensureExhibitorSchema, verifyEventOwnership, invalidateExhibitorCaches } from './exhibitorHelpers';

function buildDefaultExhibitorCall(
  eventId: string,
  confirmedCount: number,
  totalSpaceAllocated: number
): IExhibitorCall & { stats: { confirmedCount: number; totalSpaceAllocated: number; totalSpaceRemaining: number } } {
  return {
    id: '',
    event_id: eventId,
    eventId,
    is_enabled: false,
    isEnabled: false,
    is_paid: false,
    isPaid: false,
    status: 'draft',
    description: '',
    pricing_mode: 'per_sqm',
    pricingMode: 'per_sqm',
    total_space_sqm: 0,
    totalSpaceSqm: 0,
    price_per_sqm: 0,
    pricePerSqm: 0,
    fixed_fee: 0,
    fixedFee: 0,
    sheeba_cut_percent: 30,
    sheebaCutPercent: 30,
    max_exhibitors: 10,
    maxExhibitors: 10,
    specifications: '',
    custom_questions: [],
    customQuestions: [],
    payment_config: {},
    paymentConfig: {},
    application_deadline: undefined,
    applicationDeadline: undefined,
    has_booth_numbers: false,
    hasBoothNumbers: false,
    has_vendor_checkin: false,
    hasVendorCheckin: false,
    created_at: new Date(),
    createdAt: new Date(),
    updated_at: new Date(),
    updatedAt: new Date(),
    stats: { confirmedCount, totalSpaceAllocated, totalSpaceRemaining: 0 },
  };
}

export async function getExhibitorCall(
  eventId: string
): Promise<IExhibitorCall & { stats: { confirmedCount: number; totalSpaceAllocated: number; totalSpaceRemaining: number } }> {
  await ensureExhibitorSchema();
  const res = await query(
    `SELECT ec.*, e.title as event_title, e.event_date, e.location as event_location, e.event_type
     FROM exhibitor_calls ec
     JOIN events e ON e.id = ec.event_id
     WHERE ec.event_id = $1`,
    [eventId]
  );

  const statsRes = await query(
    `SELECT 
       COUNT(*) FILTER (WHERE status = 'confirmed')::int as confirmed_count,
       COALESCE(SUM(space_sqm) FILTER (WHERE status = 'confirmed'), 0)::float as space_allocated
     FROM event_vendors 
     WHERE event_id = $1 AND deleted_at IS NULL`,
    [eventId]
  );

  const confirmedCount = statsRes.rows[0]?.confirmed_count || 0;
  const totalSpaceAllocated = statsRes.rows[0]?.space_allocated || 0;

  if (res.rows.length === 0) {
    return buildDefaultExhibitorCall(eventId, confirmedCount, totalSpaceAllocated);
  }

  const row = res.rows[0];
  const totalSpaceSqm = parseFloat(row.total_space_sqm) || 0;
  const pricePerSqm = parseFloat(row.price_per_sqm) || 0;
  const fixedFee = parseFloat(row.fixed_fee) || 0;
  const sheebaCutPercent = parseFloat(row.sheeba_cut_percent) || 30;
  const maxExhibitors = parseInt(row.max_exhibitors, 10) || 10;
  const remainingSpace = Math.max(0, totalSpaceSqm - totalSpaceAllocated);
  const isEnabled = !!row.is_enabled;
  const pricingMode: ExhibitorPricingMode = row.pricing_mode || 'per_sqm';
  const isPaid = row.is_paid !== false && pricingMode !== 'free';
  const hasBoothNumbers = !!row.has_booth_numbers;
  const hasVendorCheckin = !!row.has_vendor_checkin;
  const customQuestions = row.custom_questions || [];
  const paymentConfig = row.payment_config || {};

  return {
    id: row.id,
    event_id: row.event_id,
    eventId: row.event_id,
    is_enabled: isEnabled,
    isEnabled,
    is_paid: isPaid,
    isPaid,
    status: row.status,
    description: row.description,
    pricing_mode: pricingMode,
    pricingMode,
    total_space_sqm: totalSpaceSqm,
    totalSpaceSqm,
    price_per_sqm: pricePerSqm,
    pricePerSqm,
    fixed_fee: fixedFee,
    fixedFee,
    sheeba_cut_percent: sheebaCutPercent,
    sheebaCutPercent,
    max_exhibitors: maxExhibitors,
    maxExhibitors,
    specifications: row.specifications,
    custom_questions: customQuestions,
    customQuestions,
    payment_config: paymentConfig,
    paymentConfig,
    application_deadline: row.application_deadline,
    applicationDeadline: row.application_deadline,
    has_booth_numbers: hasBoothNumbers,
    hasBoothNumbers,
    has_vendor_checkin: hasVendorCheckin,
    hasVendorCheckin,
    created_at: row.created_at,
    createdAt: row.created_at,
    updated_at: row.updated_at,
    updatedAt: row.updated_at,
    event_title: row.event_title,
    eventTitle: row.event_title,
    event_date: row.event_date,
    eventDate: row.event_date,
    event_location: row.event_location,
    eventLocation: row.event_location,
    stats: {
      confirmedCount,
      totalSpaceAllocated,
      totalSpaceRemaining: remainingSpace,
    },
  };
}

export async function upsertExhibitorCall(
  organizerId: string,
  eventId: string,
  data: {
    isEnabled: boolean;
    isPaid?: boolean;
    status?: 'draft' | 'open' | 'closed';
    description?: string | null;
    pricingMode?: ExhibitorPricingMode;
    totalSpaceSqm: number;
    pricePerSqm: number;
    fixedFee?: number;
    sheebaCutPercent?: number;
    maxExhibitors?: number;
    specifications?: string | null;
    customQuestions?: RegistrationQuestion[];
    paymentConfig?: IExhibitorPaymentConfig;
    applicationDeadline?: string | null;
    hasBoothNumbers?: boolean;
    hasVendorCheckin?: boolean;
  },
  isAdmin: boolean = false
): Promise<IExhibitorCall & { stats: { confirmedCount: number; totalSpaceAllocated: number; totalSpaceRemaining: number } }> {
  await ensureExhibitorSchema();
  await verifyEventOwnership(organizerId, eventId, isAdmin);

  const isEnabled = Boolean(data.isEnabled);
  const isPaid =
    data.isPaid !== undefined
      ? Boolean(data.isPaid)
      : (data as any).is_paid !== undefined
      ? Boolean((data as any).is_paid)
      : data.pricingMode !== 'free';
  let status = data.status || (isEnabled ? 'open' : 'draft');
  if (isEnabled && status === 'draft') status = 'open';

  const pricingMode: ExhibitorPricingMode = isPaid ? data.pricingMode || 'per_sqm' : 'free';
  const pricePerSqm = isPaid ? Number(data.pricePerSqm) || 0 : 0;
  const fixedFee = isPaid && data.fixedFee !== undefined ? Number(data.fixedFee) : 0;
  const customQuestionsJson = JSON.stringify(data.customQuestions || []);
  const paymentConfigJson = JSON.stringify(isPaid ? data.paymentConfig || {} : {});
  const sheebaCutPercent = data.sheebaCutPercent ?? 30.0;
  const maxExhibitors = data.maxExhibitors ?? 10;
  const hasBoothNumbers = !!data.hasBoothNumbers;
  const hasVendorCheckin = !!data.hasVendorCheckin;
  const applicationDeadline = data.applicationDeadline ? new Date(data.applicationDeadline) : null;

  await query(
    `INSERT INTO exhibitor_calls (
      event_id, is_enabled, is_paid, status, description, pricing_mode,
      total_space_sqm, price_per_sqm, fixed_fee, sheeba_cut_percent,
      max_exhibitors, specifications, custom_questions, payment_config,
      application_deadline, has_booth_numbers, has_vendor_checkin, updated_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13::jsonb, $14::jsonb, $15, $16, $17, NOW())
    ON CONFLICT (event_id) DO UPDATE SET
      is_enabled = EXCLUDED.is_enabled, is_paid = EXCLUDED.is_paid, status = EXCLUDED.status,
      description = EXCLUDED.description, pricing_mode = EXCLUDED.pricing_mode,
      total_space_sqm = EXCLUDED.total_space_sqm, price_per_sqm = EXCLUDED.price_per_sqm,
      fixed_fee = EXCLUDED.fixed_fee, sheeba_cut_percent = EXCLUDED.sheeba_cut_percent,
      max_exhibitors = EXCLUDED.max_exhibitors, specifications = EXCLUDED.specifications,
      custom_questions = EXCLUDED.custom_questions, payment_config = EXCLUDED.payment_config,
      application_deadline = EXCLUDED.application_deadline, has_booth_numbers = EXCLUDED.has_booth_numbers,
      has_vendor_checkin = EXCLUDED.has_vendor_checkin, updated_at = NOW()
    RETURNING *`,
    [
      eventId,
      data.isEnabled,
      isPaid,
      status,
      data.description || null,
      pricingMode,
      data.totalSpaceSqm,
      pricePerSqm,
      fixedFee,
      sheebaCutPercent,
      maxExhibitors,
      data.specifications || null,
      customQuestionsJson,
      paymentConfigJson,
      applicationDeadline,
      hasBoothNumbers,
      hasVendorCheckin,
    ]
  );

  try {
    if (!isPaid) {
      await query(
        `UPDATE event_vendors SET is_paid = false, pricing_mode = 'free', organizer_price_per_sqm = 0,
           total_organizer_amount = 0, total_cut_amount = 0, total_final_amount = 0, updated_at = NOW()
         WHERE event_id = $1 AND status != 'cancelled'`,
        [eventId]
      );
    } else if (data.pricePerSqm !== undefined || sheebaCutPercent !== undefined) {
      const newPrice = Number(data.pricePerSqm) || 0;
      const newCut = Number(sheebaCutPercent) || 30.0;
      await query(
        `UPDATE event_vendors SET
           is_paid = true,
           organizer_price_per_sqm = CASE WHEN organizer_price_per_sqm = 0 OR pricing_mode = 'per_sqm' THEN $1 ELSE organizer_price_per_sqm END,
           sheeba_cut_percent = $2,
           total_organizer_amount = CASE WHEN pricing_mode = 'fixed' THEN total_organizer_amount ELSE (ROUND((space_sqm * (CASE WHEN organizer_price_per_sqm = 0 OR pricing_mode = 'per_sqm' THEN $1 ELSE organizer_price_per_sqm END))::numeric, 2)) END,
           total_cut_amount = CASE WHEN pricing_mode = 'fixed' THEN total_cut_amount ELSE (ROUND(((space_sqm * (CASE WHEN organizer_price_per_sqm = 0 OR pricing_mode = 'per_sqm' THEN $1 ELSE organizer_price_per_sqm END)) * ($2::numeric / 100.0))::numeric, 2)) END,
           total_final_amount = CASE WHEN pricing_mode = 'fixed' THEN total_final_amount ELSE (ROUND(((space_sqm * (CASE WHEN organizer_price_per_sqm = 0 OR pricing_mode = 'per_sqm' THEN $1 ELSE organizer_price_per_sqm END)) * (1 + $2::numeric / 100.0))::numeric, 2)) END,
           updated_at = NOW()
         WHERE event_id = $3 AND status != 'cancelled'`,
        [newPrice, newCut, eventId]
      );
    }
  } catch (syncErr) {
    console.warn('[ExhibitorService] Vendor pricing sync warning:', syncErr);
  }

  await invalidateExhibitorCaches(eventId, null, true);
  return getExhibitorCall(eventId);
}
