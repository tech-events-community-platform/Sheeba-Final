import { getClient } from '../../config/db';
import { IEventVendor } from '../../types';
import { PaymentService } from '../payment.service';
import { mapVendorRow, invalidateExhibitorCaches } from './exhibitorHelpers';

export async function payForBooth(
  userId: string,
  vendorId: string,
  paymentData?: {
    paymentMethod?: string;
    paymentReference?: string;
    screenshotUrl?: string | null;
    screenshotBase64?: string | null;
    transactionId?: string;
  }
): Promise<IEventVendor> {
  const client = await getClient();
  try {
    await client.query('BEGIN');

    const vendorRes = await client.query(
      `SELECT v.*, e.title as event_title, e.organizer_id, e.currency as event_currency,
              e.payment_methods as event_payment_methods, ec.payment_config
       FROM event_vendors v
       JOIN events e ON e.id = v.event_id
       LEFT JOIN exhibitor_calls ec ON ec.event_id = v.event_id
       WHERE v.id = $1 AND v.user_id = $2
       FOR UPDATE OF v`,
      [vendorId, userId]
    );

    if (vendorRes.rows.length === 0) {
      const err: any = new Error('Booth application not found or unauthorized.');
      err.statusCode = 404;
      throw err;
    }

    const vendor = vendorRes.rows[0];
    if (vendor.status !== 'accepted_awaiting_payment') {
      const err: any = new Error(
        vendor.status === 'confirmed'
          ? 'This booth booking is already confirmed and paid.'
          : `Cannot process payment for booth application with current status '${vendor.status}'.`
      );
      err.statusCode = 400;
      throw err;
    }

    const totalFinalAmount = parseFloat(vendor.total_final_amount) || 0;

    if (totalFinalAmount <= 0) {
      const updateRes = await client.query(
        `UPDATE event_vendors
         SET status = 'confirmed', payment_status = 'paid', payment_reference = 'FREE_EVENT', paid_at = NOW(), updated_at = NOW()
         WHERE id = $1
         RETURNING *`,
        [vendorId]
      );
      await client.query('COMMIT');
      await invalidateExhibitorCaches(vendor.event_id, userId);
      return mapVendorRow(updateRes.rows[0]);
    }

    const paymentReference = (paymentData?.paymentReference || paymentData?.transactionId || '').trim();
    const screenshotBase64 = paymentData?.screenshotBase64?.trim() || null;
    const screenshotUrl = paymentData?.screenshotUrl?.trim() || null;
    const paymentMethod = paymentData?.paymentMethod?.trim() || 'cbe';

    if (!paymentReference && !screenshotBase64 && !screenshotUrl) {
      const err: any = new Error(
        'Payment evidence is required. Please provide a transaction reference or receipt screenshot.'
      );
      err.statusCode = 400;
      err.code = 'PAYMENT_EVIDENCE_REQUIRED';
      throw err;
    }

    const configuredDestinations: any[] = [];
    if (vendor.event_payment_methods) {
      try {
        const raw =
          typeof vendor.event_payment_methods === 'string'
            ? JSON.parse(vendor.event_payment_methods)
            : vendor.event_payment_methods;
        if (Array.isArray(raw)) {
          configuredDestinations.push(...raw.filter((d: any) => d && d.provider && d.accountNumber));
        }
      } catch {}
    }
    if (vendor.payment_config) {
      try {
        const raw =
          typeof vendor.payment_config === 'string' ? JSON.parse(vendor.payment_config) : vendor.payment_config;
        if (raw && Array.isArray(raw.destinations)) {
          raw.destinations.forEach((d: any) => {
            if (d && d.provider && d.accountNumber) {
              const exists = configuredDestinations.some(
                (c) =>
                  c.provider.toLowerCase() === d.provider.toLowerCase() &&
                  c.accountNumber.trim() === d.accountNumber.trim()
              );
              if (!exists) configuredDestinations.push(d);
            }
          });
        }
      } catch {}
    }

    const verified = await PaymentService.verifyPayment({
      event: {
        id: vendor.event_id,
        title: vendor.event_title,
        ticketPrice: totalFinalAmount,
        currency: vendor.event_currency || 'ETB',
        paymentMethods: configuredDestinations,
      },
      expectedAmount: totalFinalAmount,
      paymentReference: paymentReference || undefined,
      paymentMethod,
      screenshotUrl: screenshotUrl || undefined,
      screenshotBase64: screenshotBase64 || undefined,
    });

    const effectiveTxId =
      verified.transactionId || paymentReference || `BOOTH-TX-${vendor.id.slice(0, 8)}-${Date.now()}`;
    const cutAmount = parseFloat(vendor.total_cut_amount) || 0;
    const organizerPayout = parseFloat(vendor.total_organizer_amount) || 0;
    const effectiveScreenshotUrl = screenshotUrl || verified.rawReceipt?.url || null;

    const providerResponse = {
      transactionReference: effectiveTxId,
      paymentMethod: verified.provider || paymentMethod,
      verifiedVia: 'links_et',
      receipt: verified.rawReceipt || null,
      payerName: verified.payerName || null,
      receiverAccount: verified.receiverAccount || null,
      receiverName: verified.receiverName || null,
      verifiedAt: new Date().toISOString(),
    };

    await client.query(
      `INSERT INTO payments (
        transaction_id, event_id, user_id, vendor_id, payment_type, amount, commission_amount, organizer_payout,
        currency, status, payment_method, screenshot_url, provider_response, verified_at, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, 'exhibitor_booth', $5, $6, $7, 'ETB', 'SETTLED', $8, $9, $10::jsonb, NOW(), NOW(), NOW())
      RETURNING *`,
      [
        effectiveTxId,
        vendor.event_id,
        userId,
        vendorId,
        totalFinalAmount,
        cutAmount,
        organizerPayout,
        verified.provider || paymentMethod,
        effectiveScreenshotUrl,
        JSON.stringify(providerResponse),
      ]
    );

    const updateRes = await client.query(
      `UPDATE event_vendors
       SET status = 'confirmed', payment_status = 'paid', payment_reference = $1, paid_at = NOW(), updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [effectiveTxId, vendorId]
    );

    await client.query('COMMIT');
    await invalidateExhibitorCaches(vendor.event_id, userId);

    return mapVendorRow(updateRes.rows[0]);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
