import { getClient } from '../../config/db';
import { computeEventDayExpiration } from '../../utils/qr.util';
import { UserRole } from '../../types';
import { EventService } from '../event.service';
import { validateRegistrationAnswers } from '../event/registrationValidation';
import { PaymentService } from '../payment.service';
import { NotificationQueueService } from '../notificationQueue.service';
import { invalidateCheckinCaches } from './checkinHelpers';
import { lookupAttendee } from './checkinLookup.service';
import { findOrCreateAttendeeUser, issueManualTicketAndPayment } from './manualAttendeeHelpers';

export async function addManualAttendee(params: {
  eventId: string;
  organizerId: string;
  name: string;
  email: string;
  phone?: string;
  userRole?: UserRole;
  answers?: Record<string, any>;
  paymentReference?: string;
  paymentMethod?: string;
  screenshotUrl?: string;
  screenshotBase64?: string;
  paymentStatus?: string;
}) {
  const regStartTime = Date.now();
  const {
    eventId,
    organizerId,
    name,
    email,
    phone,
    userRole,
    answers = {},
    paymentReference,
    paymentMethod,
    screenshotUrl,
    screenshotBase64,
  } = params;

  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }
  const realEventId = event.id;

  if (event.organizerId !== organizerId && userRole && userRole !== 'admin') {
    const err: any = new Error('Unauthorized. You are not the organizer of this event.');
    err.statusCode = 403;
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

  const cleanEmail = email.toLowerCase().trim();
  const cleanName = name.trim();
  const cleanPhone = phone?.trim() || null;

  if (!cleanName) {
    const err: any = new Error('Attendee name is required.');
    err.statusCode = 400;
    throw err;
  }
  if (!cleanEmail) {
    const err: any = new Error('Attendee email is required.');
    err.statusCode = 400;
    throw err;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    const err: any = new Error('Invalid email address format.');
    err.statusCode = 400;
    err.code = 'INVALID_EMAIL';
    throw err;
  }

  const customQuestions: any[] = Array.isArray(event.customQuestions) ? event.customQuestions : [];
  const submittedAnswers: Record<string, any> = { ...(answers || {}) };
  if (cleanPhone && !submittedAnswers.Phone && !submittedAnswers.phone) {
    submittedAnswers.Phone = cleanPhone;
  }

  validateRegistrationAnswers(customQuestions, submittedAnswers);

  const client = await getClient();
  let issuedTicketCode = '';
  let issuedQrDataUrl = '';

  try {
    await client.query('BEGIN');

    const { userId, isExistingUser, encryptedInitialPassword } = await findOrCreateAttendeeUser(
      client,
      cleanEmail,
      cleanName,
      cleanPhone
    );

    const regLookup = await client.query(
      `SELECT id, approval_status, payment_status FROM registrations WHERE event_id = $1 AND user_id = $2 AND deleted_at IS NULL`,
      [realEventId, userId]
    );
    if (regLookup.rowCount && regLookup.rowCount > 0) {
      const err: any = new Error('This attendee is already registered for this event.');
      err.statusCode = 409;
      err.code = 'ALREADY_REGISTERED';
      throw err;
    }

    let isPaymentSettled = true;
    let effectivePaymentRef = paymentReference || null;
    let verifiedPaymentInfo: any = null;

    if (event.isPaid && event.ticketPrice > 0) {
      if (paymentReference || screenshotUrl || screenshotBase64) {
        verifiedPaymentInfo = await PaymentService.verifyPayment({
          event: {
            id: realEventId,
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
        isPaymentSettled = true;
        effectivePaymentRef = verifiedPaymentInfo?.transactionId || paymentReference || null;
      } else if (params.paymentStatus === 'settled') {
        const isAuthorizedOrganizer = event.organizerId === organizerId || userRole === 'admin';
        if (!isAuthorizedOrganizer) {
          const err: any = new Error(
            'Unauthorized: Only the verified event organizer or administrator may manually mark offline payments as settled.'
          );
          err.statusCode = 403;
          err.code = 'UNAUTHORIZED_OFFLINE_SETTLEMENT';
          throw err;
        }
        isPaymentSettled = true;
      } else {
        isPaymentSettled = false;
      }
    }

    const regApprovalStatus = event.requiresApproval ? 'pending' : 'approved';
    const regPaymentStatus = isPaymentSettled ? 'settled' : 'unsettled';

    const regInsert = await client.query(
      `INSERT INTO registrations (event_id, user_id, status, approval_status, answers, payment_reference, payment_status, notification_status)
       VALUES ($1, $2, 'registered', $3, $4, $5, $6, 'pending')
       RETURNING id`,
      [realEventId, userId, regApprovalStatus, JSON.stringify(submittedAnswers), effectivePaymentRef, regPaymentStatus]
    );
    const registrationId = regInsert.rows[0].id;

    if (isPaymentSettled && regApprovalStatus === 'approved') {
      const issued = await issueManualTicketAndPayment(client, {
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
      });
      issuedTicketCode = issued.issuedTicketCode;
      issuedQrDataUrl = issued.issuedQrDataUrl;
    }

    const jobPayload = {
      toEmail: cleanEmail,
      fullName: cleanName,
      eventTitle: event.title,
      ...(isExistingUser ? {} : { encryptedInitialPassword }),
      ticketCode: issuedTicketCode || undefined,
      qrDataUrl: issuedQrDataUrl || undefined,
      isPaymentPending: !isPaymentSettled,
      eventId: realEventId,
    };

    await NotificationQueueService.enqueueJob(client, {
      registrationId,
      recipientEmail: cleanEmail,
      recipientName: cleanName,
      jobType: isExistingUser ? 'manual_registration_existing_user' : 'manual_registration_new_user',
      payload: jobPayload,
    });

    await client.query('COMMIT');
    console.log(`[CheckinService] ⚡ Manual registration committed in ${Date.now() - regStartTime}ms (Registration ID: ${registrationId}).`);
    NotificationQueueService.triggerAsyncProcessing();

    await invalidateCheckinCaches(realEventId, eventId, userId);

    let updatedAttendee: any = null;
    try {
      updatedAttendee = await lookupAttendee(realEventId, userId);
    } catch {
      updatedAttendee = {
        id: userId,
        attendeeId: userId,
        registrationId,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        status: 'registered',
        paymentStatus: regPaymentStatus,
        answers: submittedAnswers,
        notificationStatus: 'pending',
      };
    }

    return {
      success: true,
      message: isExistingUser
        ? `Successfully registered "${cleanName}"! Registration confirmed; invitation email queued.`
        : `Successfully registered "${cleanName}"! Registration confirmed; account setup email queued.`,
      isExistingUser,
      isPaymentSettled,
      notificationStatus: 'pending',
      registrationId,
      rosterItem: updatedAttendee,
    };
  } catch (err: any) {
    await client.query('ROLLBACK');
    if (err.code === '23505' && String(err.detail || '').includes('unique_event_user_registration')) {
      const conflictErr: any = new Error('This attendee is already registered for this event.');
      conflictErr.statusCode = 409;
      conflictErr.code = 'ALREADY_REGISTERED';
      throw conflictErr;
    }
    throw err;
  } finally {
    client.release();
  }
}
