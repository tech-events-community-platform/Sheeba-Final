import { query } from '../../config/db';
import { ensureExhibitorSchema, mapVendorRow } from './exhibitorHelpers';

function mergePaymentDestinations(callConfigRaw: any, eventMethodsRaw: any) {
  const mergedDestinations: any[] = [];
  let instructions = '';

  if (callConfigRaw) {
    try {
      const raw = typeof callConfigRaw === 'string' ? JSON.parse(callConfigRaw) : callConfigRaw;
      if (raw && typeof raw === 'object') {
        if (typeof raw.instructions === 'string') instructions = raw.instructions;
        if (Array.isArray(raw.destinations)) {
          raw.destinations.forEach((d: any) => {
            if (d && typeof d === 'object' && d.provider && d.accountNumber) {
              mergedDestinations.push({
                id: d.id ? String(d.id) : undefined,
                provider: String(d.provider),
                accountNumber: String(d.accountNumber),
                accountHolder: d.accountHolder ? String(d.accountHolder) : '',
                label: d.label ? String(d.label) : '',
              });
            }
          });
        }
      }
    } catch {}
  }

  if (eventMethodsRaw) {
    try {
      const evPms = typeof eventMethodsRaw === 'string' ? JSON.parse(eventMethodsRaw) : eventMethodsRaw;
      if (Array.isArray(evPms)) {
        evPms.forEach((d: any) => {
          if (d && typeof d === 'object' && d.provider && d.accountNumber) {
            const exists = mergedDestinations.some(
              (m) =>
                m.provider.toLowerCase() === String(d.provider).toLowerCase() &&
                m.accountNumber.trim() === String(d.accountNumber).trim()
            );
            if (!exists) {
              mergedDestinations.push({
                id: d.id ? String(d.id) : undefined,
                provider: String(d.provider),
                accountNumber: String(d.accountNumber),
                accountHolder: d.accountHolder ? String(d.accountHolder) : '',
                label: d.label ? String(d.label) : '',
              });
            }
          }
        });
      }
    } catch {}
  }

  return {
    allowManual: true,
    instructions,
    destinations: mergedDestinations,
  };
}

export async function getMyBooths(userId: string): Promise<any[]> {
  await ensureExhibitorSchema();
  const res = await query(
    `SELECT
       v.*,
       COALESCE(u.company_name, u.organization, v.business_name) as business_name,
       COALESCE(u.industry_category, v.category) as category,
       COALESCE(u.full_name, v.contact_name) as contact_name,
       COALESCE(u.email, v.contact_email) as contact_email,
       COALESCE(u.company_phone, u.phone, v.contact_phone) as contact_phone,
       COALESCE(u.company_website, v.website_url) as website_url,
       COALESCE(v.logo_url, u.avatar_url) as logo_url,
       e.title as event_title, e.event_date, e.location as event_location,
       e.venue_name, e.banner_url, e.poster_image_url, e.payment_methods as event_payment_methods,
       ec.payment_config,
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
       ) as latest_receipt,
       (SELECT COUNT(*)::int FROM registrations r WHERE r.event_id = v.event_id AND r.status = 'registered' AND r.deleted_at IS NULL) as total_registered,
       (SELECT COUNT(*)::int FROM check_ins ci WHERE ci.event_id = v.event_id AND ci.voided_at IS NULL) as total_checked_in,
       (SELECT COUNT(*)::int FROM exhibitor_booth_visitors ebv WHERE ebv.vendor_id = v.id) as total_visitors_logged
     FROM event_vendors v
     JOIN events e ON e.id = v.event_id
     LEFT JOIN users u ON u.id = v.user_id
     LEFT JOIN exhibitor_calls ec ON ec.event_id = v.event_id
     WHERE v.user_id = $1 AND v.deleted_at IS NULL
     ORDER BY v.created_at DESC`,
    [userId]
  );

  return res.rows.map((row) => {
    const mapped = mapVendorRow(row);
    const isApprovedForPayment = ['accepted_awaiting_payment', 'confirmed'].includes(row.status);
    const paymentConfig = isApprovedForPayment
      ? mergePaymentDestinations(row.payment_config, row.event_payment_methods)
      : null;

    return {
      ...mapped,
      venueName: row.venue_name,
      bannerUrl: row.banner_url || row.poster_image_url,
      paymentConfig,
      turnout: {
        totalRegistered: parseInt(row.total_registered, 10) || 0,
        totalCheckedIn: parseInt(row.total_checked_in, 10) || 0,
        totalVisitorsLogged: parseInt(row.total_visitors_logged, 10) || 0,
      },
    };
  });
}
