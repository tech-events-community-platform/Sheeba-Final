import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { PoolClient } from 'pg';
import {
  generateTicketToken,
  generateQrDataUrl,
  generateTicketCode,
} from '../../utils/qr.util';
import { UserRole } from '../../types';
import { generateRandomInitialPassword, encryptCredential } from '../../utils/credential.util';
import { getFrontendUrl } from '../../config/env';

export async function findOrCreateAttendeeUser(
  client: PoolClient,
  cleanEmail: string,
  cleanName: string,
  cleanPhone: string | null
): Promise<{ userId: string; isExistingUser: boolean; encryptedInitialPassword: any }> {
  const userLookup = await client.query('SELECT id, full_name, phone FROM users WHERE email = $1', [cleanEmail]);
  if (userLookup.rowCount && userLookup.rowCount > 0) {
    const userId = userLookup.rows[0].id;
    if (cleanPhone && !userLookup.rows[0].phone) {
      await client.query('UPDATE users SET phone = $1, updated_at = NOW() WHERE id = $2', [cleanPhone, userId]);
    }
    return { userId, isExistingUser: true, encryptedInitialPassword: null };
  }

  const initialPassword = generateRandomInitialPassword(12);
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(initialPassword, salt);

  const userInsert = await client.query(
    `INSERT INTO users (email, password_hash, full_name, role, phone, visibility, approval_status, must_change_password)
     VALUES ($1, $2, $3, 'attendee', $4, 'public', 'approved', TRUE)
     RETURNING id`,
    [cleanEmail, passwordHash, cleanName, cleanPhone]
  );
  return {
    userId: userInsert.rows[0].id,
    isExistingUser: false,
    encryptedInitialPassword: encryptCredential(initialPassword),
  };
}

export async function issueManualTicketAndPayment(
  client: PoolClient,
  params: {
    event: any;
    realEventId: string;
    eventDate: string | Date;
    expiresAt: Date;
    registrationId: string;
    userId: string;
    cleanName: string;
    cleanEmail: string;
    organizerId: string;
    userRole?: UserRole;
    paymentMethod?: string;
    screenshotUrl?: string;
    effectivePaymentRef: string | null;
    verifiedPaymentInfo: any;
  }
): Promise<{ issuedTicketCode: string; issuedQrDataUrl: string }> {
  const {
    event,
    realEventId,
    eventDate,
    expiresAt,
    registrationId,
    userId,
    cleanName,
    cleanEmail,
    organizerId,
    userRole,
    paymentMethod,
    screenshotUrl,
    effectivePaymentRef,
    verifiedPaymentInfo,
  } = params;

  const ticketCode = generateTicketCode(eventDate);
  const newTicketId: string = (await client.query('SELECT gen_random_uuid() AS id')).rows[0].id;
  const qrToken = generateTicketToken(newTicketId, realEventId, eventDate);
  const verifyUrl = `${getFrontendUrl()}/verify-ticket?token=${encodeURIComponent(qrToken)}&code=${encodeURIComponent(ticketCode)}`;
  const qrPayload = [
    'SHEEBA VERIFIED PASS',
    `Attendee: ${cleanName}`,
    `Email: ${cleanEmail}`,
    `Event: ${event.title}`,
    `Code: ${ticketCode}`,
    'Status: Valid',
    `Verify: ${verifyUrl}`,
  ].join('\n');

  const issuedQrDataUrl = await generateQrDataUrl(qrPayload);

  await client.query(
    `INSERT INTO tickets (
      id, ticket_code, registration_id, event_id, user_id, qr_token, qr_code_data_url,
      status, is_paid, ticket_price, currency, expires_at
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, 'ISSUED', $8, $9, 'ETB', $10)`,
    [newTicketId, ticketCode, registrationId, realEventId, userId, qrToken, issuedQrDataUrl, event.isPaid, event.ticketPrice, expiresAt]
  );

  if (event.isPaid && event.ticketPrice > 0) {
    const commission = event.ticketPrice * 0.03;
    const payout = event.ticketPrice - commission;
    const txId = verifiedPaymentInfo?.transactionId || effectivePaymentRef || `MANUAL-${crypto.randomUUID()}`;
    const providerAuditResponse = verifiedPaymentInfo?.rawReceipt || {
      settlement_type: 'manual_offline',
      settled_by_user_id: organizerId,
      settled_by_role: userRole || 'organizer',
      settlement_method: paymentMethod || 'cash_offline',
      settled_at: new Date().toISOString(),
      reason: 'Authorized manual offline settlement by event organizer at registration',
    };

    await client.query(
      `INSERT INTO payments (
        transaction_id, event_id, user_id, amount, commission_amount, organizer_payout,
        currency, status, payment_method, screenshot_url, provider_response, verified_at
      ) VALUES ($1, $2, $3, $4, $5, $6, 'ETB', 'SETTLED', $7, $8, $9, NOW())
      ON CONFLICT (transaction_id) DO NOTHING`,
      [
        txId,
        realEventId,
        userId,
        verifiedPaymentInfo?.amount || event.ticketPrice,
        commission,
        payout,
        verifiedPaymentInfo?.provider || paymentMethod || 'manual_offline',
        screenshotUrl || null,
        JSON.stringify(providerAuditResponse),
      ]
    );
  }

  return { issuedTicketCode: ticketCode, issuedQrDataUrl };
}
