import bcrypt from 'bcryptjs';
import { query } from '../../config/db';
import { IUser } from '../../types';
import { verifyAuthToken } from '../../utils/jwt.util';
import { AuditService } from '../audit.service';
import { CacheService } from '../cache.service';
import { computeUserStats, formatUserResponse } from './userFormatter';

export async function applyForOrganizer(
  userId: string,
  data: {
    applicant_type?: string;
    applicantType?: string;
    organization?: string;
    organization_name?: string;
    organizationName?: string;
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
    personal_introduction?: string;
    personalIntroduction?: string;
    bio?: string;
    phone?: string;
    password?: string;
    applyPassword?: string;
    socials?: Record<string, string>;
  }
): Promise<{ user: any; message: string }> {
  const rawType = (data.applicant_type || data.applicantType || '').trim();
  const isIndividual = rawType.toLowerCase().includes('individual');
  const applicantType = isIndividual ? 'Individual Organizer' : 'Organization / Institution';

  const phone = (data.phone || '').trim();
  const password = data.password || data.applyPassword;
  const personalIntro = (data.personal_introduction || data.personalIntroduction || data.bio || '').trim();
  const orgName = (data.organization || data.organization_name || data.organizationName || '').trim();
  const orgType = (data.organization_type || data.organizationType || '').trim();
  const position = (data.applicant_position || data.applicantPosition || data.position || '').trim();
  const orgDesc = (data.organization_description || data.organizationDescription || data.bio || '').trim();
  const orgWebsite = (data.organization_website || data.organizationWebsite || data.website || '').trim();
  const orgLogo = (data.organization_logo || data.organizationLogo || '').trim();

  const userRes = await query<IUser>(
    'SELECT id, full_name, password_hash, approval_status, organizer_approval_status, avatar_url FROM users WHERE id = $1',
    [userId]
  );

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error('User account not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = userRes.rows[0];

  if (user.password_hash) {
    if (!password) {
      const err: any = new Error('Please confirm with your account password to submit your application.');
      err.statusCode = 401;
      throw err;
    }
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const err: any = new Error('Incorrect password. Please verify your credentials to submit your application.');
      err.statusCode = 401;
      throw err;
    }
  }

  const finalBio = isIndividual ? personalIntro : orgDesc || user.full_name;
  const finalOrgName = isIndividual ? user.full_name || 'Individual Organizer' : orgName;
  const finalSocials = data.socials || (orgWebsite ? { website: orgWebsite } : {});

  const updated = await query<IUser>(
    `UPDATE users
     SET applicant_type = $1,
         organization = $2,
         organization_type = $3,
         applicant_position = $4,
         organization_description = $5,
         organization_website = $6,
         organization_logo = $7,
         organizer_bio = $8,
         bio = COALESCE($8, bio),
         phone = COALESCE(NULLIF($9, ''), phone),
         organizer_socials = $10,
         organizer_approval_status = 'pending',
         is_organizer = FALSE,
         organizer_applied_at = NOW(),
         organizer_rejection_reason = NULL,
         organizer_info_requested_notes = NULL,
         updated_at = NOW()
     WHERE id = $11
     RETURNING id, email, full_name, role, phone, bio, organization, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, organizer_bio, organizer_socials, is_exhibitor, applicant_type, organization_type, applicant_position, organization_description, organization_website, organization_logo, organizer_rejection_reason, organizer_info_requested_notes, organizer_applied_at, created_at, updated_at`,
    [
      applicantType,
      finalOrgName,
      isIndividual ? null : orgType || null,
      isIndividual ? null : position || null,
      isIndividual ? null : orgDesc || null,
      isIndividual ? null : orgWebsite || null,
      isIndividual ? null : orgLogo || null,
      finalBio || null,
      phone || null,
      JSON.stringify(finalSocials),
      userId,
    ]
  );

  const rawUpdated = updated.rows[0];
  const stats = await computeUserStats(rawUpdated.id);

  await AuditService.logAction({
    action: 'ORGANIZER_APPLICATION_SUBMITTED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: rawUpdated.id,
    entityTitle: finalOrgName,
    performedBy: rawUpdated.id,
    performedByName: rawUpdated.full_name,
    performedByEmail: rawUpdated.email,
    performedByRole: rawUpdated.role,
    details: `Organizer application submitted by ${rawUpdated.full_name} (${applicantType})`,
    metadata: { applicantType, organization: finalOrgName },
  });

  return {
    user: formatUserResponse(rawUpdated, stats),
    message:
      'Your organizer application has been submitted and is currently being reviewed by Sheeba administration.',
  };
}

function resolveResponseUserId(token?: string, authenticatedUserId?: string): string {
  let targetUserId = authenticatedUserId;
  if (token) {
    try {
      const payload = verifyAuthToken(token);
      targetUserId = payload.userId;
    } catch {
      const err: any = new Error('Your response link has expired or is invalid. Please contact Sheeba administration.');
      err.statusCode = 401;
      throw err;
    }
  }
  if (!targetUserId) {
    const err: any = new Error('Authentication or valid token is required.');
    err.statusCode = 401;
    throw err;
  }
  return targetUserId;
}

export async function getOrganizerResponseDetails(token?: string, authenticatedUserId?: string) {
  const targetUserId = resolveResponseUserId(token, authenticatedUserId);

  const userRes = await query<IUser>(
    `SELECT id, email, full_name, phone, bio, organization, avatar_url,
            applicant_type, organization_type, applicant_position,
            organization_description, organization_website, organization_logo,
            organizer_bio, organizer_socials, organizer_info_requested_notes,
            organizer_approval_status
     FROM users WHERE id = $1`,
    [targetUserId]
  );

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error('Applicant record not found.');
    err.statusCode = 404;
    throw err;
  }

  const rawUser = userRes.rows[0];
  return {
    applicant: {
      id: rawUser.id,
      fullName: rawUser.full_name,
      email: rawUser.email,
      phone: rawUser.phone || '',
      applicantType: rawUser.applicant_type || 'Organization / Institution',
      organization: rawUser.organization || '',
      organizationType: rawUser.organization_type || '',
      applicantPosition: rawUser.applicant_position || '',
      organizationDescription: rawUser.organization_description || rawUser.bio || '',
      organizationWebsite: rawUser.organization_website || '',
      organizationLogo: rawUser.organization_logo || '',
      personalIntroduction: rawUser.organizer_bio || rawUser.bio || '',
      infoRequestedNotes: rawUser.organizer_info_requested_notes || '',
      approvalStatus: rawUser.organizer_approval_status || 'more_info_needed',
      socials: rawUser.organizer_socials || {},
    },
  };
}

export async function submitOrganizerResponse(data: {
  token?: string;
  authenticatedUserId?: string;
  answer?: string;
  applicant_type?: string;
  applicantType?: string;
  organization?: string;
  organization_name?: string;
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
  personal_introduction?: string;
  personalIntroduction?: string;
  phone?: string;
}) {
  const targetUserId = resolveResponseUserId(data.token, data.authenticatedUserId);

  const userRes = await query<IUser>(
    `SELECT id, email, full_name, phone, organization, organizer_info_requested_notes, organizer_socials, organizer_approval_status
     FROM users WHERE id = $1`,
    [targetUserId]
  );

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error('Application record not found.');
    err.statusCode = 404;
    throw err;
  }

  const existingUser = userRes.rows[0];
  const rawType = (data.applicant_type || data.applicantType || '').trim();
  const isIndividual = rawType.toLowerCase().includes('individual');
  const normApplicantType = isIndividual ? 'Individual Organizer' : 'Organization / Institution';

  const finalPhone = (data.phone || existingUser.phone || '').trim();
  const finalOrgName = isIndividual
    ? existingUser.full_name || 'Individual Organizer'
    : (data.organization || data.organization_name || existingUser.organization || '').trim();
  const finalOrgType = (data.organization_type || data.organizationType || '').trim();
  const finalPosition = (data.applicant_position || data.applicantPosition || data.position || '').trim();
  const finalOrgDesc = (data.organization_description || data.organizationDescription || '').trim();
  const finalOrgWebsite = (data.organization_website || data.organizationWebsite || data.website || '').trim();
  const finalOrgLogo = (data.organization_logo || data.organizationLogo || '').trim();
  const personalIntro = (data.personal_introduction || data.personalIntroduction || '').trim();
  const finalBio = isIndividual ? personalIntro : finalOrgDesc;

  const applicantAnswer = (data.answer || '').trim();
  const existingQuestion = existingUser.organizer_info_requested_notes || '';
  let updatedNotesHistory = existingQuestion;
  if (applicantAnswer) {
    updatedNotesHistory = existingQuestion
      ? `${existingQuestion}\n\n[Applicant Answer]: ${applicantAnswer}`
      : `[Applicant Answer]: ${applicantAnswer}`;
  }

  const currentSocials =
    typeof existingUser.organizer_socials === 'object' && existingUser.organizer_socials !== null
      ? existingUser.organizer_socials
      : {};

  const updatedSocials = {
    ...currentSocials,
    ...(finalOrgWebsite ? { website: finalOrgWebsite } : {}),
    applicant_response: applicantAnswer,
    applicant_responded_at: new Date().toISOString(),
  };

  await query(
    `UPDATE users
     SET applicant_type = $1,
         organization = $2,
         organization_type = $3,
         applicant_position = $4,
         organization_description = $5,
         organization_website = $6,
         organization_logo = $7,
         organizer_bio = $8,
         bio = COALESCE($8, bio),
         phone = COALESCE(NULLIF($9, ''), phone),
         organizer_socials = $10,
         organizer_info_requested_notes = $11,
         organizer_approval_status = 'pending',
         is_organizer = FALSE,
         updated_at = NOW()
     WHERE id = $12`,
    [
      normApplicantType,
      finalOrgName,
      isIndividual ? null : finalOrgType || null,
      isIndividual ? null : finalPosition || null,
      isIndividual ? null : finalOrgDesc || null,
      isIndividual ? null : finalOrgWebsite || null,
      isIndividual ? null : finalOrgLogo || null,
      finalBio || null,
      finalPhone || null,
      JSON.stringify(updatedSocials),
      updatedNotesHistory,
      targetUserId,
    ]
  );

  try {
    await CacheService.delPattern('admin:users:*');
    await CacheService.del('admin:dashboard:metrics');
  } catch {}

  return {
    success: true,
    message:
      'Your response and updated application have been submitted successfully. Sheeba Administration is reviewing your details.',
  };
}
