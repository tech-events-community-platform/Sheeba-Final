import { OAuth2Client } from 'google-auth-library';
import { query } from '../../config/db';
import { IUser, UserRole, ISponsorRegistration } from '../../types';
import { signAuthToken } from '../../utils/jwt.util';
import { EmailService } from '../email.service';
import { computeUserStats, formatUserResponse } from './userFormatter';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

async function verifyGoogleToken(credential: string) {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: process.env.GOOGLE_CLIENT_ID,
  });

  const payload = ticket.getPayload();
  if (!payload || !payload.email) {
    const err: any = new Error('Invalid Google credential.');
    err.statusCode = 400;
    throw err;
  }
  if (!payload.email_verified) {
    const err: any = new Error('Google email is not verified.');
    err.statusCode = 400;
    throw err;
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase().trim(),
    fullName: payload.name || payload.email.split('@')[0],
    avatarUrl: payload.picture,
  };
}

export async function loginWithGoogle(credential: string, role?: string, mode: 'login' | 'register' = 'login') {
  const { googleId, email, fullName, avatarUrl } = await verifyGoogleToken(credential);

  let userRes = await query('SELECT * FROM users WHERE google_id = $1', [googleId]);
  let user = userRes.rows[0];

  if (!user) {
    const emailRes = await query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
    if (emailRes.rows.length > 0) {
      user = emailRes.rows[0];
      await query(
        'UPDATE users SET google_id = $1, avatar_url = COALESCE(avatar_url, $2) WHERE id = $3',
        [googleId, avatarUrl, user.id]
      );
      user.google_id = googleId;
    }
  }

  if (mode === 'login' && !user) {
    const err: any = new Error('You have not registered yet. Please register first.');
    err.statusCode = 404;
    throw err;
  }

  const requestedRole = (role || 'attendee').toLowerCase();

  if (mode === 'register' && user) {
    const isOrganizerAccount = Boolean(user.is_organizer || user.role?.toLowerCase() === 'organizer');
    if (requestedRole === 'organizer') {
      const err: any = new Error(
        isOrganizerAccount
          ? 'You already have an organizer account or pending application. Please sign in.'
          : 'An account with this email already exists as an Attendee. Please sign in to your Attendee account and apply to become an organizer in Settings.'
      );
      err.statusCode = 409;
      throw err;
    }
    const err: any = new Error('An account with this email already exists. Please sign in.');
    err.statusCode = 409;
    throw err;
  }

  if (!user) {
    const insertRes = await query(
      `INSERT INTO users (email, full_name, role, avatar_url, google_id, approval_status, member_since, is_organizer, organizer_approval_status, is_active)
       VALUES ($1, $2, 'attendee', $3, $4, 'approved', 'September 2026', FALSE, 'none', TRUE)
       RETURNING *`,
      [email, fullName, avatarUrl, googleId]
    );
    user = insertRes.rows[0];

    EmailService.sendWelcomeEmail(email, fullName).catch((e) =>
      console.error('Welcome email dispatch failed:', e)
    );
  }

  const isOrganizerAccount = Boolean(
    user.role?.toLowerCase() === 'organizer' ||
      user.is_organizer ||
      (user.organizer_approval_status && user.organizer_approval_status !== 'none')
  );
  const effOrganizerStatus =
    user.organizer_approval_status && user.organizer_approval_status !== 'none'
      ? user.organizer_approval_status
      : user.approval_status || 'pending';

  let sessionRole: UserRole = 'attendee';
  if (user.role?.toLowerCase() === 'admin') {
    sessionRole = 'admin';
  } else if (requestedRole === 'organizer') {
    if (!isOrganizerAccount && user.role?.toLowerCase() !== 'admin') {
      const err: any = new Error('Incorrect email or password.');
      err.statusCode = 401;
      throw err;
    }
    if (effOrganizerStatus !== 'approved' && user.role?.toLowerCase() !== 'admin') {
      const err: any = new Error(
        'Your organizer application is under review by Sheeba Administration. It is typically reviewed within 1 hour.'
      );
      err.statusCode = 403;
      err.isPendingApproval = true;
      err.approvalStatus = effOrganizerStatus;
      throw err;
    }
    sessionRole = 'organizer';
  } else if (isOrganizerAccount && effOrganizerStatus === 'approved') {
    sessionRole = 'organizer';
  }

  const token = signAuthToken({
    userId: user.id,
    email: user.email,
    role: sessionRole,
    fullName: user.full_name,
  });
  const stats = await computeUserStats(user.id);
  const userFormatted = formatUserResponse(user, stats);
  userFormatted.role = (sessionRole as string).toUpperCase() as any;
  return { user: userFormatted, token };
}

export async function loginSponsorWithGoogle(
  credential: string,
  mode: 'login' | 'register' = 'login',
  sponsorData?: Partial<ISponsorRegistration>
): Promise<{ user: any; token: string }> {
  const { googleId, email, fullName, avatarUrl } = await verifyGoogleToken(credential);

  const userRes = await query<IUser>(
    `SELECT id, email, full_name, role, phone, organization, company_name, industry_category, company_phone, company_website, avatar_url, approval_status, is_active, google_id
     FROM users WHERE LOWER(email) = LOWER($1) OR google_id = $2`,
    [email, googleId]
  );

  if (userRes.rowCount && userRes.rowCount > 0) {
    const user = userRes.rows[0];

    if (user.role?.toLowerCase() !== 'sponsor') {
      const err: any = new Error(
        'This Google account is already registered as an Attendee or Organizer. Sponsor accounts require a dedicated corporate account.'
      );
      err.statusCode = 409;
      throw err;
    }

    if (user.approval_status !== 'approved') {
      const err: any = new Error(
        'Your application will be reviewed shortly. Sheeba Administration is reviewing your sponsor account.'
      );
      err.statusCode = 403;
      err.isPendingApproval = true;
      err.approvalStatus = user.approval_status || 'pending';
      throw err;
    }

    if (!user.google_id) {
      await query('UPDATE users SET google_id = $1 WHERE id = $2', [googleId, user.id]);
      user.google_id = googleId;
    }

    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      role: 'sponsor',
      fullName: user.full_name,
    });

    const userFormatted = formatUserResponse(user);
    userFormatted.role = 'SPONSOR' as any;
    return { user: userFormatted, token };
  }

  if (mode === 'login') {
    const err: any = new Error('No sponsor account found for this Google email. Please register as a sponsor first.');
    err.statusCode = 404;
    throw err;
  }

  const companyName = sponsorData?.company_name || fullName;
  const industryCategory = sponsorData?.industry_category || 'Technology';
  const companyPhone = sponsorData?.company_phone || null;
  const companyWebsite = sponsorData?.company_website || null;

  const insertRes = await query<IUser>(
    `INSERT INTO users (
      email, full_name, role, google_id, avatar_url,
      company_name, industry_category, company_phone, company_website,
      organization, phone, visibility, member_since, is_active, approval_status
     )
     VALUES ($1, $2, 'sponsor', $3, $4, $5, $6, $7, $8, $5, $7, 'public', 'September 2026', FALSE, 'pending')
     RETURNING *`,
    [email, fullName, googleId, avatarUrl, companyName, industryCategory, companyPhone, companyWebsite]
  );

  const newUser = insertRes.rows[0];
  EmailService.sendSponsorApplicationReceivedEmail(email, fullName, companyName).catch(console.warn);

  const err: any = new Error(
    'Your application will be reviewed shortly. Sheeba Administration is reviewing your sponsor account.'
  );
  err.statusCode = 201;
  err.isPendingApproval = true;
  err.user = formatUserResponse(newUser);
  throw err;
}
