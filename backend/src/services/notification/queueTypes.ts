export type NotificationJobType =
  | 'manual_registration_new_user'
  | 'manual_registration_existing_user';

export type NotificationJobStatus = 'pending' | 'processing' | 'sent' | 'failed' | 'retry';

export interface NotificationJobRow {
  id: string;
  registration_id: string | null;
  recipient_email: string;
  recipient_name: string | null;
  job_type: NotificationJobType;
  payload: Record<string, any>;
  status: NotificationJobStatus;
  attempts: number;
  max_attempts: number;
  next_run_at: Date;
  last_error: string | null;
  locked_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export interface EnqueueJobParams {
  registrationId?: string | null;
  recipientEmail: string;
  recipientName?: string | null;
  jobType: NotificationJobType;
  payload: Record<string, any>;
  maxAttempts?: number;
}

export function sanitizeErrorMessage(err: any): string {
  if (!err) return 'Unknown error occurred during email delivery.';
  const raw = String(err?.message || err || '');
  const sanitized = raw
    .replace(/token=[a-zA-Z0-9_\-]+/gi, 'token=[REDACTED]')
    .replace(/api-key=[a-zA-Z0-9_\-]+/gi, 'api-key=[REDACTED]')
    .replace(/xkeysib-[a-zA-Z0-9_\-]+/gi, '[REDACTED_API_KEY]')
    .replace(/https?:\/\/[^\s]+/g, '[REDACTED_URL]')
    .trim();

  return sanitized.length > 255 ? `${sanitized.substring(0, 252)}...` : sanitized;
}

export function isPermanentFailure(err: any): boolean {
  const message = (err?.message || '').toLowerCase();
  const status = err?.status || err?.statusCode || 0;

  if (status === 400 || status === 404 || status === 422) return true;
  if (message.includes('invalid email') || message.includes('malformed') || message.includes('syntax')) {
    return true;
  }
  if (message.includes('not a valid email') || message.includes('does not exist')) {
    return true;
  }
  if (message.includes('unauthorized sender') || message.includes('domain not verified')) {
    return true;
  }

  return false;
}
