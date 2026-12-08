import { getClient } from '../../config/db';
import { IEventVendor, ExhibitorPricingMode, RegistrationQuestion } from '../../types';
import { CacheService } from '../cache.service';
import { AuditService } from '../audit.service';
import { ensureExhibitorSchema, mapVendorRow } from './exhibitorHelpers';

function validateBoothQuestionAnswers(
  configuredQuestions: RegistrationQuestion[],
  answers: Record<string, any>
): void {
  for (const q of configuredQuestions) {
    const val = answers[q.id];
    const isFilled =
      typeof val === 'string'
        ? val.trim().length > 0
        : Array.isArray(val)
        ? val.length > 0
        : val !== undefined && val !== null && val !== '';

    if (q.isRequired && !isFilled) {
      const err: any = new Error(`Please answer required question: "${q.questionText}"`);
      err.statusCode = 400;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }

    if (isFilled && q.options && q.options.length > 0) {
      const validOptionSet = new Set(q.options.map((opt: string) => opt.trim()));
      if (['choice', 'select', 'radio', 'dropdown'].includes(q.type || '')) {
        if (typeof val === 'string' && !validOptionSet.has(val.trim())) {
          const err: any = new Error(`Invalid selection for question: "${q.questionText}".`);
          err.statusCode = 400;
          err.code = 'VALIDATION_ERROR';
          throw err;
        }
      } else if (['multi_choice', 'checkbox'].includes(q.type || '')) {
        const selectedList = Array.isArray(val)
          ? val
          : typeof val === 'string'
          ? val.split(',').map((s: string) => s.trim())
          : [];
        if (selectedList.some((item: string) => !validOptionSet.has(item.trim()))) {
          const err: any = new Error(`Invalid options selected for question: "${q.questionText}".`);
          err.statusCode = 400;
          err.code = 'VALIDATION_ERROR';
          throw err;
        }
      }
    }
  }
}

export async function applyForBooth(
  userId: string,
  eventId: string,
  data: {
    businessName: string;
    category?: string | null;
    contactName: string;
    contactEmail: string;
    contactPhone?: string | null;
    showcaseDescription: string;
    specialRequirements?: string | null;
    spaceSqm: number;
    logoUrl?: string | null;
    websiteUrl?: string | null;
    pricingMode?: ExhibitorPricingMode;
    questionAnswers?: Record<string, any>;
  }
): Promise<IEventVendor> {
  await ensureExhibitorSchema();
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const callRes = await client.query(
      `SELECT ec.*, e.title as event_title, e.event_date
       FROM exhibitor_calls ec
       JOIN events e ON e.id = ec.event_id
       WHERE ec.event_id = $1
       FOR UPDATE OF ec`,
      [eventId]
    );

    if (callRes.rows.length === 0) {
      const err: any = new Error('Exhibitor call not found for this event.');
      err.statusCode = 404;
      throw err;
    }

    const call = callRes.rows[0];
    if (!call.is_enabled || (call.status !== 'open' && call.status !== 'draft')) {
      const err: any = new Error('Exhibitor applications are currently closed for this event.');
      err.statusCode = 400;
      throw err;
    }

    if (call.application_deadline && new Date() > new Date(call.application_deadline)) {
      const err: any = new Error('The application deadline for this event has passed.');
      err.statusCode = 400;
      throw err;
    }

    const spaceSqm = Number(data.spaceSqm);
    if (!spaceSqm || spaceSqm <= 0) {
      const err: any = new Error('Requested space must be greater than 0 sqm.');
      err.statusCode = 400;
      throw err;
    }

    const statsRes = await client.query(
      `SELECT
         COALESCE(SUM(space_sqm) FILTER (WHERE status IN ('confirmed', 'accepted_awaiting_payment')), 0)::float as committed_space,
         COUNT(*) FILTER (WHERE status = 'confirmed')::int as confirmed_count
       FROM event_vendors
       WHERE event_id = $1 AND deleted_at IS NULL`,
      [eventId]
    );

    const committedSpace = statsRes.rows[0]?.committed_space || 0;
    const confirmedCount = statsRes.rows[0]?.confirmed_count || 0;
    const totalSpace = parseFloat(call.total_space_sqm) || 0;
    const maxExhibitors = parseInt(call.max_exhibitors, 10) || 10;

    if (totalSpace > 0) {
      const spaceRemaining = Math.max(0, totalSpace - committedSpace);
      if (spaceSqm > spaceRemaining) {
        const err: any = new Error(
          `Requested space (${spaceSqm} sqm) exceeds the remaining available exhibition space (${spaceRemaining} sqm).`
        );
        err.statusCode = 400;
        throw err;
      }
    }

    if (maxExhibitors > 0 && confirmedCount >= maxExhibitors) {
      const err: any = new Error('The maximum number of exhibitors for this event has already been reached.');
      err.statusCode = 400;
      throw err;
    }

    const dupRes = await client.query(
      `SELECT id, status FROM event_vendors
       WHERE event_id = $1 AND (user_id = $2 OR LOWER(contact_email) = $3)
         AND status NOT IN ('rejected', 'cancelled') AND deleted_at IS NULL`,
      [eventId, userId, data.contactEmail.trim().toLowerCase()]
    );

    if (dupRes.rows.length > 0) {
      const existingStatus = dupRes.rows[0].status;
      const err: any = new Error(
        existingStatus === 'pending'
          ? 'You already have a pending application under review for this event.'
          : 'You already have an active application or booth booking for this event.'
      );
      err.statusCode = 409;
      throw err;
    }

    const rawQuestions = call.custom_questions;
    const configuredQuestions: RegistrationQuestion[] = Array.isArray(rawQuestions)
      ? rawQuestions
      : typeof rawQuestions === 'string'
      ? JSON.parse(rawQuestions || '[]')
      : [];
    const answers: Record<string, any> = data.questionAnswers || {};
    validateBoothQuestionAnswers(configuredQuestions, answers);

    const isCallPaid = call.is_paid !== false && call.pricing_mode !== 'free';
    const pricingMode: ExhibitorPricingMode = isCallPaid
      ? (call.pricing_mode as ExhibitorPricingMode) || 'per_sqm'
      : 'free';
    const organizerPricePerSqm = isCallPaid ? parseFloat(call.price_per_sqm) || 0 : 0;
    const fixedFee = isCallPaid ? parseFloat(call.fixed_fee) || 0 : 0;
    const sheebaCutPercent = parseFloat(call.sheeba_cut_percent) || 30.0;

    let totalOrganizerAmount = 0;
    if (isCallPaid) {
      totalOrganizerAmount =
        pricingMode === 'fixed'
          ? Math.round(fixedFee * 100) / 100
          : Math.round(spaceSqm * organizerPricePerSqm * 100) / 100;
    }

    const totalCutAmount = isCallPaid ? Math.round(totalOrganizerAmount * (sheebaCutPercent / 100) * 100) / 100 : 0;
    const totalFinalAmount = isCallPaid ? Math.round((totalOrganizerAmount + totalCutAmount) * 100) / 100 : 0;
    const initialPaymentStatus = isCallPaid ? 'unpaid' : 'paid';

    let resolvedLogo = data.logoUrl?.trim() || null;
    if (!resolvedLogo && userId) {
      const uRes = await client.query('SELECT avatar_url FROM users WHERE id = $1', [userId]);
      resolvedLogo = uRes.rows[0]?.avatar_url || null;
    }

    const res = await client.query(
      `INSERT INTO event_vendors (
        event_id, exhibitor_call_id, user_id, source,
        business_name, category, contact_name, contact_email,
        contact_phone, showcase_description, special_requirements,
        pricing_mode, space_sqm, organizer_price_per_sqm, sheeba_cut_percent,
        total_organizer_amount, total_cut_amount, total_final_amount,
        question_answers, booth_number, status, payment_status, is_paid,
        logo_url, website_url, created_at, updated_at
      ) VALUES (
        $1, $2, $3, 'applied', $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18::jsonb, NULL, 'pending', $19, $20, $21, $22, NOW(), NOW()
      ) RETURNING *`,
      [
        eventId,
        call.id,
        userId,
        data.businessName.trim(),
        data.category?.trim() || null,
        data.contactName.trim(),
        data.contactEmail.trim().toLowerCase(),
        data.contactPhone?.trim() || null,
        data.showcaseDescription.trim(),
        data.specialRequirements?.trim() || null,
        pricingMode,
        spaceSqm,
        organizerPricePerSqm,
        sheebaCutPercent,
        totalOrganizerAmount,
        totalCutAmount,
        totalFinalAmount,
        JSON.stringify(answers),
        initialPaymentStatus,
        isCallPaid,
        resolvedLogo,
        data.websiteUrl?.trim() || null,
      ]
    );

    await client.query('COMMIT');
    await CacheService.delPattern(`*http:*/api/exhibitors/events/${eventId}*`);
    await CacheService.delPattern(`*http:*user:${userId}*`);

    try {
      await AuditService.logAction({
        action: 'EXHIBITOR_APPLICATION_SUBMITTED',
        category: 'ORGANIZER_SPONSOR',
        entityType: 'event_vendor',
        entityId: res.rows[0].id,
        entityTitle: data.businessName,
        performedBy: userId,
        performedByName: data.contactName,
        performedByEmail: data.contactEmail,
        details: `Exhibitor booth application submitted for "${call.event_title}" (${data.spaceSqm} sqm)`,
        metadata: { eventId, businessName: data.businessName, spaceSqm: data.spaceSqm },
      });
    } catch (auditErr) {
      console.warn('[ExhibitorService] Audit log warning on booth application:', auditErr);
    }

    return mapVendorRow(res.rows[0]);
  } catch (error: any) {
    await client.query('ROLLBACK');
    if (error.code === '23505') {
      const err: any = new Error('You already have an active application or booth booking for this event.');
      err.statusCode = 409;
      throw err;
    }
    throw error;
  } finally {
    client.release();
  }
}
