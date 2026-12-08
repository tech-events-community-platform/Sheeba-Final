import bcrypt from 'bcryptjs';
import { query } from '../../config/db';
import { IUser } from '../../types';
import { signAuthToken } from '../../utils/jwt.util';
import { computeUserStats, formatUserResponse } from './userFormatter';

export async function switchRole(
  userId: string,
  data: {
    targetRole: 'ATTENDEE' | 'ORGANIZER' | 'EXHIBITOR';
    password?: string;
  }
): Promise<{ user: any; token: string }> {
  const { targetRole, password } = data;
  const normalizedTarget = (targetRole || 'ATTENDEE').toUpperCase() as 'ATTENDEE' | 'ORGANIZER' | 'EXHIBITOR';

  const userRes = await query<IUser>(
    `SELECT id, email, password_hash, full_name, role, phone, bio, organization, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, organizer_bio, organizer_socials, is_exhibitor, applicant_type, organization_type, applicant_position, organization_description, organization_website, organization_logo, organizer_rejection_reason, organizer_info_requested_notes, organizer_applied_at, created_at, updated_at
     FROM users WHERE id = $1`,
    [userId]
  );

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error('User account not found.');
    err.statusCode = 404;
    throw err;
  }

  const rawUser = userRes.rows[0];

  if (rawUser.password_hash) {
    if (!password) {
      const err: any = new Error('Please enter your password to switch to this workspace.');
      err.statusCode = 401;
      throw err;
    }
    const isMatch = await bcrypt.compare(password, rawUser.password_hash);
    if (!isMatch) {
      const err: any = new Error('Incorrect password. Credential verification required to change role context.');
      err.statusCode = 401;
      throw err;
    }
  }

  if (normalizedTarget === 'ORGANIZER') {
    const isOrganizer = Boolean(
      rawUser.is_organizer || rawUser.role?.toLowerCase() === 'organizer' || rawUser.role?.toLowerCase() === 'admin'
    );
    const effApproval =
      rawUser.organizer_approval_status && rawUser.organizer_approval_status !== 'none'
        ? rawUser.organizer_approval_status
        : rawUser.approval_status;

    if (!isOrganizer) {
      const err: any = new Error('This account does not have an organizer profile. Please submit an application in your Attendee Settings.');
      err.statusCode = 403;
      throw err;
    }

    if (rawUser.role?.toLowerCase() !== 'admin' && effApproval !== 'approved') {
      const err: any = new Error('Your organizer application is pending administrator review. You will be able to access this workspace once approved.');
      err.statusCode = 403;
      err.isPendingApproval = true;
      throw err;
    }

    const token = signAuthToken({
      userId: rawUser.id,
      email: rawUser.email,
      role: rawUser.role?.toLowerCase() === 'admin' ? 'admin' : 'organizer',
      fullName: rawUser.full_name,
    });

    const stats = await computeUserStats(rawUser.id);
    const userFormatted = formatUserResponse(rawUser, stats);
    userFormatted.role = rawUser.role?.toLowerCase() === 'admin' ? 'ADMIN' : 'ORGANIZER';
    return { user: userFormatted, token };
  }

  if (normalizedTarget === 'EXHIBITOR') {
    const hasExhibitorRole = Boolean(rawUser.is_exhibitor || rawUser.role?.toLowerCase() === 'exhibitor');
    if (!hasExhibitorRole) {
      const err: any = new Error(
        'This account does not have an exhibitor profile. Please complete exhibitor registration to access the Exhibitor Workspace.'
      );
      err.statusCode = 403;
      err.code = 'EXHIBITOR_ROLE_NOT_ACTIVATED';
      throw err;
    }

    const token = signAuthToken({
      userId: rawUser.id,
      email: rawUser.email,
      role: 'exhibitor',
      fullName: rawUser.full_name,
    });

    const stats = await computeUserStats(rawUser.id);
    const userFormatted = formatUserResponse(rawUser, stats);
    userFormatted.role = 'EXHIBITOR';
    return { user: userFormatted, token };
  }

  const token = signAuthToken({
    userId: rawUser.id,
    email: rawUser.email,
    role: rawUser.role?.toLowerCase() === 'admin' ? 'admin' : 'attendee',
    fullName: rawUser.full_name,
  });

  const stats = await computeUserStats(rawUser.id);
  const userFormatted = formatUserResponse(rawUser, stats);
  userFormatted.role = rawUser.role?.toLowerCase() === 'admin' ? 'ADMIN' : 'ATTENDEE';
  return { user: userFormatted, token };
}

export async function addExhibitorRole(
  userId: string,
  data: {
    companyName: string;
    industryCategory: string;
    companyPhone?: string;
    companyWebsite?: string;
    exhibitorDescription?: string;
    password?: string;
    companyLogo?: string;
    logoUrl?: string;
    avatar_url?: string;
  }
): Promise<{ user: any; message: string }> {
  const { companyName, industryCategory, companyPhone, companyWebsite, exhibitorDescription, password } = data;
  const logo = (data.companyLogo || data.logoUrl || data.avatar_url || '').trim() || null;

  if (!companyName || !companyName.trim()) {
    const err: any = new Error('Company / Organization name is required.');
    err.statusCode = 400;
    throw err;
  }
  if (!industryCategory || !industryCategory.trim()) {
    const err: any = new Error('Industry category is required.');
    err.statusCode = 400;
    throw err;
  }

  const userRes = await query<IUser>(
    'SELECT id, email, full_name, password_hash, is_exhibitor, role FROM users WHERE id = $1',
    [userId]
  );

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error('User account not found.');
    err.statusCode = 404;
    throw err;
  }

  const rawUser = userRes.rows[0];

  if (rawUser.password_hash) {
    if (!password) {
      const err: any = new Error('Please confirm with your account password to add the Exhibitor role.');
      err.statusCode = 401;
      throw err;
    }
    const isMatch = await bcrypt.compare(password, rawUser.password_hash);
    if (!isMatch) {
      const err: any = new Error('Incorrect password. Please verify your credentials.');
      err.statusCode = 401;
      throw err;
    }
  }

  const updated = await query<IUser>(
    `UPDATE users
     SET is_exhibitor = TRUE,
         company_name = $1,
         industry_category = $2,
         company_phone = COALESCE($3, company_phone),
         company_website = COALESCE($4, company_website),
         bio = COALESCE($5, bio),
         organization = COALESCE(organization, $1),
         avatar_url = COALESCE($6, avatar_url),
         updated_at = NOW()
     WHERE id = $7
     RETURNING id, email, full_name, role, phone, bio, organization, company_name, industry_category, company_phone, company_website, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, is_exhibitor, created_at, updated_at`,
    [
      companyName.trim(),
      industryCategory.trim(),
      companyPhone ? companyPhone.trim() : null,
      companyWebsite ? companyWebsite.trim() : null,
      exhibitorDescription ? exhibitorDescription.trim() : null,
      logo,
      userId,
    ]
  );

  if (logo) {
    try {
      await query('UPDATE event_vendors SET logo_url = $1 WHERE user_id = $2', [logo, userId]);
    } catch {}
  }

  const updatedUser = updated.rows[0];
  const stats = await computeUserStats(updatedUser.id);

  return {
    user: formatUserResponse(updatedUser, stats),
    message: 'Exhibitor role has been successfully added to your account. You can now access the Exhibitor Workspace.',
  };
}
