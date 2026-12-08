import bcrypt from 'bcryptjs';
import { query } from '../../config/db';
import { UserRole } from '../../types';
import { EventService } from '../event.service';
import { NotificationQueueService } from '../notificationQueue.service';
import { generateRandomInitialPassword, encryptCredential } from '../../utils/credential.util';

export async function resendManualNotification(params: {
  eventId: string;
  registrationId: string;
  organizerId: string;
  userRole?: UserRole;
}): Promise<{ success: boolean; message: string }> {
  const { eventId, registrationId, organizerId, userRole } = params;

  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  if (event.organizerId !== organizerId && userRole && userRole !== 'admin') {
    const err: any = new Error('Unauthorized. You are not the organizer of this event.');
    err.statusCode = 403;
    throw err;
  }

  const cooldownRes = await query(
    `UPDATE registrations 
     SET notification_sent_at = NOW() 
     WHERE id = $1 AND (notification_sent_at IS NULL OR notification_sent_at < NOW() - INTERVAL '2 minutes')
     RETURNING id, notification_sent_at`,
    [registrationId]
  );

  if (!cooldownRes.rowCount || cooldownRes.rowCount === 0) {
    const err: any = new Error(
      'Notification resend cooldown active. Please wait 2 minutes between notification attempts for this registration.'
    );
    err.statusCode = 429;
    err.code = 'RESEND_COOLDOWN_ACTIVE';
    throw err;
  }

  const regRes = await query(
    `SELECT r.id, r.event_id, r.user_id, r.payment_status, r.approval_status,
            u.email, u.full_name, u.password_hash, u.google_id, u.must_change_password,
            t.ticket_code, t.qr_code_data_url
     FROM registrations r
     JOIN users u ON r.user_id = u.id
     LEFT JOIN tickets t ON t.registration_id = r.id
     WHERE r.id = $1 AND r.event_id = $2`,
    [registrationId, event.id]
  );

  if (!regRes.rowCount || regRes.rowCount === 0) {
    const err: any = new Error('Registration record not found.');
    err.statusCode = 404;
    throw err;
  }

  const reg = regRes.rows[0];
  const isPaymentSettled = reg.payment_status === 'settled';
  const isNewUserNeedingSetup = Boolean(reg.must_change_password);

  let jobPayload: Record<string, any>;
  let jobType: 'manual_registration_new_user' | 'manual_registration_existing_user';

  if (isNewUserNeedingSetup) {
    jobType = 'manual_registration_new_user';
    const freshInitialPassword = generateRandomInitialPassword(12);
    const salt = await bcrypt.genSalt(10);
    const newHash = await bcrypt.hash(freshInitialPassword, salt);

    await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [newHash, reg.user_id]);
    const encryptedInitialPassword = encryptCredential(freshInitialPassword);

    jobPayload = {
      toEmail: reg.email,
      fullName: reg.full_name,
      eventTitle: event.title,
      encryptedInitialPassword,
      ticketCode: reg.ticket_code || undefined,
      qrDataUrl: reg.qr_code_data_url || undefined,
      isPaymentPending: !isPaymentSettled,
      eventId: event.id,
    };
  } else {
    jobType = 'manual_registration_existing_user';
    jobPayload = {
      toEmail: reg.email,
      fullName: reg.full_name,
      eventTitle: event.title,
      ticketCode: reg.ticket_code || undefined,
      qrDataUrl: reg.qr_code_data_url || undefined,
      isPaymentPending: !isPaymentSettled,
      eventId: event.id,
    };
  }

  await query(`UPDATE registrations SET notification_status = 'pending', notification_error = NULL WHERE id = $1`, [
    registrationId,
  ]);

  await NotificationQueueService.enqueueJob(
    { query },
    {
      registrationId,
      recipientEmail: reg.email,
      recipientName: reg.full_name,
      jobType,
      payload: jobPayload,
    }
  );

  NotificationQueueService.triggerAsyncProcessing();

  return {
    success: true,
    message: `Registration notification queued for delivery to ${reg.email}.`,
  };
}
