import crypto from 'crypto';
import { query, getClient } from '../../config/db';
import { CacheService } from '../cache.service';
import { verifyEventOwnership } from './exhibitorHelpers';

function getExpectedCloudName(): string {
  const url = process.env.CLOUDINARY_URL || '';
  const match = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  if (match && match[3]) return match[3].toLowerCase();
  return (process.env.CLOUD_NAME || 'dktpwqspb').toLowerCase();
}

export function validateReceiptUrl(receiptUrl: string): string {
  if (!receiptUrl || typeof receiptUrl !== 'string') {
    const err: any = new Error('Receipt URL is required.');
    err.statusCode = 400;
    throw err;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(receiptUrl.trim());
  } catch {
    const err: any = new Error('Invalid URL format for uploaded receipt file.');
    err.statusCode = 400;
    err.code = 'INVALID_FILE_URL';
    throw err;
  }

  if (parsedUrl.protocol !== 'https:') {
    const err: any = new Error('Receipt upload URL must use secure HTTPS protocol.');
    err.statusCode = 400;
    err.code = 'INSECURE_UPLOAD_URL';
    throw err;
  }

  if (parsedUrl.hostname !== 'res.cloudinary.com') {
    const err: any = new Error('Untrusted file source. Receipt uploads must be hosted on Cloudinary.');
    err.statusCode = 400;
    err.code = 'UNAUTHORIZED_UPLOAD_HOST';
    throw err;
  }

  const pathname = parsedUrl.pathname.toLowerCase();
  const expectedCloudName = getExpectedCloudName();
  const segments = pathname.split('/').filter(Boolean);

  if (segments.length < 2 || segments[0] !== expectedCloudName) {
    const err: any = new Error(
      'Untrusted file source. Receipt must be uploaded to Sheeba’s authorized Cloudinary storage account.'
    );
    err.statusCode = 400;
    err.code = 'UNAUTHORIZED_UPLOAD_ACCOUNT';
    throw err;
  }

  if (!pathname.includes('/upload/')) {
    const err: any = new Error('Invalid Cloudinary resource path for uploaded receipt file.');
    err.statusCode = 400;
    err.code = 'INVALID_UPLOAD_PATH';
    throw err;
  }

  const ext = pathname.split('.').pop() || '';
  if (!['jpg', 'jpeg', 'png', 'webp', 'pdf'].includes(ext)) {
    const err: any = new Error('Invalid file format. Uploaded receipt must be a JPG, PNG, WEBP, or PDF document.');
    err.statusCode = 400;
    err.code = 'INVALID_FILE_FORMAT';
    throw err;
  }

  return receiptUrl.trim();
}

export async function submitBoothReceipt(
  userId: string,
  vendorId: string,
  data: { receiptUrl: string; transactionReference: string; paymentMethod?: string | null; notes?: string | null }
): Promise<any> {
  const validUrl = validateReceiptUrl(data.receiptUrl);
  const txRef = data.transactionReference?.trim();
  if (!txRef || txRef.length < 2) {
    const err: any = new Error('A valid transaction reference (at least 2 characters) is required.');
    err.statusCode = 400;
    err.code = 'INVALID_TRANSACTION_REFERENCE';
    throw err;
  }

  const client = await getClient();
  try {
    await client.query('BEGIN');

    const vendorRes = await client.query(
      `SELECT v.*, e.title as event_title
       FROM event_vendors v
       JOIN events e ON e.id = v.event_id
       WHERE v.id = $1 AND v.user_id = $2
       FOR UPDATE`,
      [vendorId, userId]
    );

    if (vendorRes.rows.length === 0) {
      const err: any = new Error('Booth application not found or unauthorized.');
      err.statusCode = 404;
      throw err;
    }

    const vendor = vendorRes.rows[0];
    if (vendor.status === 'confirmed') {
      const err: any = new Error('This booth booking is already confirmed and paid.');
      err.statusCode = 400;
      throw err;
    }
    if (vendor.status !== 'accepted_awaiting_payment') {
      const err: any = new Error(`Cannot submit payment receipt for booth application with current status '${vendor.status}'.`);
      err.statusCode = 400;
      throw err;
    }

    const finalAmount = parseFloat(vendor.total_final_amount) || 0;
    if (finalAmount <= 0) {
      const err: any = new Error('This is a free booth booking. No receipt payment is required.');
      err.statusCode = 400;
      throw err;
    }

    const pendingPaymentRes = await client.query(
      `SELECT id, status, created_at FROM payments
       WHERE vendor_id = $1 AND payment_type = 'exhibitor_booth' AND status = 'PENDING'
       ORDER BY created_at DESC LIMIT 1 FOR UPDATE`,
      [vendorId]
    );

    if (pendingPaymentRes.rows.length > 0) {
      const err: any = new Error(
        'You already have a receipt submission pending organizer review for this booth booking. Please wait for the organizer to review your previous submission before resubmitting.'
      );
      err.statusCode = 409;
      err.code = 'RECEIPT_ALREADY_PENDING';
      throw err;
    }

    const randomSuffix = crypto.randomBytes(4).toString('hex');
    const uniqueTxId = `BOOTH-REC-${vendor.id.slice(0, 8)}-${Date.now()}-${randomSuffix}`;
    const cutAmount = parseFloat(vendor.total_cut_amount) || 0;
    const organizerPayout = parseFloat(vendor.total_organizer_amount) || 0;
    const providerResponse = {
      transactionReference: txRef,
      paymentMethod: data.paymentMethod?.trim() || 'manual_bank_transfer',
      notes: data.notes?.trim() || null,
      submittedAt: new Date().toISOString(),
    };

    const paymentRes = await client.query(
      `INSERT INTO payments (
        transaction_id, event_id, user_id, vendor_id,
        payment_type, amount, commission_amount, organizer_payout,
        currency, status, payment_method, screenshot_url,
        provider_response, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, 'exhibitor_booth', $5, $6, $7, 'ETB', 'PENDING', $8, $9, $10::jsonb, NOW(), NOW())
      RETURNING *`,
      [
        uniqueTxId,
        vendor.event_id,
        vendor.user_id,
        vendor.id,
        finalAmount,
        cutAmount,
        organizerPayout,
        data.paymentMethod?.trim() || 'manual_bank_transfer',
        validUrl,
        JSON.stringify(providerResponse),
      ]
    );

    await client.query('COMMIT');
    await CacheService.delPattern(`*http:*/api/exhibitors/events/${vendor.event_id}*`);
    await CacheService.delPattern(`*http:*user:${userId}*`);

    return {
      message: 'Payment receipt submitted successfully and is awaiting organizer verification.',
      payment: paymentRes.rows[0],
    };
  } catch (error: any) {
    await client.query('ROLLBACK');
    if (error?.code === '23505') {
      const err: any = new Error('A transaction ID conflict occurred. Please resubmit your receipt.');
      err.statusCode = 409;
      err.code = 'TRANSACTION_ID_COLLISION';
      throw err;
    }
    throw error;
  } finally {
    client.release();
  }
}

function mapReceiptRow(row: any) {
  return {
    id: row.id,
    transactionId: row.transaction_id,
    status: row.status,
    screenshotUrl: row.screenshot_url,
    failureReason: row.failure_reason,
    paymentMethod: row.payment_method,
    verifiedAt: row.verified_at,
    createdAt: row.created_at,
    transactionReference: row.transaction_reference,
    notes: row.notes,
  };
}

export async function getBoothReceiptHistory(userId: string, vendorId: string): Promise<any[]> {
  const vendorRes = await query('SELECT id, user_id FROM event_vendors WHERE id = $1 AND user_id = $2', [
    vendorId,
    userId,
  ]);
  if (vendorRes.rows.length === 0) {
    const err: any = new Error('Booth application not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }

  const res = await query(
    `SELECT id, transaction_id, status, screenshot_url, failure_reason, payment_method, verified_at, created_at,
            (provider_response->>'transactionReference') as transaction_reference,
            (provider_response->>'notes') as notes
     FROM payments
     WHERE vendor_id = $1 AND user_id = $2 AND payment_type = 'exhibitor_booth'
     ORDER BY created_at DESC`,
    [vendorId, userId]
  );

  return res.rows.map(mapReceiptRow);
}

export async function getVendorReceiptHistory(
  organizerId: string,
  eventId: string,
  vendorId: string,
  isAdmin: boolean = false
): Promise<any[]> {
  await verifyEventOwnership(organizerId, eventId, isAdmin);

  const vendorRes = await query('SELECT id FROM event_vendors WHERE id = $1 AND event_id = $2', [vendorId, eventId]);
  if (vendorRes.rows.length === 0) {
    const err: any = new Error('Booth application not found for this event.');
    err.statusCode = 404;
    throw err;
  }

  const res = await query(
    `SELECT id, transaction_id, status, screenshot_url, failure_reason, payment_method, verified_at, created_at,
            (provider_response->>'transactionReference') as transaction_reference,
            (provider_response->>'notes') as notes
     FROM payments
     WHERE vendor_id = $1 AND event_id = $2 AND payment_type = 'exhibitor_booth'
     ORDER BY created_at DESC`,
    [vendorId, eventId]
  );

  return res.rows.map(mapReceiptRow);
}
