import bcrypt from 'bcryptjs';
import { query } from '../../config/db';
import { IUser, UserRole } from '../../types';
import { signAuthToken } from '../../utils/jwt.util';
import { AuditService } from '../audit.service';
import { computeUserStats, formatUserResponse } from './userFormatter';

function resolveSessionRole(rawUser: any, requestedRole: string): UserRole {
  const isAdmin = rawUser.role?.toLowerCase() === 'admin';
  const isOrganizerAccount = Boolean(
    rawUser.role?.toLowerCase() === 'organizer' ||
      rawUser.is_organizer ||
      (rawUser.organizer_approval_status && rawUser.organizer_approval_status !== 'none')
  );
  const organizerStatus =
    rawUser.organizer_approval_status && rawUser.organizer_approval_status !== 'none'
      ? rawUser.organizer_approval_status
      : rawUser.approval_status || 'pending';

  if (isAdmin) return 'admin';
  if (requestedRole === 'sponsor') return 'sponsor';

  if (requestedRole === 'exhibitor') {
    const hasExhibitorRole = Boolean(rawUser.is_exhibitor || rawUser.role?.toLowerCase() === 'exhibitor');
    if (!hasExhibitorRole) {
      const err: any = new Error(
        'Your account is not currently registered as an exhibitor. Please complete exhibitor registration to access the Exhibitor Workspace.'
      );
      err.statusCode = 403;
      err.code = 'EXHIBITOR_ROLE_NOT_ACTIVATED';
      err.requiresExhibitorRegistration = true;
      throw err;
    }
    return 'exhibitor';
  }

  if (requestedRole === 'organizer') {
    if (!isOrganizerAccount) {
      const err: any = new Error('Incorrect email or password.');
      err.statusCode = 401;
      throw err;
    }
    if (organizerStatus !== 'approved') {
      const err: any = new Error(
        'Your organizer application is under review by Sheeba Administration. It is typically reviewed within 1 hour.'
      );
      err.statusCode = 403;
      err.isPendingApproval = true;
      err.approvalStatus = organizerStatus;
      throw err;
    }
    return 'organizer';
  }

  if (requestedRole === 'attendee') return 'attendee';

  if (rawUser.role?.toLowerCase() === 'sponsor') {
    if (rawUser.approval_status !== 'approved') {
      const err: any = new Error(
        'Your application will be reviewed shortly. Sheeba Administration is reviewing your sponsor account.'
      );
      err.statusCode = 403;
      err.isPendingApproval = true;
      throw err;
    }
    return 'sponsor';
  }

  if (rawUser.role?.toLowerCase() === 'exhibitor') return 'exhibitor';

  if (rawUser.role?.toLowerCase() === 'organizer') {
    if (organizerStatus !== 'approved') {
      const err: any = new Error(
        'Your organizer application is under review by Sheeba Administration. It is typically reviewed within 1 hour.'
      );
      err.statusCode = 403;
      err.isPendingApproval = true;
      err.approvalStatus = organizerStatus;
      throw err;
    }
    return 'organizer';
  }

  return isOrganizerAccount && organizerStatus === 'approved' ? 'organizer' : 'attendee';
}

export async function loginUser(data: {
  email: string;
  password: string;
  role?: string;
}): Promise<{ user: any; token: string }> {
  const { email, password, role } = data;

  const result = await query<IUser>(
    `SELECT id, email, password_hash, google_id, full_name, role, phone, bio, organization, company_name, industry_category, company_phone, company_website, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, organizer_bio, organizer_socials, must_change_password, deleted_at, is_exhibitor, applicant_type, organization_type, applicant_position, organization_description, organization_website, organization_logo, organizer_rejection_reason, organizer_info_requested_notes, organizer_applied_at,
            (SELECT EXISTS(SELECT 1 FROM event_vendors WHERE user_id = users.id)) AS has_exhibitor_applications,
            (SELECT EXISTS(SELECT 1 FROM event_scanners es JOIN events e ON e.id = es.event_id WHERE es.scanner_user_id = users.id AND es.is_active = TRUE AND e.requires_scanners = TRUE AND e.deleted_at IS NULL)) AS has_active_scanner_events,
            created_at, updated_at
     FROM users WHERE LOWER(email) = LOWER($1)`,
    [email]
  );

  if (!result.rowCount || result.rowCount === 0) {
    const err: any = new Error('Incorrect email or password.');
    err.statusCode = 401;
    throw err;
  }

  const rawUser = result.rows[0];

  if ((rawUser as any).deleted_at) {
    const err: any = new Error('This account has been deleted. Please contact support or an administrator to restore it.');
    err.statusCode = 403;
    throw err;
  }

  if (!password || typeof password !== 'string') {
    const err: any = new Error('Password is required.');
    err.statusCode = 400;
    throw err;
  }

  if (!rawUser.password_hash) {
    if (rawUser.google_id) {
      const err: any = new Error(
        'This account was registered using Google Sign-In. Please sign in using the "Continue with Google" button.'
      );
      err.statusCode = 401;
      throw err;
    }
    const err: any = new Error('Incorrect email or password.');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await bcrypt.compare(password, rawUser.password_hash);
  if (!isMatch) {
    const err: any = new Error('Incorrect email or password.');
    err.statusCode = 401;
    throw err;
  }

  const isSponsorAccount = rawUser.role?.toLowerCase() === 'sponsor';
  const requestedRole = (role || '').toLowerCase();

  if (isSponsorAccount && requestedRole !== 'sponsor') {
    const err: any = new Error('This account is registered as a Sponsor. Please sign in via the dedicated Sponsor Portal.');
    err.statusCode = 403;
    throw err;
  }

  if (requestedRole === 'sponsor') {
    if (!isSponsorAccount) {
      const err: any = new Error('Incorrect email or password.');
      err.statusCode = 401;
      throw err;
    }
    if (rawUser.approval_status !== 'approved') {
      const err: any = new Error('Your application will be reviewed shortly. Sheeba Administration is reviewing your sponsor account.');
      err.statusCode = 403;
      err.isPendingApproval = true;
      err.approvalStatus = rawUser.approval_status || 'pending';
      throw err;
    }
  }

  if (!rawUser.is_active && rawUser.role?.toLowerCase() !== 'organizer' && rawUser.role?.toLowerCase() !== 'sponsor') {
    const err: any = new Error('Your account has been deactivated. Please contact support.');
    err.statusCode = 403;
    throw err;
  }

  const sessionRole = resolveSessionRole(rawUser, requestedRole);
  const stats = await computeUserStats(rawUser.id);
  const mustChangePassword = Boolean(rawUser.must_change_password);
  const token = signAuthToken({
    userId: rawUser.id,
    email: rawUser.email,
    role: sessionRole,
    fullName: rawUser.full_name,
    mustChangePassword,
  });

  const user = formatUserResponse(rawUser, stats);
  user.role = (sessionRole as string).toUpperCase() as any;

  await AuditService.logAction({
    action: 'USER_LOGIN',
    category: 'AUTH_SECURITY',
    entityType: 'user',
    entityId: rawUser.id,
    entityTitle: rawUser.full_name,
    performedBy: rawUser.id,
    performedByName: rawUser.full_name,
    performedByEmail: rawUser.email,
    performedByRole: sessionRole,
    details: `User logged in with session role: ${sessionRole}`,
  });

  return { user, token };
}

export async function getCurrentUser(userId: string): Promise<any> {
  const result = await query<IUser>(
    `SELECT id, email, full_name, role, phone, bio, organization, company_name, industry_category, company_phone, company_website, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, organizer_bio, organizer_socials, must_change_password, deleted_at, is_exhibitor, applicant_type, organization_type, applicant_position, organization_description, organization_website, organization_logo, organizer_rejection_reason, organizer_info_requested_notes, organizer_applied_at, sponsor_preferences, (password_hash IS NOT NULL) AS has_password,
            (SELECT EXISTS(SELECT 1 FROM event_vendors WHERE user_id = users.id)) AS has_exhibitor_applications,
            (SELECT EXISTS(SELECT 1 FROM event_scanners es JOIN events e ON e.id = es.event_id WHERE es.scanner_user_id = users.id AND es.is_active = TRUE AND e.requires_scanners = TRUE AND e.deleted_at IS NULL)) AS has_active_scanner_events,
            created_at, updated_at
     FROM users WHERE id = $1`,
    [userId]
  );

  if (!result.rowCount || result.rowCount === 0 || (result.rows[0] as any).deleted_at) {
    const err: any = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  const rawUser = result.rows[0];
  const stats = await computeUserStats(rawUser.id);
  return formatUserResponse(rawUser, stats);
}
