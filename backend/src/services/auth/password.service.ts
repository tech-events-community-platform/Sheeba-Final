import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { query } from '../../config/db';
import { IUser } from '../../types';
import { signAuthToken } from '../../utils/jwt.util';
import { EmailService } from '../email.service';
import { AuditService } from '../audit.service';
import { computeUserStats, formatUserResponse } from './userFormatter';
import { validateOtpRecord } from './otpHelper';

export async function forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
  const cleanEmail = email.toLowerCase().trim();
  const result = await query<IUser>(
    'SELECT id, email, full_name FROM users WHERE LOWER(email) = LOWER($1)',
    [cleanEmail]
  );

  if (result.rowCount && result.rowCount > 0) {
    const user = result.rows[0];
    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const expiryMinutes = parseInt(process.env.OTP_EXPIRATION_MINUTES || '3', 10);
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    await query('DELETE FROM otp_verifications WHERE LOWER(email) = LOWER($1) AND purpose = $2', [
      cleanEmail,
      'password_reset',
    ]);

    await query(
      `INSERT INTO otp_verifications (email, otp_code, expires_at, attempts, purpose)
       VALUES (LOWER($1), $2, $3, 0, 'password_reset')`,
      [cleanEmail, otpCode, expiresAt]
    );

    try {
      await EmailService.sendForgotPasswordOtpEmail(user.email, otpCode, user.full_name || 'User');
    } catch (e) {
      console.warn('Password reset OTP email dispatch error:', e);
    }
  }

  return {
    success: true,
    message: 'If an account exists with that email, a 6-digit verification code has been dispatched. It will expire in 3 minutes.',
  };
}

export async function verifyForgotPasswordOtp(email: string, otp: string): Promise<{ success: boolean; message: string }> {
  const record = await validateOtpRecord({
    email,
    otp,
    purpose: 'password_reset',
    notFoundMessage: 'No active verification code found for this email. Please request a new code.',
    expiredMessage: 'The verification code has expired (3-minute limit). Please request a fresh one.',
  });

  await query('UPDATE otp_verifications SET is_verified = TRUE WHERE id = $1', [record.id]);

  return {
    success: true,
    message: 'Code verified successfully! Please enter your new password below.',
  };
}

export async function resetPassword(
  tokenOrData: { token?: string; email?: string; otp?: string; newPassword?: string } | string,
  maybePassword?: string
): Promise<{ success: boolean; message: string }> {
  const token = typeof tokenOrData === 'string' ? tokenOrData : tokenOrData.token;
  const email = typeof tokenOrData === 'string' ? undefined : tokenOrData.email;
  const otp = typeof tokenOrData === 'string' ? undefined : tokenOrData.otp;
  const newPassword = typeof tokenOrData === 'string' ? maybePassword || '' : tokenOrData.newPassword || '';

  if (!newPassword || newPassword.length < 6) {
    const err: any = new Error('New password must be at least 6 characters long.');
    err.statusCode = 400;
    throw err;
  }

  if (email && otp) {
    const cleanEmail = email.toLowerCase().trim();
    const record = await validateOtpRecord({
      email: cleanEmail,
      otp,
      purpose: 'password_reset',
      notFoundMessage: 'No active verification code found for this email. Please request a new one.',
      expiredMessage: 'The verification code has expired (3-minute limit). Please request a fresh one.',
      allowPreVerified: true,
    });

    const userRes = await query<IUser>('SELECT id, full_name, email FROM users WHERE LOWER(email) = LOWER($1)', [cleanEmail]);
    if (!userRes.rowCount || userRes.rowCount === 0) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('No user account found with this email.');
      err.statusCode = 404;
      throw err;
    }

    const user = userRes.rows[0];
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, user.id]);
    await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);

    try {
      await EmailService.sendPasswordChangedNotificationEmail(cleanEmail, user.full_name);
    } catch (emailErr) {
      console.warn('[AuthService] ⚠️ Failed to send password changed confirmation email:', emailErr);
    }

    return {
      success: true,
      message: 'Your password has been reset successfully. You may now log in.',
    };
  }

  if (token) {
    const cleanToken = token.trim();
    const tokenHash = crypto.createHash('sha256').update(cleanToken).digest('hex');

    let tokenRes = await query('SELECT id, user_id, expires_at FROM password_reset_tokens WHERE token = $1', [tokenHash]);
    let matchedRecord = tokenRes.rowCount && tokenRes.rowCount > 0 ? tokenRes.rows[0] : null;

    if (!matchedRecord) {
      const legacyRes = await query('SELECT id, user_id, expires_at FROM password_reset_tokens WHERE token = $1', [cleanToken]);
      if (legacyRes.rowCount && legacyRes.rowCount > 0) {
        matchedRecord = legacyRes.rows[0];
      }
    }

    if (!matchedRecord) {
      const err: any = new Error('Invalid or expired password reset token.');
      err.statusCode = 400;
      throw err;
    }

    const { id: tokenId, user_id, expires_at } = matchedRecord;
    if (new Date() > new Date(expires_at)) {
      const err: any = new Error('Password reset token has expired.');
      err.statusCode = 400;
      throw err;
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2', [passwordHash, user_id]);
    await query('DELETE FROM password_reset_tokens WHERE id = $1', [tokenId]);

    return {
      success: true,
      message: 'Password has been set successfully. You may now log in.',
    };
  }

  const err: any = new Error('Reset token or email with OTP verification code is required.');
  err.statusCode = 400;
  throw err;
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; message: string; token?: string; user?: any }> {
  if (!newPassword || newPassword.length < 6) {
    const err: any = new Error('New password must be at least 6 characters long.');
    err.statusCode = 400;
    throw err;
  }

  const userRes = await query<{
    id: string;
    email: string;
    full_name: string;
    password_hash: string;
  }>('SELECT id, email, full_name, password_hash FROM users WHERE id = $1', [userId]);

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error('User account not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = userRes.rows[0];

  if (user.password_hash) {
    if (!currentPassword) {
      const err: any = new Error('Current password is required.');
      err.statusCode = 400;
      throw err;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isMatch) {
      const err: any = new Error('Current password is incorrect.');
      err.statusCode = 400;
      throw err;
    }
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPassword, salt);

  await query('UPDATE users SET password_hash = $1, must_change_password = FALSE, updated_at = NOW() WHERE id = $2', [
    passwordHash,
    user.id,
  ]);

  try {
    await EmailService.sendPasswordChangedNotificationEmail(user.email, user.full_name);
  } catch (emailErr) {
    console.warn('[AuthService] ⚠️ Failed to dispatch password changed confirmation email:', emailErr);
  }

  const updatedUserRes = await query<IUser>(
    `SELECT id, email, full_name, role, phone, bio, organization, company_name, industry_category, company_phone, company_website, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, organizer_bio, organizer_socials, must_change_password, created_at, updated_at
     FROM users WHERE id = $1`,
    [user.id]
  );
  const updatedRaw = updatedUserRes.rows[0];
  const stats = await computeUserStats(user.id);
  const userFormatted = formatUserResponse(updatedRaw, stats);

  const token = signAuthToken({
    userId: user.id,
    email: user.email,
    role: (userFormatted.role?.toLowerCase() || 'attendee') as any,
    fullName: user.full_name,
    mustChangePassword: false,
  });

  await AuditService.logAction({
    action: 'PASSWORD_CHANGED',
    category: 'AUTH_SECURITY',
    entityType: 'user',
    entityId: user.id,
    entityTitle: user.full_name,
    performedBy: user.id,
    performedByName: user.full_name,
    performedByEmail: user.email,
    details: 'Account password changed successfully',
  });

  return {
    success: true,
    message: 'Password changed successfully. A confirmation email has been sent.',
    token,
    user: userFormatted,
  };
}
