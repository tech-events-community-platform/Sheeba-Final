import bcrypt from 'bcryptjs';
import { query } from '../../config/db';
import { IUser, ISponsorRegistration } from '../../types';
import { EmailService } from '../email.service';
import { AuditService } from '../audit.service';
import { formatUserResponse } from './userFormatter';
import { validateOtpRecord } from './otpHelper';

export async function registerSponsor(data: ISponsorRegistration): Promise<{ user: any; message: string }> {
  const {
    full_name,
    email,
    password,
    company_name,
    industry_category,
    company_phone,
    company_website = null,
    company_description,
    company_logo = null,
    sponsorship_objectives = [],
    target_audience = [],
    preferred_event_categories = [],
    skills_and_interests = [],
    preferred_locations = [],
    budget_range = null,
    preferred_benefits = [],
    additional_preferences = {},
  } = data;

  if (!full_name || !email || !password || !company_name || !industry_category || !company_phone) {
    const err: any = new Error('All required sponsor fields must be provided.');
    err.statusCode = 400;
    throw err;
  }
  if (!company_description || !company_description.trim()) {
    const err: any = new Error('Company description is required.');
    err.statusCode = 400;
    throw err;
  }
  if (!Array.isArray(sponsorship_objectives) || sponsorship_objectives.length === 0) {
    const err: any = new Error('Please select at least one sponsorship objective.');
    err.statusCode = 400;
    throw err;
  }
  if (!Array.isArray(target_audience) || target_audience.length === 0) {
    const err: any = new Error('Please select at least one target audience.');
    err.statusCode = 400;
    throw err;
  }
  if (!Array.isArray(preferred_event_categories) || preferred_event_categories.length === 0) {
    const err: any = new Error('Please select at least one preferred event category.');
    err.statusCode = 400;
    throw err;
  }
  if (!Array.isArray(skills_and_interests) || skills_and_interests.length === 0) {
    const err: any = new Error('Please select or enter at least one skill or interest.');
    err.statusCode = 400;
    throw err;
  }

  const cleanEmail = email.toLowerCase().trim();
  const existing = await query<IUser>(
    'SELECT id, role, approval_status FROM users WHERE LOWER(email) = LOWER($1)',
    [cleanEmail]
  );

  if (existing.rowCount && existing.rowCount > 0) {
    const err: any = new Error(
      'An account with this email address already exists. Please sign in or use a dedicated corporate email.'
    );
    err.statusCode = 409;
    throw err;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const avatarUrl =
    company_logo && company_logo.trim()
      ? company_logo.trim()
      : `https://ui-avatars.com/api/?name=${encodeURIComponent(company_name)}&background=63474D&color=FFA686`;

  const targetInterests = Array.from(
    new Set([...skills_and_interests, ...preferred_event_categories, industry_category].filter(Boolean))
  );

  const preferredEventTypes = preferred_event_categories.map((c) => {
    const lower = c.toLowerCase();
    if (lower.includes('hackathon')) return 'hackathon';
    if (lower.includes('workshop')) return 'workshop';
    if (lower.includes('conference')) return 'conference';
    if (lower.includes('meetup')) return 'meetup';
    return lower;
  });

  const sponsorPreferences = {
    targetInterests,
    targetSkills: skills_and_interests,
    sponsorshipObjectives: sponsorship_objectives,
    preferredEventTypes,
    targetAudience: target_audience,
    preferredLocations: preferred_locations || [],
    maxBudget: budget_range ? Number(budget_range) : null,
    preferredBenefits: preferred_benefits || [],
    additionalPreferences: additional_preferences || {},
  };

  const result = await query<IUser>(
    `INSERT INTO users (
      email, password_hash, full_name, role, phone, organization,
      company_name, industry_category, company_phone, company_website,
      avatar_url, visibility, member_since, is_active, approval_status,
      bio, sponsor_preferences
     )
     VALUES (LOWER($1), $2, $3, 'sponsor', $4, $5, $5, $6, $4, $7, $8, 'public', 'September 2026', FALSE, 'pending', $9, $10)
     RETURNING *`,
    [
      cleanEmail,
      passwordHash,
      full_name.trim(),
      company_phone.trim(),
      company_name.trim(),
      industry_category.trim(),
      company_website ? company_website.trim() : null,
      avatarUrl,
      company_description.trim(),
      JSON.stringify(sponsorPreferences),
    ]
  );

  const rawUser = result.rows[0];
  const user = formatUserResponse(rawUser);

  try {
    await EmailService.sendSponsorApplicationReceivedEmail(cleanEmail, full_name.trim(), company_name.trim());
  } catch (e) {
    console.warn('Failed to send sponsor application email:', e);
  }

  await AuditService.logAction({
    action: 'SPONSOR_REGISTERED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: rawUser.id,
    entityTitle: company_name.trim(),
    performedBy: rawUser.id,
    performedByName: full_name.trim(),
    performedByEmail: cleanEmail,
    performedByRole: 'sponsor',
    details: `Corporate sponsor registration submitted: ${company_name.trim()} (${industry_category.trim()})`,
    metadata: { companyName: company_name.trim(), industryCategory: industry_category.trim() },
  });

  return {
    user,
    message:
      'Your application will be reviewed shortly. Wait a few moments until Sheeba Administration approves you...',
  };
}

export async function sendPasswordResetOtp(email: string): Promise<{ success: boolean; message: string }> {
  const cleanEmail = email.toLowerCase().trim();
  const userRes = await query<IUser>(
    'SELECT id, email, full_name, role, company_name FROM users WHERE LOWER(email) = LOWER($1)',
    [cleanEmail]
  );

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error(
      'No registered sponsor account found with this email address. Please check your spelling or apply to become a sponsor.'
    );
    err.statusCode = 404;
    throw err;
  }

  const user = userRes.rows[0];
  if (user.role?.toLowerCase() !== 'sponsor') {
    const err: any = new Error(
      'This email belongs to an Attendee or Organizer account. Please use the standard password reset on the main login page.'
    );
    err.statusCode = 400;
    throw err;
  }

  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await query('DELETE FROM otp_verifications WHERE LOWER(email) = LOWER($1)', [cleanEmail]);
  await query(
    'INSERT INTO otp_verifications (email, otp_code, expires_at, attempts) VALUES (LOWER($1), $2, $3, 0)',
    [cleanEmail, otpCode, expiresAt]
  );

  await EmailService.sendSponsorOtpEmail(cleanEmail, otpCode, user.full_name || user.company_name || 'Partner');

  return {
    success: true,
    message: 'A 6-digit verification code has been sent to your email. It will expire in 15 minutes.',
  };
}

export async function verifySponsorOtp(email: string, otp: string): Promise<{ success: boolean; message: string }> {
  const record = await validateOtpRecord({
    email,
    otp,
    notFoundMessage: 'No active verification code found for this email. Please request a new code.',
    expiredMessage: 'The verification code has expired. Please request a fresh one.',
  });

  await query('UPDATE otp_verifications SET is_verified = TRUE WHERE id = $1', [record.id]);

  return {
    success: true,
    message: 'Code verified successfully! Please enter your new password below.',
  };
}

export async function verifyOtpAndResetPassword(
  email: string,
  otp: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  const cleanEmail = email.toLowerCase().trim();
  const record = await validateOtpRecord({
    email: cleanEmail,
    otp,
    notFoundMessage: 'No active verification code found for this email. Please request a new code.',
    expiredMessage: 'The verification code has expired. Please request a fresh one.',
  });

  if (!newPassword || newPassword.length < 6) {
    const err: any = new Error('New password must be at least 6 characters.');
    err.statusCode = 400;
    throw err;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(newPassword, salt);

  await query('UPDATE users SET password_hash = $1, updated_at = NOW() WHERE LOWER(email) = LOWER($2)', [
    passwordHash,
    cleanEmail,
  ]);
  await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);

  const sponsorUserRes = await query<IUser>('SELECT id, full_name, email FROM users WHERE LOWER(email) = LOWER($1)', [
    cleanEmail,
  ]);
  if (sponsorUserRes.rowCount && sponsorUserRes.rows[0]) {
    try {
      await EmailService.sendPasswordChangedNotificationEmail(cleanEmail, sponsorUserRes.rows[0].full_name);
    } catch (emailErr) {
      console.warn('[AuthService] ⚠️ Failed to send password changed confirmation email:', emailErr);
    }
  }

  return {
    success: true,
    message: 'Your password has been successfully reset. You may now log in with your new password.',
  };
}
