import { EmailService } from '../email.service';
import { decryptCredential } from '../../utils/credential.util';
import { isPermanentFailure, NotificationJobRow, sanitizeErrorMessage } from './queueTypes';

type RunQueryFn = <T extends any = any>(text: string, params?: any[]) => Promise<any>;

export async function executeSingleJob(job: NotificationJobRow, runQuery: RunQueryFn): Promise<void> {
  const startTime = Date.now();
  const payload = typeof job.payload === 'string' ? JSON.parse(job.payload) : job.payload || {};

  try {
    console.log(`[NotificationQueue] 🚀 Processing Job ${job.id} (${job.job_type}) for ${job.recipient_email}...`);

    if (job.job_type === 'manual_registration_new_user') {
      let initialPassword = payload.initialPassword;
      if (!initialPassword && payload.encryptedInitialPassword) {
        try {
          const decrypted = decryptCredential(payload.encryptedInitialPassword);
          if (decrypted) {
            initialPassword = decrypted;
          }
        } catch (decryptErr) {
          console.warn(`[NotificationQueue] Failed to decrypt initial password for job ${job.id}:`, decryptErr);
        }
      }

      await EmailService.sendManualRegistrationNewUserEmail({
        toEmail: payload.toEmail || job.recipient_email,
        fullName: payload.fullName || job.recipient_name || '',
        eventTitle: payload.eventTitle || '',
        initialPassword: initialPassword || undefined,
        passwordSetupLink: payload.passwordSetupLink || undefined,
        ticketCode: payload.ticketCode,
        qrDataUrl: payload.qrDataUrl,
        isPaymentPending: payload.isPaymentPending,
        eventId: payload.eventId,
      });
    } else if (job.job_type === 'manual_registration_existing_user') {
      await EmailService.sendManualRegistrationExistingUserEmail({
        toEmail: payload.toEmail || job.recipient_email,
        fullName: payload.fullName || job.recipient_name || '',
        eventTitle: payload.eventTitle || '',
        ticketCode: payload.ticketCode,
        qrDataUrl: payload.qrDataUrl,
        isPaymentPending: payload.isPaymentPending,
        eventId: payload.eventId,
      });
    } else {
      throw new Error(`Unsupported notification job type: ${job.job_type}`);
    }

    const elapsedMs = Date.now() - startTime;
    console.log(`[NotificationQueue] ✅ Job ${job.id} dispatched successfully in ${elapsedMs}ms.`);

    const sanitizedPayload = { ...payload };
    delete sanitizedPayload.encryptedInitialPassword;
    delete sanitizedPayload.initialPassword;

    await runQuery(
      `UPDATE notification_outbox
       SET status = 'sent',
           locked_at = NULL,
           last_error = NULL,
           payload = $1,
           updated_at = NOW()
       WHERE id = $2`,
      [JSON.stringify(sanitizedPayload), job.id]
    );

    if (job.registration_id) {
      await runQuery(
        `UPDATE registrations
         SET notification_status = 'sent',
             notification_sent_at = NOW(),
             notification_error = NULL
         WHERE id = $1`,
        [job.registration_id]
      );
    }
  } catch (deliveryErr: any) {
    const elapsedMs = Date.now() - startTime;
    const sanitizedError = sanitizeErrorMessage(deliveryErr);
    const isPermanent = isPermanentFailure(deliveryErr);
    const nextAttempt = job.attempts + 1;
    const hasExceededAttempts = nextAttempt >= job.max_attempts;

    console.warn(
      `[NotificationQueue] ⚠️ Job ${job.id} failed after ${elapsedMs}ms (attempt ${nextAttempt}/${job.max_attempts}). Permanent: ${isPermanent}. Error: ${sanitizedError}`
    );

    if (isPermanent || hasExceededAttempts) {
      const sanitizedPayload = { ...payload };
      delete sanitizedPayload.encryptedInitialPassword;
      delete sanitizedPayload.initialPassword;

      await runQuery(
        `UPDATE notification_outbox
         SET status = 'failed',
             attempts = attempts + 1,
             locked_at = NULL,
             last_error = $1,
             payload = $2,
             updated_at = NOW()
         WHERE id = $3`,
        [sanitizedError, JSON.stringify(sanitizedPayload), job.id]
      );

      if (job.registration_id) {
        await runQuery(
          `UPDATE registrations
           SET notification_status = 'failed',
               notification_error = $1
           WHERE id = $2`,
          [sanitizedError, job.registration_id]
        );
      }
    } else {
      const backoffSeconds = Math.min(300, Math.max(10, Math.pow(2, nextAttempt) * 10));

      await runQuery(
        `UPDATE notification_outbox
         SET status = 'retry',
             attempts = attempts + 1,
             next_run_at = NOW() + ($1 || ' seconds')::INTERVAL,
             locked_at = NULL,
             last_error = $2,
             updated_at = NOW()
         WHERE id = $3`,
        [backoffSeconds, sanitizedError, job.id]
      );

      if (job.registration_id) {
        await runQuery(
          `UPDATE registrations
           SET notification_status = 'pending',
               notification_error = $1
           WHERE id = $2`,
          [`Retrying (${nextAttempt}/${job.max_attempts}): ${sanitizedError}`, job.registration_id]
        );
      }
    }
  }
}
