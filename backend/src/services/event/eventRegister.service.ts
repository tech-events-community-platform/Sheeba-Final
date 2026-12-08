import { query, getClient } from '../../config/db';
import { RegistrationQuestion } from '../../types';
import { computeEventDayExpiration } from '../../utils/qr.util';
import { EmailService } from '../email.service';
import { PaymentService } from '../payment.service';
import { AuditService } from '../audit.service';
import { getEventById } from './eventQueries.service';
import { invalidateEventCaches, issueTicketAndQr } from './eventFormatter';
import { validateRegistrationAnswers } from './registrationValidation';

export async function registerForEvent(params: {
  eventId: string;
  userId: string;
  answers?: Record<string, any>;
  paymentReference?: string;
  paymentMethod?: string;
  screenshotUrl?: string;
  screenshotBase64?: string;
}): Promise<{
  ticket: any;
  isPaymentRequired: boolean;
  checkoutUrl?: string;
  registrationId?: string;
  isPendingApproval?: boolean;
  approvalStatus?: string;
  requiresApproval?: boolean;
  message?: string;
  verifiedPayment?: any;
}> {
  const { eventId, userId, answers = {}, paymentReference, paymentMethod, screenshotUrl, screenshotBase64 } = params;

  const event = await getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const eventDate = event.rawDate || event.date;
  const expiresAt = computeEventDayExpiration(eventDate);
  if (new Date().getTime() > expiresAt.getTime() || event.isPassed || event.status === 'completed' || event.status === 'closed') {
    const err: any = new Error('This event has already passed. Registration is closed.');
    err.statusCode = 400;
    err.code = 'EVENT_PASSED';
    throw err;
  }

  if (event.status !== 'open' && event.status !== 'published') {
    const err: any = new Error('Registration for this event is closed.');
    err.statusCode = 400;
    throw err;
  }

  if (event.registeredCount >= event.capacity || event.isFull) {
    const err: any = new Error('Event has reached maximum capacity.');
    err.statusCode = 400;
    throw err;
  }

  const customQuestions: RegistrationQuestion[] = Array.isArray(event.customQuestions) ? event.customQuestions : [];
  validateRegistrationAnswers(customQuestions, answers);

  const existingReg = await query(
    'SELECT id, approval_status, payment_status FROM registrations WHERE event_id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [event.id, userId]
  );

  if (existingReg.rowCount && existingReg.rowCount > 0) {
    const regRow = existingReg.rows[0] as any;
    const existingStatus = regRow.approval_status;

    if (existingStatus === 'approved' && event.isPaid && paymentReference && regRow.payment_status !== 'settled') {
      // Proceed to ticket generation below
    } else if (existingStatus === 'pending') {
      const err: any = new Error('Your application for this event is currently under review by the organizer.');
      err.statusCode = 409;
      err.code = 'REGISTRATION_PENDING';
      throw err;
    } else if (existingStatus === 'rejected') {
      const err: any = new Error('Your application for this event was not accepted.');
      err.statusCode = 409;
      err.code = 'REGISTRATION_REJECTED';
      throw err;
    } else {
      const err: any = new Error('You are already registered for this event.');
      err.statusCode = 409;
      throw err;
    }
  }

  const requiresApproval = Boolean(event.requiresApproval);

  if (requiresApproval && (!existingReg.rowCount || existingReg.rows[0]?.approval_status !== 'approved')) {
    const client = await getClient();
    try {
      await client.query('BEGIN');
      const regRes = await client.query(
        `INSERT INTO registrations (event_id, user_id, status, approval_status, answers, payment_reference, payment_status)
         VALUES ($1, $2, 'registered', 'pending', $3, $4, 'unsettled')
         RETURNING id`,
        [event.id, userId, JSON.stringify(answers), paymentReference || null]
      );
      const registrationId = regRes.rows[0].id;
      await client.query('COMMIT');

      await invalidateEventCaches(event.id);
      const userRes = await query('SELECT full_name, email FROM users WHERE id = $1', [userId]);
      const attendeeUser = userRes.rows[0] || {};

      try {
        if (attendeeUser.email) {
          await EmailService.sendApplicationSubmittedPendingEmail(
            attendeeUser.email,
            attendeeUser.full_name || 'Attendee',
            event.title
          );
        }
      } catch (emailErr) {
        console.warn('Failed to dispatch application pending email:', emailErr);
      }

      return {
        ticket: null,
        registrationId,
        isPaymentRequired: false,
        isPendingApproval: true,
        approvalStatus: 'pending',
        requiresApproval: true,
        message: 'Your application has been submitted and is pending organizer approval.',
      };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  let verifiedPaymentInfo: any = null;
  if (event.isPaid && event.ticketPrice > 0) {
    if (!paymentReference && !screenshotUrl && !screenshotBase64) {
      return {
        ticket: null,
        isPaymentRequired: true,
        message: 'Payment verification is required for this paid event.',
      };
    }

    verifiedPaymentInfo = await PaymentService.verifyPayment({
      event: {
        id: event.id,
        title: event.title,
        ticketPrice: event.ticketPrice,
        currency: event.currency,
        paymentMethods: event.paymentMethods,
      },
      paymentReference,
      paymentMethod,
      screenshotUrl,
      screenshotBase64,
    });
  }

  const effectivePaymentRef = verifiedPaymentInfo?.transactionId || paymentReference || null;
  const client = await getClient();

  try {
    await client.query('BEGIN');

    let registrationId: string;
    if (existingReg.rowCount && existingReg.rowCount > 0) {
      registrationId = existingReg.rows[0].id;
      await client.query(
        `UPDATE registrations SET payment_reference = $1, payment_status = 'settled', updated_at = NOW() WHERE id = $2`,
        [effectivePaymentRef, registrationId]
      );
    } else {
      const regRes = await client.query(
        `INSERT INTO registrations (event_id, user_id, status, approval_status, answers, payment_reference, payment_status)
         VALUES ($1, $2, 'registered', 'approved', $3, $4, 'settled')
         RETURNING id`,
        [event.id, userId, JSON.stringify(answers), effectivePaymentRef]
      );
      registrationId = regRes.rows[0].id;
    }

    const userRes = await client.query('SELECT full_name, email FROM users WHERE id = $1', [userId]);
    const attendeeUser = userRes.rows[0] || {};
    const attendeeName = attendeeUser.full_name || 'Attendee';
    const attendeeEmail = attendeeUser.email || '';

    const { ticketCode, formattedTicket } = await issueTicketAndQr(client, {
      event,
      registrationId,
      attendeeId: userId,
      attendeeName,
      attendeeEmail,
      upsertOnConflict: true,
    });

    if (event.isPaid && event.ticketPrice > 0) {
      const commission = event.ticketPrice * 0.03;
      const payout = event.ticketPrice - commission;
      const txId = verifiedPaymentInfo?.transactionId || effectivePaymentRef || `TX-${Date.now()}`;

      await client.query(
        `INSERT INTO payments (
          transaction_id, event_id, user_id, amount, commission_amount, organizer_payout,
          currency, status, payment_method, screenshot_url, provider_response, verified_at
        ) VALUES ($1, $2, $3, $4, $5, $6, 'ETB', 'SETTLED', $7, $8, $9, NOW())
        ON CONFLICT (transaction_id) DO NOTHING`,
        [
          txId,
          event.id,
          userId,
          verifiedPaymentInfo?.amount || event.ticketPrice,
          commission,
          payout,
          verifiedPaymentInfo?.provider || paymentMethod || 'bank',
          screenshotUrl || null,
          JSON.stringify(verifiedPaymentInfo?.rawReceipt || {}),
        ]
      );
    }

    await client.query('COMMIT');
    await invalidateEventCaches(event.id);

    await AuditService.logAction({
      action: 'EVENT_REGISTRATION',
      category: 'REGISTRATIONS',
      entityType: 'registration',
      entityId: registrationId,
      entityTitle: event.title,
      performedBy: userId,
      performedByName: attendeeName,
      performedByEmail: attendeeEmail,
      details: `Registered for "${event.title}" (Ticket: ${ticketCode})`,
      metadata: { eventId: event.id, ticketCode, isPaid: event.isPaid },
    });

    try {
      if (attendeeEmail) {
        await EmailService.sendRegistrationConfirmationEmail(
          attendeeEmail,
          attendeeName,
          event.title,
          event.date,
          event.time,
          event.location
        );
      }
    } catch (emailErr) {
      console.warn('Registration confirmation email dispatch failed:', emailErr);
    }

    return {
      ticket: formattedTicket,
      isPaymentRequired: false,
      verifiedPayment: verifiedPaymentInfo,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}
