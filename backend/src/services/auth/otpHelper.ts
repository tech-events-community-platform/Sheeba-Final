import crypto from 'crypto';
import { query } from '../../config/db';
import { IUser, UserRole } from '../../types';
import { signAuthToken } from '../../utils/jwt.util';
import { EmailService } from '../email.service';
import { AuditService } from '../audit.service';
import { formatUserResponse } from './userFormatter';

export async function validateOtpRecord(options: {
  email: string;
  otp: string;
  purpose?: string;
  notFoundMessage: string;
  expiredMessage: string;
  allowPreVerified?: boolean;
}) {
  const cleanEmail = options.email.toLowerCase().trim();
  const cleanOtp = options.otp.trim();

  const sql = options.purpose
    ? `SELECT id, otp_code, expires_at, attempts, metadata, is_verified
       FROM otp_verifications
       WHERE LOWER(email) = LOWER($1) AND purpose = $2
       ORDER BY created_at DESC LIMIT 1`
    : `SELECT id, otp_code, expires_at, attempts, metadata, is_verified
       FROM otp_verifications
       WHERE LOWER(email) = LOWER($1)
       ORDER BY created_at DESC LIMIT 1`;

  const otpRes = await query(sql, options.purpose ? [cleanEmail, options.purpose] : [cleanEmail]);

  if (!otpRes.rowCount || otpRes.rowCount === 0) {
    const err: any = new Error(options.notFoundMessage);
    err.statusCode = 400;
    throw err;
  }

  const record = otpRes.rows[0];

  if (record.attempts >= 5) {
    await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
    const err: any = new Error(
      options.purpose === 'registration'
        ? 'Too many failed attempts. Please register again.'
        : 'Too many failed attempts. Please request a new verification code.'
    );
    err.statusCode = 429;
    throw err;
  }

  if (new Date() > new Date(record.expires_at)) {
    await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
    const err: any = new Error(options.expiredMessage);
    err.statusCode = 400;
    throw err;
  }

  const alreadyVerified = options.allowPreVerified && record.is_verified;
  if (!alreadyVerified && record.otp_code !== cleanOtp) {
    await query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [record.id]);
    const remaining = 5 - (record.attempts + 1);
    const err: any = new Error(`Invalid verification code. You have ${remaining} attempt(s) remaining.`);
    err.statusCode = 400;
    throw err;
  }

  return record;
}

export async function verifyRegistrationOtp(data: {
  email: string;
  otp: string;
}): Promise<{ user: any; token: string; message: string }> {
  const cleanEmail = data.email.toLowerCase().trim();
  const record = await validateOtpRecord({
    email: cleanEmail,
    otp: data.otp,
    purpose: 'registration',
    notFoundMessage: 'No pending registration found for this email. Please register again.',
    expiredMessage: 'Verification code has expired (3-minute limit). Please register again or request a new code.',
  });

  const meta = typeof record.metadata === 'string' ? JSON.parse(record.metadata) : record.metadata || {};

  const existing = await query<IUser>('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [cleanEmail]);
  if (existing.rowCount && existing.rowCount > 0) {
    await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
    const err: any = new Error('An account with this email already exists. Please sign in.');
    err.statusCode = 409;
    throw err;
  }

  const customAvatar = meta.avatar_url || meta.company_logo || meta.companyLogo || meta.organization_logo || meta.logo_url;
  const avatarUrl =
    customAvatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(meta.full_name || 'Attendee')}&background=63474D&color=fff`;

  const userRole = (meta.role || 'attendee').toLowerCase();
  const isExhibitorReg = Boolean(meta.is_exhibitor_registration);

  const result = await query<IUser>(
    `INSERT INTO users (
      email, password_hash, full_name, role, phone, bio, organization,
      avatar_url, visibility, member_since, is_active, approval_status,
      is_organizer, organizer_approval_status,
      is_exhibitor, company_name, industry_category
     )
     VALUES (LOWER($1), $2, $3, $9, $4, $5, $6, $7, 'public', 'August 2026', TRUE, 'approved', FALSE, 'none', $8, $6, $10)
     RETURNING id, email, full_name, role, phone, bio, organization, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, is_exhibitor, company_name, industry_category, created_at, updated_at`,
    [
      cleanEmail,
      meta.password_hash,
      meta.full_name,
      meta.phone || null,
      meta.bio || null,
      meta.organization || null,
      avatarUrl,
      isExhibitorReg,
      userRole,
      meta.industry_category || null,
    ]
  );

  const rawUser = result.rows[0];
  await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);

  const token = signAuthToken({
    userId: rawUser.id,
    email: rawUser.email,
    role: (rawUser.role || userRole) as UserRole,
    fullName: rawUser.full_name,
  });

  const user = formatUserResponse(rawUser);

  try {
    await EmailService.sendWelcomeEmail(rawUser.email, rawUser.full_name || 'Attendee');
  } catch (emailErr) {
    console.warn('Welcome email dispatch failed:', emailErr);
  }

  await AuditService.logAction({
    action: 'USER_REGISTERED',
    category: 'AUTH_SECURITY',
    entityType: 'user',
    entityId: rawUser.id,
    entityTitle: rawUser.full_name,
    performedBy: rawUser.id,
    performedByName: rawUser.full_name,
    performedByEmail: rawUser.email,
    performedByRole: rawUser.role,
    details: `New account registered successfully with role: ${rawUser.role}`,
    metadata: { role: rawUser.role, email: rawUser.email },
  });

  return {
    user,
    token,
    message: 'Account verified and registered successfully! Welcome to Sheeba.',
  };
}

export async function resendRegistrationOtp(email: string): Promise<{ success: boolean; message: string }> {
  const cleanEmail = email.toLowerCase().trim();

  const existingUser = await query('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [cleanEmail]);
  if (existingUser.rowCount && existingUser.rowCount > 0) {
    const err: any = new Error('An account with this email is already registered and verified. Please sign in.');
    err.statusCode = 409;
    throw err;
  }

  const otpRes = await query(
    `SELECT id, metadata FROM otp_verifications
     WHERE LOWER(email) = LOWER($1) AND purpose = 'registration'
     ORDER BY created_at DESC LIMIT 1`,
    [cleanEmail]
  );

  if (!otpRes.rowCount || otpRes.rowCount === 0) {
    const err: any = new Error('No pending registration found for this email. Please submit your registration first.');
    err.statusCode = 400;
    throw err;
  }

  const record = otpRes.rows[0];
  const meta = typeof record.metadata === 'string' ? JSON.parse(record.metadata) : record.metadata || {};

  const otpCode = crypto.randomInt(100000, 1000000).toString();
  const expiryMinutes = parseInt(process.env.OTP_EXPIRATION_MINUTES || '3', 10);
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  await query(
    'UPDATE otp_verifications SET otp_code = $1, expires_at = $2, attempts = 0, created_at = NOW() WHERE id = $3',
    [otpCode, expiresAt, record.id]
  );

  await EmailService.sendAttendeeRegistrationOtpEmail(cleanEmail, otpCode, meta.full_name || 'Attendee');

  return {
    success: true,
    message: `A fresh 6-digit verification code has been dispatched to your email. It will expire in ${expiryMinutes} minutes.`,
  };
}
