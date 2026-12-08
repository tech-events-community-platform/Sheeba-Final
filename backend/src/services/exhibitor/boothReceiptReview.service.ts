import { getClient } from '../../config/db';
import { AuditService } from '../audit.service';
import { verifyEventOwnership, mapVendorRow, invalidateExhibitorCaches } from './exhibitorHelpers';

async function lockVendorAndPendingPayment(
  client: any,
  vendorId: string,
  eventId: string,
  paymentId?: string | null,
  actionLabel: 'verify' | 'reject' = 'verify'
) {
  const vendorRes = await client.query(
    `SELECT v.*, e.title as event_title
     FROM event_vendors v
     JOIN events e ON e.id = v.event_id
     WHERE v.id = $1 AND v.event_id = $2
     FOR UPDATE`,
    [vendorId, eventId]
  );

  if (vendorRes.rows.length === 0) {
    const err: any = new Error('Booth application not found for this event.');
    err.statusCode = 404;
    throw err;
  }

  const vendor = vendorRes.rows[0];
  if (actionLabel === 'verify' && vendor.status === 'confirmed') {
    const err: any = new Error('This booth booking is already confirmed.');
    err.statusCode = 400;
    throw err;
  }
  if (vendor.status !== 'accepted_awaiting_payment') {
    const err: any = new Error(
      `Cannot ${actionLabel} receipt for booth application with current status '${vendor.status}'.`
    );
    err.statusCode = 400;
    throw err;
  }

  let paymentQuery = `
    SELECT * FROM payments
    WHERE vendor_id = $1 AND event_id = $2 AND payment_type = 'exhibitor_booth' AND status = 'PENDING'
  `;
  const paymentParams: any[] = [vendorId, eventId];
  if (paymentId) {
    paymentQuery += ` AND id = $3`;
    paymentParams.push(paymentId);
  }
  paymentQuery += ` ORDER BY created_at DESC LIMIT 1 FOR UPDATE`;

  const paymentRes = await client.query(paymentQuery, paymentParams);
  if (paymentRes.rows.length === 0) {
    const err: any = new Error(
      actionLabel === 'verify'
        ? 'No pending receipt submission found for this booth booking.'
        : 'No pending receipt submission found to reject.'
    );
    err.statusCode = 404;
    err.code = 'NO_PENDING_RECEIPT';
    throw err;
  }

  return { vendor, payment: paymentRes.rows[0] };
}

export async function verifyBoothReceipt(
  organizerId: string,
  eventId: string,
  vendorId: string,
  data: { confirmedCleared: boolean; paymentId?: string | null; notes?: string | null },
  isAdmin: boolean = false
): Promise<any> {
  if (!data.confirmedCleared) {
    const err: any = new Error(
      'Organizer must explicitly confirm they have independently checked their receiving bank account and verified that funds cleared.'
    );
    err.statusCode = 400;
    err.code = 'CONFIRMATION_REQUIRED';
    throw err;
  }

  await verifyEventOwnership(organizerId, eventId, isAdmin);

  const client = await getClient();
  try {
    await client.query('BEGIN');
    const { vendor, payment } = await lockVendorAndPendingPayment(client, vendorId, eventId, data.paymentId, 'verify');

    const callRes = await client.query(
      'SELECT total_space_sqm, max_exhibitors FROM exhibitor_calls WHERE event_id = $1 FOR UPDATE',
      [eventId]
    );

    if (callRes.rows.length > 0) {
      const totalSpace = parseFloat(callRes.rows[0].total_space_sqm) || 0;
      const maxExhibitors = parseInt(callRes.rows[0].max_exhibitors, 10) || 10;

      if (totalSpace > 0) {
        const otherSpaceRes = await client.query(
          `SELECT COALESCE(SUM(space_sqm), 0)::float as other_space
           FROM event_vendors WHERE event_id = $1 AND id != $2 AND status = 'confirmed'`,
          [eventId, vendorId]
        );
        const confirmedSpace = parseFloat(otherSpaceRes.rows[0]?.other_space) || 0;
        if (confirmedSpace + parseFloat(vendor.space_sqm) > totalSpace) {
          const err: any = new Error(`Cannot confirm booth: event space capacity (${totalSpace} m²) would be exceeded.`);
          err.statusCode = 400;
          throw err;
        }
      }

      const countRes = await client.query(
        `SELECT COUNT(*)::int as confirmed_count FROM event_vendors WHERE event_id = $1 AND id != $2 AND status = 'confirmed'`,
        [eventId, vendorId]
      );
      const confirmedCount = parseInt(countRes.rows[0]?.confirmed_count, 10) || 0;
      if (confirmedCount + 1 > maxExhibitors) {
        const err: any = new Error(`Cannot confirm booth: maximum exhibitor capacity (${maxExhibitors}) reached.`);
        err.statusCode = 400;
        throw err;
      }
    }

    const updatedPaymentRes = await client.query(
      `UPDATE payments
       SET status = 'SETTLED', verified_at = NOW(), updated_at = NOW(),
           provider_response = jsonb_set(COALESCE(provider_response, '{}'::jsonb), '{verifiedBy}', to_jsonb($1::text))
       WHERE id = $2
       RETURNING *`,
      [organizerId, payment.id]
    );

    let claimedRef: string | null = null;
    try {
      const pResp =
        payment.provider_response && typeof payment.provider_response === 'string'
          ? JSON.parse(payment.provider_response)
          : payment.provider_response || {};
      if (pResp.transactionReference) claimedRef = pResp.transactionReference;
    } catch {}

    const updatedVendorRes = await client.query(
      `UPDATE event_vendors
       SET status = 'confirmed', payment_status = 'paid',
           payment_reference = COALESCE($1, payment_reference, $2),
           paid_at = NOW(), updated_at = NOW()
       WHERE id = $3 AND event_id = $4
       RETURNING *`,
      [claimedRef, payment.transaction_id, vendorId, eventId]
    );

    await client.query('COMMIT');

    await AuditService.logAction({
      action: 'PAYMENT_SETTLED',
      category: 'PAYMENTS',
      entityType: 'payment',
      entityId: payment.id,
      entityTitle: `Booth Payment: ${vendor.business_name}`,
      performedBy: organizerId,
      details: `Offline booth receipt verified and marked SETTLED for ${vendor.business_name}`,
      metadata: { eventId, vendorId, amount: payment.amount },
    });

    await invalidateExhibitorCaches(eventId, vendor.user_id);

    return {
      vendor: mapVendorRow(updatedVendorRes.rows[0]),
      payment: updatedPaymentRes.rows[0],
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function rejectBoothReceipt(
  organizerId: string,
  eventId: string,
  vendorId: string,
  data: { rejectionReason: string; paymentId?: string | null },
  isAdmin: boolean = false
): Promise<any> {
  const reason = data.rejectionReason?.trim();
  if (!reason || reason.length < 3) {
    const err: any = new Error('A valid rejection reason (minimum 3 characters) is required.');
    err.statusCode = 400;
    err.code = 'REJECTION_REASON_REQUIRED';
    throw err;
  }

  await verifyEventOwnership(organizerId, eventId, isAdmin);

  const client = await getClient();
  try {
    await client.query('BEGIN');
    const { vendor, payment } = await lockVendorAndPendingPayment(client, vendorId, eventId, data.paymentId, 'reject');

    const updatedPaymentRes = await client.query(
      `UPDATE payments
       SET status = 'FAILED', failure_reason = $1, updated_at = NOW(),
           provider_response = jsonb_set(COALESCE(provider_response, '{}'::jsonb), '{rejectedBy}', to_jsonb($2::text))
       WHERE id = $3
       RETURNING *`,
      [reason, organizerId, payment.id]
    );

    await client.query(
      `UPDATE event_vendors
       SET payment_reference = CASE WHEN status != 'confirmed' THEN NULL ELSE payment_reference END, updated_at = NOW()
       WHERE id = $1 AND event_id = $2`,
      [vendorId, eventId]
    );

    await client.query('COMMIT');

    await AuditService.logAction({
      action: 'PAYMENT_RECEIPT_REJECTED',
      category: 'PAYMENTS',
      entityType: 'payment',
      entityId: payment.id,
      entityTitle: `Booth Payment: ${vendor.business_name}`,
      performedBy: organizerId,
      details: `Offline booth payment receipt rejected. Reason: ${reason || 'Invalid transaction receipt'}`,
      metadata: { eventId, vendorId, reason },
    });

    await invalidateExhibitorCaches(eventId, vendor.user_id);

    return {
      success: true,
      message: 'Receipt submission rejected. Vendor remains awaiting payment for resubmission.',
      payment: updatedPaymentRes.rows[0],
    };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
