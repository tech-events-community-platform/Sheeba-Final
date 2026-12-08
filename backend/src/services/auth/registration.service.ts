import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { query } from '../../config/db';
import { IUser, UserRole } from '../../types';
import { EmailService } from '../email.service';
import { CacheService } from '../cache.service';
import { formatUserResponse } from './userFormatter';

export async function registerUser(data: {
  email: string;
  password: string;
  full_name: string;
  role?: UserRole | string;
  phone?: string;
  bio?: string;
  organization?: string;
  organization_name?: string;
  organizationName?: string;
  applicant_type?: string;
  applicantType?: string;
  personal_introduction?: string;
  personalIntroduction?: string;
  organization_type?: string;
  organizationType?: string;
  applicant_position?: string;
  applicantPosition?: string;
  position?: string;
  organization_description?: string;
  organizationDescription?: string;
  organization_website?: string;
  organizationWebsite?: string;
  website?: string;
  organization_logo?: string;
  organizationLogo?: string;
  socials?: Record<string, string>;
}): Promise<{ user: any; token: string; isPendingApproval?: boolean; requireOtp?: boolean; email?: string; message?: string }> {
  const { email, password, full_name, phone = null, bio = null, organization = null } = data;

  const normalizedRole = (data.role || 'attendee').toLowerCase();
  if (normalizedRole === 'admin') {
    const err: any = new Error('Administrator accounts cannot be created via public registration.');
    err.statusCode = 403;
    throw err;
  }
  const isOrganizer = normalizedRole === 'organizer';

  const existing = await query<IUser>(
    'SELECT id, role, approval_status, is_active, is_organizer, organizer_approval_status FROM users WHERE LOWER(email) = LOWER($1)',
    [email]
  );

  if (existing.rowCount && existing.rowCount > 0) {
    const existingUser = existing.rows[0];
    const hasOrganizerProfile = Boolean(
      existingUser.is_organizer ||
        existingUser.role?.toLowerCase() === 'organizer' ||
        (existingUser.organizer_approval_status && existingUser.organizer_approval_status !== 'none')
    );

    if (isOrganizer) {
      const err: any = new Error(
        hasOrganizerProfile
          ? 'You already have an organizer account or pending application. Please sign in.'
          : 'An account with this email already exists as an Attendee. Please sign in to your Attendee account and apply to become an organizer in Settings.'
      );
      err.statusCode = 409;
      throw err;
    }
    if (normalizedRole === 'exhibitor') {
      const err: any = new Error(
        'An account with this email already exists. Confirm your password to add the Exhibitor role to your account.'
      );
      err.statusCode = 409;
      err.code = 'EXHIBITOR_EMAIL_EXISTS';
      err.requiresExhibitorRoleAdd = true;
      throw err;
    }
    const err: any = new Error('An account with this email already exists. Please sign in to your account.');
    err.statusCode = 409;
    throw err;
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);
  const orgLogo = (data.organization_logo || data.organizationLogo || '').trim();
  const avatarUrl =
    orgLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(full_name)}&background=63474D&color=fff`;

  if (isOrganizer) {
    const rawType = (data.applicant_type || data.applicantType || '').trim();
    const lowerType = rawType.toLowerCase();
    let normType: 'Individual Organizer' | 'Organization / Institution';
    if (lowerType === 'individual' || lowerType === 'individual organizer') {
      normType = 'Individual Organizer';
    } else if (lowerType === 'organization' || lowerType === 'organization / institution' || lowerType === 'institution') {
      normType = 'Organization / Institution';
    } else if (!rawType && (organization || data.organization_name || data.organizationName)) {
      normType = 'Organization / Institution';
    } else {
      normType = 'Individual Organizer';
    }

    const isIndividual = normType === 'Individual Organizer';
    const personalIntro = (data.personal_introduction || data.personalIntroduction || bio || '').trim();
    const orgName = (organization || data.organization_name || data.organizationName || '').trim();
    const orgType = (data.organization_type || data.organizationType || '').trim();
    const position = (data.applicant_position || data.applicantPosition || data.position || '').trim();
    const orgDesc = (data.organization_description || data.organizationDescription || bio || '').trim();
    const orgWebsite = (data.organization_website || data.organizationWebsite || data.website || '').trim();

    const finalBio = isIndividual ? personalIntro : orgDesc || full_name;
    const finalOrgName = isIndividual ? full_name || 'Individual Organizer' : orgName;
    const finalSocials = data.socials || (orgWebsite ? { website: orgWebsite } : {});

    const result = await query<IUser>(
      `INSERT INTO users (
        email, password_hash, full_name, role, phone, bio, organization,
        avatar_url, visibility, member_since, is_active, approval_status,
        is_organizer, organizer_approval_status, organizer_applied_at,
        applicant_type, organization_type, applicant_position,
        organization_description, organization_website, organization_logo,
        organizer_bio, organizer_socials
       )
       VALUES (
         LOWER($1), $2, $3, 'attendee', $4, $5, $6,
         $7, 'public', 'August 2026', TRUE, 'approved',
         FALSE, 'pending', NOW(),
         $8, $9, $10,
         $11, $12, $13,
         $14, $15
       )
       RETURNING id, email, full_name, role, phone, bio, organization, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, organizer_applied_at, applicant_type, organization_type, applicant_position, organization_description, organization_website, organization_logo, organizer_bio, organizer_socials, organizer_rejection_reason, organizer_info_requested_notes, created_at, updated_at`,
      [
        email,
        passwordHash,
        full_name,
        phone,
        finalBio || null,
        finalOrgName || null,
        avatarUrl,
        normType,
        isIndividual ? null : orgType || null,
        isIndividual ? null : position || null,
        isIndividual ? null : orgDesc || null,
        isIndividual ? null : orgWebsite || null,
        isIndividual ? null : orgLogo || null,
        finalBio || null,
        JSON.stringify(finalSocials),
      ]
    );

    try {
      await CacheService.delPattern('admin:users:*');
      await CacheService.del('admin:dashboard:metrics');
    } catch {}

    const user = formatUserResponse(result.rows[0]);
    return {
      user,
      token: '',
      isPendingApproval: true,
      message:
        'Your organizer application has been submitted and is under review by Sheeba Administration. It is typically reviewed within 1 hour.',
    };
  }

  const otpCode = crypto.randomInt(100000, 1000000).toString();
  const expiryMinutes = parseInt(process.env.OTP_EXPIRATION_MINUTES || '3', 10);
  const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

  await query('DELETE FROM otp_verifications WHERE LOWER(email) = LOWER($1) AND purpose = $2', [
    email.trim(),
    'registration',
  ]);

  await query(
    `INSERT INTO otp_verifications (email, otp_code, expires_at, attempts, purpose, metadata)
     VALUES (LOWER($1), $2, $3, 0, 'registration', $4)`,
    [
      email.trim(),
      otpCode,
      expiresAt,
      JSON.stringify({
        full_name: full_name.trim(),
        password_hash: passwordHash,
        role: normalizedRole,
        phone: phone ? phone.trim() : null,
        bio: bio ? bio.trim() : null,
        organization: organization ? organization.trim() : null,
        industry_category: (data as any).industry_category ? (data as any).industry_category.trim() : null,
        is_exhibitor_registration: normalizedRole === 'exhibitor',
        company_name: organization ? organization.trim() : null,
        avatar_url:
          (data as any).avatar_url ||
          (data as any).companyLogo ||
          (data as any).company_logo ||
          (data as any).organization_logo ||
          (data as any).logo_url ||
          null,
      }),
    ]
  );

  await EmailService.sendAttendeeRegistrationOtpEmail(email.trim(), otpCode, full_name.trim());

  return {
    user: null,
    token: '',
    requireOtp: true,
    email: email.toLowerCase().trim(),
    message: `A 6-digit verification code has been dispatched to your email. It will expire in ${expiryMinutes} minutes.`,
  };
}
