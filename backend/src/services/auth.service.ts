import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { query } from '../config/db';
import { IUser, IUserSafe, UserRole, ISponsorRegistration } from '../types';
import { signAuthToken, verifyAuthToken } from '../utils/jwt.util';
import { EmailService } from './email.service';
import { CacheService } from './cache.service';
import { AuditService } from './audit.service';
import { OAuth2Client } from 'google-auth-library';
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export class AuthService {
  static formatUserResponse(user: any, stats?: any) {
    const isOrganizer = Boolean(user.is_organizer || user.role?.toLowerCase() === 'organizer');
    const isSponsor = user.role?.toLowerCase() === 'sponsor';
    const organizerApprovalStatus = (user.organizer_approval_status && user.organizer_approval_status !== 'none')
      ? user.organizer_approval_status
      : (user.role?.toLowerCase() === 'organizer' ? (user.approval_status || 'pending') : 'none');

    const isExhibitor = Boolean(
      user.is_exhibitor || user.role?.toLowerCase() === 'exhibitor'
    );

    const hasExhibitorApplications = Boolean(
      user.has_exhibitor_applications || user.role?.toLowerCase() === 'exhibitor'
    );

    const roles = [
      'ATTENDEE',
      ...(isOrganizer ? ['ORGANIZER'] : []),
      ...(user.role?.toLowerCase() === 'admin' ? ['ADMIN'] : []),
      ...(isSponsor ? ['SPONSOR'] : []),
      ...(isExhibitor || hasExhibitorApplications ? ['EXHIBITOR'] : []),
    ];

    const rawAvatar = user.avatar_url && !user.avatar_url.includes('ui-avatars.com') ? user.avatar_url : undefined;
    const finalOrgLogo = user.organization_logo || (isOrganizer ? rawAvatar : undefined);

    return {
      id: user.id,
      name: user.full_name,
      email: user.email,
      role: (user.role || 'attendee').toUpperCase(),
      avatarUrl: user.avatar_url || finalOrgLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.company_name || user.full_name)}&background=63474D&color=fff`,
      memberSince: user.member_since || 'August 2026',
      visibility: user.visibility || 'public',
      organization: user.organization || user.company_name || undefined,
      companyName: user.company_name || user.organization || undefined,
      industryCategory: user.industry_category || undefined,
      companyWebsite: user.company_website || undefined,
      companyPhone: user.company_phone || user.phone || undefined,
      phone: user.phone || user.company_phone || undefined,
      bio: user.bio || user.organizer_bio || undefined,
      isActive: user.is_active !== false,
      approvalStatus: user.approval_status || (user.role?.toLowerCase() === 'organizer' ? 'pending' : 'approved'),
      isOrganizer,
      organizerApprovalStatus,
      isExhibitor,
      hasExhibitorApplications,
      hasActiveScannerEvents: Boolean(user.has_active_scanner_events),
      mustChangePassword: Boolean(user.must_change_password),
      applicantType: user.applicant_type || undefined,
      organizationType: user.organization_type || undefined,
      applicantPosition: user.applicant_position || undefined,
      organizationDescription: user.organization_description || undefined,
      organizationWebsite: user.organization_website || undefined,
      organizationLogo: finalOrgLogo,
      personalIntroduction: user.bio || user.organizer_bio || undefined,
      organizerSocials: user.organizer_socials ? (typeof user.organizer_socials === 'string' ? JSON.parse(user.organizer_socials) : user.organizer_socials) : (user.socials || undefined),
      organizerRejectionReason: user.organizer_rejection_reason || undefined,
      organizerInfoRequestedNotes: user.organizer_info_requested_notes || undefined,
      organizerAppliedAt: user.organizer_applied_at || undefined,
      hasPassword: user.has_password !== undefined ? Boolean(user.has_password) : Boolean(user.password_hash),
      sponsorPreferences: user.sponsor_preferences || undefined,
      roles,
      stats: stats || {
        meetupsCount: 0,
        workshopsCount: 0,
        hackathonsCount: 0,
        totalEventsAttended: 0,
      },
    };
  }

  static async computeUserStats(userId: string) {
    const statsRes = await query(
      `SELECT 
        COUNT(CASE WHEN e.event_type = 'meetup' THEN 1 END) as meetups_count,
        COUNT(CASE WHEN e.event_type = 'workshop' THEN 1 END) as workshops_count,
        COUNT(CASE WHEN e.event_type = 'hackathon' THEN 1 END) as hackathons_count,
        COUNT(t.id) as total_attended
       FROM tickets t
       JOIN events e ON t.event_id = e.id
       WHERE t.user_id = $1 AND t.status = 'CHECKED_IN'`,
      [userId]
    );

    const row = statsRes.rows[0] || {};
    return {
      meetupsCount: parseInt(row.meetups_count || '0', 10),
      workshopsCount: parseInt(row.workshops_count || '0', 10),
      hackathonsCount: parseInt(row.hackathons_count || '0', 10),
      totalEventsAttended: parseInt(row.total_attended || '0', 10),
    };
  }

  static async registerUser(data: {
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
    const {
      email,
      password,
      full_name,
      phone = null,
      bio = null,
      organization = null,
    } = data;

    const normalizedRole = (data.role || 'attendee').toLowerCase();
    if (normalizedRole === 'admin') {
      const err: any = new Error('Administrator accounts cannot be created via public registration.');
      err.statusCode = 403;
      throw err;
    }
    const isOrganizer = normalizedRole === 'organizer';

    // Check existing email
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
      const isExhibitorRegistration = normalizedRole === 'exhibitor';

      if (isOrganizer) {
        if (hasOrganizerProfile) {
          const err: any = new Error('You already have an organizer account or pending application. Please sign in.');
          err.statusCode = 409;
          throw err;
        } else {
          const err: any = new Error('An account with this email already exists as an Attendee. Please sign in to your Attendee account and apply to become an organizer in Settings.');
          err.statusCode = 409;
          throw err;
        }
      } else if (isExhibitorRegistration) {
        // Existing users can add the exhibitor role — signal the frontend to use add-exhibitor-role flow
        const err: any = new Error('An account with this email already exists. Confirm your password to add the Exhibitor role to your account.');
        err.statusCode = 409;
        err.code = 'EXHIBITOR_EMAIL_EXISTS';
        err.requiresExhibitorRoleAdd = true;
        throw err;
      } else {
        const err: any = new Error('An account with this email already exists. Please sign in to your account.');
        err.statusCode = 409;
        throw err;
      }
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const orgLogo = (data.organization_logo || data.organizationLogo || '').trim();
    const avatarUrl = orgLogo || `https://ui-avatars.com/api/?name=${encodeURIComponent(full_name)}&background=63474D&color=fff`;

    // If organizer: save formalization fields, set organizer_approval_status to 'pending',
    // is_organizer = FALSE, role = 'attendee', is_active = TRUE so the user has attendee access
    // while pending admin review.
    if (isOrganizer) {
      let rawType = (data.applicant_type || data.applicantType || '').trim();
      let normType: 'Individual Organizer' | 'Organization / Institution';
      if (rawType.toLowerCase() === 'individual' || rawType.toLowerCase() === 'individual organizer') {
        normType = 'Individual Organizer';
      } else if (
        rawType.toLowerCase() === 'organization' ||
        rawType.toLowerCase() === 'organization / institution' ||
        rawType.toLowerCase() === 'institution'
      ) {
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

      const finalBio = isIndividual ? personalIntro : (orgDesc || full_name);
      const finalOrgName = isIndividual ? (full_name || 'Individual Organizer') : orgName;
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
          isIndividual ? null : (orgType || null),
          isIndividual ? null : (position || null),
          isIndividual ? null : (orgDesc || null),
          isIndividual ? null : (orgWebsite || null),
          isIndividual ? null : (orgLogo || null),
          finalBio || null,
          JSON.stringify(finalSocials),
        ]
      );

      // Invalidate admin cache so pending applicant immediately appears in admin review
      try {
        await CacheService.delPattern('admin:users:*');
        await CacheService.del('admin:dashboard:metrics');
      } catch (cacheErr) {
        // ignore
      }

      const rawUser = result.rows[0];
      const user = this.formatUserResponse(rawUser);
      return {
        user,
        token: '',
        isPendingApproval: true,
        message: 'Your organizer application has been submitted and is under review by Sheeba Administration. It is typically reviewed within 1 hour.',
      };
    }

    // Attendee: Generate 6-digit OTP with 3-minute expiration and dispatch via Brevo
    const otpCode = crypto.randomInt(100000, 1000000).toString();
    const expiryMinutes = parseInt(process.env.OTP_EXPIRATION_MINUTES || '3', 10);
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    // Delete older unverified registration OTPs for this email
    await query('DELETE FROM otp_verifications WHERE LOWER(email) = LOWER($1) AND purpose = $2', [email.trim(), 'registration']);

    // Store OTP securely with metadata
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
          avatar_url: (data as any).avatar_url || (data as any).companyLogo || (data as any).company_logo || (data as any).organization_logo || (data as any).logo_url || null,
        }),
      ]
    );

    // Dispatch Brevo OTP email
    await EmailService.sendAttendeeRegistrationOtpEmail(email.trim(), otpCode, full_name.trim());

    return {
      user: null,
      token: '',
      requireOtp: true,
      email: email.toLowerCase().trim(),
      message: `A 6-digit verification code has been dispatched to your email. It will expire in ${expiryMinutes} minutes.`,
    };
  }

  /**
   * Verify 6-digit OTP code for Attendee registration and create user account
   */
  static async verifyRegistrationOtp(data: {
    email: string;
    otp: string;
  }): Promise<{ user: any; token: string; message: string }> {
    const cleanEmail = data.email.toLowerCase().trim();
    const cleanOtp = data.otp.trim();

    const otpRes = await query(
      `SELECT id, otp_code, expires_at, attempts, metadata
       FROM otp_verifications
       WHERE LOWER(email) = LOWER($1) AND purpose = 'registration'
       ORDER BY created_at DESC LIMIT 1`,
      [cleanEmail]
    );

    if (!otpRes.rowCount || otpRes.rowCount === 0) {
      const err: any = new Error('No pending registration found for this email. Please register again.');
      err.statusCode = 400;
      throw err;
    }

    const record = otpRes.rows[0];

    // Limit failed attempts
    if (record.attempts >= 5) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('Too many failed attempts. Please register again.');
      err.statusCode = 429;
      throw err;
    }

    // Backend enforcement of 3-minute expiration
    if (new Date() > new Date(record.expires_at)) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('Verification code has expired (3-minute limit). Please register again or request a new code.');
      err.statusCode = 400;
      throw err;
    }

    // Match verification code
    if (record.otp_code !== cleanOtp) {
      await query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [record.id]);
      const remaining = 5 - (record.attempts + 1);
      const err: any = new Error(`Invalid verification code. You have ${remaining} attempt(s) remaining.`);
      err.statusCode = 400;
      throw err;
    }

    // Parse registration metadata
    const meta = typeof record.metadata === 'string' ? JSON.parse(record.metadata) : (record.metadata || {});

    // Ensure account wasn't registered in the interim
    const existing = await query<IUser>('SELECT id FROM users WHERE LOWER(email) = LOWER($1)', [cleanEmail]);
    if (existing.rowCount && existing.rowCount > 0) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('An account with this email already exists. Please sign in.');
      err.statusCode = 409;
      throw err;
    }

    const customAvatar = meta.avatar_url || meta.company_logo || meta.companyLogo || meta.organization_logo || meta.logo_url;
    const avatarUrl = customAvatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(meta.full_name || 'Attendee')}&background=63474D&color=fff`;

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

    // Clean up OTP record
    await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);

    // Generate authenticated session token
    const token = signAuthToken({
      userId: rawUser.id,
      email: rawUser.email,
      role: (rawUser.role || userRole) as UserRole,
      fullName: rawUser.full_name,
    });

    const user = this.formatUserResponse(rawUser);

    // Dispatch welcome email asynchronously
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

  /**
   * Resend 6-digit OTP for pending Attendee registration
   */
  static async resendRegistrationOtp(email: string): Promise<{ success: boolean; message: string }> {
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
    const meta = typeof record.metadata === 'string' ? JSON.parse(record.metadata) : (record.metadata || {});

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

  static async loginUser(data: {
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

    // Ensure password is provided and of valid type
    if (!password || typeof password !== 'string') {
      const err: any = new Error('Password is required.');
      err.statusCode = 400;
      throw err;
    }

    // Check if account has a password set or was created via OAuth (Google)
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

    // Prevent cross-portal logins: sponsors cannot use attendee/organizer login form
    if (isSponsorAccount && requestedRole !== 'sponsor') {
      const err: any = new Error('This account is registered as a Sponsor. Please sign in via the dedicated Sponsor Portal.');
      err.statusCode = 403;
      throw err;
    }

    // If logging into sponsor portal, verify that account has sponsor role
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

    const isAdmin = rawUser.role?.toLowerCase() === 'admin';
    const isOrganizerAccount = Boolean(
      rawUser.role?.toLowerCase() === 'organizer' ||
      rawUser.is_organizer ||
      (rawUser.organizer_approval_status && rawUser.organizer_approval_status !== 'none')
    );
    const organizerStatus = (rawUser.organizer_approval_status && rawUser.organizer_approval_status !== 'none')
      ? rawUser.organizer_approval_status
      : (rawUser.approval_status || 'pending');

    let sessionRole: UserRole = 'attendee';

    if (isAdmin) {
      sessionRole = 'admin';
    } else if (requestedRole === 'sponsor') {
      sessionRole = 'sponsor';
    } else if (requestedRole === 'exhibitor') {
      const hasExhibitorRole = Boolean(
        rawUser.is_exhibitor ||
        rawUser.role?.toLowerCase() === 'exhibitor'
      );
      if (!hasExhibitorRole) {
        const err: any = new Error(
          'Your account is not currently registered as an exhibitor. Please complete exhibitor registration to access the Exhibitor Workspace.'
        );
        err.statusCode = 403;
        err.code = 'EXHIBITOR_ROLE_NOT_ACTIVATED';
        err.requiresExhibitorRegistration = true;
        throw err;
      }
      sessionRole = 'exhibitor';
    } else if (requestedRole === 'organizer') {
      if (!isOrganizerAccount && !isAdmin) {
        const err: any = new Error('Incorrect email or password.');
        err.statusCode = 401;
        throw err;
      }
      if (organizerStatus !== 'approved' && !isAdmin) {
        const err: any = new Error('Your organizer application is under review by Sheeba Administration. It is typically reviewed within 1 hour.');
        err.statusCode = 403;
        err.isPendingApproval = true;
        err.approvalStatus = organizerStatus;
        throw err;
      }
      sessionRole = 'organizer';
    } else if (requestedRole === 'attendee') {
      sessionRole = 'attendee';
    } else {
      // Unspecified role:
      if (rawUser.role?.toLowerCase() === 'sponsor') {
        if (rawUser.approval_status !== 'approved') {
          const err: any = new Error('Your application will be reviewed shortly. Sheeba Administration is reviewing your sponsor account.');
          err.statusCode = 403;
          err.isPendingApproval = true;
          throw err;
        }
        sessionRole = 'sponsor';
      } else if (rawUser.role?.toLowerCase() === 'exhibitor') {
        sessionRole = 'exhibitor';
      } else if (rawUser.role?.toLowerCase() === 'organizer') {
        if (organizerStatus !== 'approved') {
          const err: any = new Error('Your organizer application is under review by Sheeba Administration. It is typically reviewed within 1 hour.');
          err.statusCode = 403;
          err.isPendingApproval = true;
          err.approvalStatus = organizerStatus;
          throw err;
        }
        sessionRole = 'organizer';
      } else if (isOrganizerAccount && organizerStatus === 'approved') {
        sessionRole = 'organizer';
      } else {
        sessionRole = 'attendee';
      }
    }

    const stats = await this.computeUserStats(rawUser.id);
    const mustChangePassword = Boolean(rawUser.must_change_password);
    const token = signAuthToken({
      userId: rawUser.id,
      email: rawUser.email,
      role: sessionRole,
      fullName: rawUser.full_name,
      mustChangePassword,
    });

    const user = this.formatUserResponse(rawUser, stats);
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

  static async getCurrentUser(userId: string): Promise<any> {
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
    const stats = await this.computeUserStats(rawUser.id);
    return this.formatUserResponse(rawUser, stats);
  }

  static async applyForOrganizer(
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

    // Password verification gate: formal application signature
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

    const finalBio = isIndividual ? personalIntro : (orgDesc || user.full_name);
    const finalOrgName = isIndividual ? (user.full_name || 'Individual Organizer') : orgName;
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
        isIndividual ? null : (orgType || null),
        isIndividual ? null : (position || null),
        isIndividual ? null : (orgDesc || null),
        isIndividual ? null : (orgWebsite || null),
        isIndividual ? null : (orgLogo || null),
        finalBio || null,
        phone || null,
        JSON.stringify(finalSocials),
        userId,
      ]
    );

    const rawUpdated = updated.rows[0];
    const stats = await this.computeUserStats(rawUpdated.id);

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
      user: this.formatUserResponse(rawUpdated, stats),
      message: 'Your organizer application has been submitted and is currently being reviewed by Sheeba administration.',
    };
  }

  static async switchRole(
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

    // Password verification gate: formal hopping between roles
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
      const isOrganizer = Boolean(rawUser.is_organizer || rawUser.role?.toLowerCase() === 'organizer' || rawUser.role?.toLowerCase() === 'admin');
      const effApproval = rawUser.organizer_approval_status && rawUser.organizer_approval_status !== 'none'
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

      const stats = await this.computeUserStats(rawUser.id);
      const userFormatted = this.formatUserResponse(rawUser, stats);
      userFormatted.role = rawUser.role?.toLowerCase() === 'admin' ? 'ADMIN' : 'ORGANIZER';
      return { user: userFormatted, token };
    } else if (normalizedTarget === 'EXHIBITOR') {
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

      const stats = await this.computeUserStats(rawUser.id);
      const userFormatted = this.formatUserResponse(rawUser, stats);
      userFormatted.role = 'EXHIBITOR';
      return { user: userFormatted, token };
    } else {
      // Switching to ATTENDEE
      const token = signAuthToken({
        userId: rawUser.id,
        email: rawUser.email,
        role: rawUser.role?.toLowerCase() === 'admin' ? 'admin' : 'attendee',
        fullName: rawUser.full_name,
      });

      const stats = await this.computeUserStats(rawUser.id);
      const userFormatted = this.formatUserResponse(rawUser, stats);
      userFormatted.role = rawUser.role?.toLowerCase() === 'admin' ? 'ADMIN' : 'ATTENDEE';
      return { user: userFormatted, token };
    }
  }

  /**
   * Add Exhibitor role to an existing authenticated user account.
   * Password verification required. Does NOT change the user's primary role.
   */
  static async addExhibitorRole(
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

    // Password verification gate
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
      } catch (e) {
        // Non-blocking
      }
    }

    const updatedUser = updated.rows[0];
    const stats = await this.computeUserStats(updatedUser.id);

    return {
      user: this.formatUserResponse(updatedUser, stats),
      message: 'Exhibitor role has been successfully added to your account. You can now access the Exhibitor Workspace.',
    };
  }

  static async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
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

      // Clean up previous unverified password reset OTPs for this email
      await query('DELETE FROM otp_verifications WHERE LOWER(email) = LOWER($1) AND purpose = $2', [cleanEmail, 'password_reset']);

      // Store OTP in database with 3-minute expiration
      await query(
        `INSERT INTO otp_verifications (email, otp_code, expires_at, attempts, purpose)
         VALUES (LOWER($1), $2, $3, 0, 'password_reset')`,
        [cleanEmail, otpCode, expiresAt]
      );

      // Dispatch Brevo OTP email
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

  /**
   * Verify 6-digit OTP code for Forgot Password before resetting
   */
  static async verifyForgotPasswordOtp(email: string, otp: string): Promise<{ success: boolean; message: string }> {
    const cleanEmail = email.toLowerCase().trim();
    const cleanOtp = otp.trim();

    const otpRes = await query(
      `SELECT id, otp_code, expires_at, attempts
       FROM otp_verifications
       WHERE LOWER(email) = LOWER($1) AND purpose = 'password_reset'
       ORDER BY created_at DESC LIMIT 1`,
      [cleanEmail]
    );

    if (!otpRes.rowCount || otpRes.rowCount === 0) {
      const err: any = new Error('No active verification code found for this email. Please request a new code.');
      err.statusCode = 400;
      throw err;
    }

    const record = otpRes.rows[0];

    // Limit failed attempts
    if (record.attempts >= 5) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('Too many failed attempts. Please request a new verification code.');
      err.statusCode = 429;
      throw err;
    }

    // Backend enforcement of 3-minute expiration
    if (new Date() > new Date(record.expires_at)) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('The verification code has expired (3-minute limit). Please request a fresh one.');
      err.statusCode = 400;
      throw err;
    }

    // Match verification code
    if (record.otp_code !== cleanOtp) {
      await query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [record.id]);
      const remaining = 5 - (record.attempts + 1);
      const err: any = new Error(`Invalid verification code. You have ${remaining} attempt(s) remaining.`);
      err.statusCode = 400;
      throw err;
    }

    // Mark verified
    await query('UPDATE otp_verifications SET is_verified = TRUE WHERE id = $1', [record.id]);

    return {
      success: true,
      message: 'Code verified successfully! Please enter your new password below.',
    };
  }

  /**
   * Reset account password using verified OTP or legacy token
   */
  static async resetPassword(
    tokenOrData: { token?: string; email?: string; otp?: string; newPassword?: string } | string,
    maybePassword?: string
  ): Promise<{ success: boolean; message: string }> {
    let token: string | undefined;
    let email: string | undefined;
    let otp: string | undefined;
    let newPassword: string;

    if (typeof tokenOrData === 'string') {
      token = tokenOrData;
      newPassword = maybePassword || '';
    } else {
      token = tokenOrData.token;
      email = tokenOrData.email;
      otp = tokenOrData.otp;
      newPassword = tokenOrData.newPassword || '';
    }

    if (!newPassword || newPassword.length < 6) {
      const err: any = new Error('New password must be at least 6 characters long.');
      err.statusCode = 400;
      throw err;
    }

    // 1. OTP-based reset
    if (email && otp) {
      const cleanEmail = email.toLowerCase().trim();
      const cleanOtp = otp.trim();

      const otpRes = await query(
        `SELECT id, otp_code, expires_at, attempts, is_verified
         FROM otp_verifications
         WHERE LOWER(email) = LOWER($1) AND purpose = 'password_reset'
         ORDER BY created_at DESC LIMIT 1`,
        [cleanEmail]
      );

      if (!otpRes.rowCount || otpRes.rowCount === 0) {
        const err: any = new Error('No active verification code found for this email. Please request a new one.');
        err.statusCode = 400;
        throw err;
      }

      const record = otpRes.rows[0];

      if (record.attempts >= 5) {
        await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
        const err: any = new Error('Too many failed attempts. Please request a new verification code.');
        err.statusCode = 429;
        throw err;
      }

      if (new Date() > new Date(record.expires_at)) {
        await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
        const err: any = new Error('The verification code has expired (3-minute limit). Please request a new one.');
        err.statusCode = 400;
        throw err;
      }

      if (!record.is_verified && record.otp_code !== cleanOtp) {
        await query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [record.id]);
        const remaining = 5 - (record.attempts + 1);
        const err: any = new Error(`Invalid verification code. You have ${remaining} attempt(s) remaining.`);
        err.statusCode = 400;
        throw err;
      }

      // Check user exists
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

      // Dispatch Brevo notification confirming password has been changed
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

    // 2. Token-based reset / password setup
    if (token) {
      const cleanToken = token.trim();
      const tokenHash = crypto.createHash('sha256').update(cleanToken).digest('hex');

      // Look up by SHA-256 hash first
      let tokenRes = await query(
        'SELECT id, user_id, expires_at FROM password_reset_tokens WHERE token = $1',
        [tokenHash]
      );

      let matchedRecord = tokenRes.rowCount && tokenRes.rowCount > 0 ? tokenRes.rows[0] : null;

      // Safe backward compatibility: check for existing unexpired legacy plaintext token
      if (!matchedRecord) {
        const legacyRes = await query(
          'SELECT id, user_id, expires_at FROM password_reset_tokens WHERE token = $1',
          [cleanToken]
        );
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

  
  static async loginWithGoogle(credential: string, role?: string, mode: 'login' | 'register' = 'login') {
    // 1. Verify the ID token directly with Google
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

    const googleId = payload.sub;
    const email = payload.email.toLowerCase().trim();
    const fullName = payload.name || email.split('@')[0];
    const avatarUrl = payload.picture;

    // 2. Search database: first by google_id, then by email
    let userRes = await query('SELECT * FROM users WHERE google_id = $1', [googleId]);
    let user = userRes.rows[0];

    if (!user) {
      const emailRes = await query('SELECT * FROM users WHERE LOWER(email) = LOWER($1)', [email]);
      if (emailRes.rows.length > 0) {
        user = emailRes.rows[0];
        // Link Google ID to their existing account
        await query(
          'UPDATE users SET google_id = $1, avatar_url = COALESCE(avatar_url, $2) WHERE id = $3',
          [googleId, avatarUrl, user.id]
        );
        user.google_id = googleId;
      }
    }

    // Check mode rules:
    // If attempting to login but user doesn't exist -> reject
    if (mode === 'login' && !user) {
      const err: any = new Error('You have not registered yet. Please register first.');
      err.statusCode = 404;
      throw err;
    }

    const requestedRole = (role || 'attendee').toLowerCase();

    // If attempting to register but user already exists:
    if (mode === 'register' && user) {
      const isOrganizerAccount = Boolean(user.is_organizer || user.role?.toLowerCase() === 'organizer');
      if (requestedRole === 'organizer') {
        if (isOrganizerAccount) {
          const err: any = new Error('You already have an organizer account or pending application. Please sign in.');
          err.statusCode = 409;
          throw err;
        } else {
          const err: any = new Error('An account with this email already exists as an Attendee. Please sign in to your Attendee account and apply to become an organizer in Settings.');
          err.statusCode = 409;
          throw err;
        }
      } else {
        const err: any = new Error('An account with this email already exists. Please sign in.');
        err.statusCode = 409;
        throw err;
      }
    }

    // If registering and user does not exist, create the account
    if (!user) {
      // Ensure newly created Google users have an active Attendee account.
      // Google registration must never grant unverified organizer permissions.
      const insertRes = await query(
        `INSERT INTO users (email, full_name, role, avatar_url, google_id, approval_status, member_since, is_organizer, organizer_approval_status, is_active)
         VALUES ($1, $2, 'attendee', $3, $4, 'approved', 'September 2026', FALSE, 'none', TRUE)
         RETURNING *`,
        [email, fullName, avatarUrl, googleId]
      );
      user = insertRes.rows[0];

      // Send welcome email
      EmailService.sendWelcomeEmail(email, fullName).catch((e) =>
        console.error('Welcome email dispatch failed:', e)
      );
    }

    // Determine session role
    const isOrganizerAccount = Boolean(
      user.role?.toLowerCase() === 'organizer' ||
      user.is_organizer ||
      (user.organizer_approval_status && user.organizer_approval_status !== 'none')
    );
    const effOrganizerStatus = user.organizer_approval_status && user.organizer_approval_status !== 'none'
      ? user.organizer_approval_status
      : (user.approval_status || 'pending');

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
        const err: any = new Error('Your organizer application is under review by Sheeba Administration. It is typically reviewed within 1 hour.');
        err.statusCode = 403;
        err.isPendingApproval = true;
        err.approvalStatus = effOrganizerStatus;
        throw err;
      }
      sessionRole = 'organizer';
    } else if (isOrganizerAccount && effOrganizerStatus === 'approved') {
      sessionRole = 'organizer';
    } else {
      sessionRole = 'attendee';
    }

    // 3. Generate your Sheeba JWT token
    const token = signAuthToken({
      userId: user.id,
      email: user.email,
      role: sessionRole,
      fullName: user.full_name,
    });
    const stats = await AuthService.computeUserStats(user.id);
    const userFormatted = AuthService.formatUserResponse(user, stats);
    userFormatted.role = (sessionRole as string).toUpperCase() as any;
    return {
      user: userFormatted,
      token,
    };
  }

  /**
   * Register a new Sponsor account (requires Sheeba administration review)
   */
  static async registerSponsor(data: ISponsorRegistration): Promise<{ user: any; message: string }> {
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

    if (!sponsorship_objectives || !Array.isArray(sponsorship_objectives) || sponsorship_objectives.length === 0) {
      const err: any = new Error('Please select at least one sponsorship objective.');
      err.statusCode = 400;
      throw err;
    }

    if (!target_audience || !Array.isArray(target_audience) || target_audience.length === 0) {
      const err: any = new Error('Please select at least one target audience.');
      err.statusCode = 400;
      throw err;
    }

    if (!preferred_event_categories || !Array.isArray(preferred_event_categories) || preferred_event_categories.length === 0) {
      const err: any = new Error('Please select at least one preferred event category.');
      err.statusCode = 400;
      throw err;
    }

    if (!skills_and_interests || !Array.isArray(skills_and_interests) || skills_and_interests.length === 0) {
      const err: any = new Error('Please select or enter at least one skill or interest.');
      err.statusCode = 400;
      throw err;
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check existing email across all users
    const existing = await query<IUser>(
      'SELECT id, role, approval_status FROM users WHERE LOWER(email) = LOWER($1)',
      [cleanEmail]
    );

    if (existing.rowCount && existing.rowCount > 0) {
      const err: any = new Error('An account with this email address already exists. Please sign in or use a dedicated corporate email.');
      err.statusCode = 409;
      throw err;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    const avatarUrl = company_logo && company_logo.trim()
      ? company_logo.trim()
      : `https://ui-avatars.com/api/?name=${encodeURIComponent(company_name)}&background=63474D&color=FFA686`;

    // Build preferences object structured for seamless AI matching consumption
    const targetInterests = Array.from(
      new Set([
        ...skills_and_interests,
        ...preferred_event_categories,
        industry_category,
      ].filter(Boolean))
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
    const user = this.formatUserResponse(rawUser);

    // Send application received email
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
      message: 'Your application will be reviewed shortly. Wait a few moments until Sheeba Administration approves you...',
    };
  }

  /**
   * Sponsor Google Sign-In with optimal indexed lookup and Attendee/Organizer cross-role rejection
   */
  static async loginSponsorWithGoogle(
    credential: string,
    mode: 'login' | 'register' = 'login',
    sponsorData?: Partial<ISponsorRegistration>
  ): Promise<{ user: any; token: string }> {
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

    const email = payload.email.toLowerCase().trim();
    const googleId = payload.sub;
    const fullName = payload.name || email.split('@')[0];
    const avatarUrl = payload.picture;

    // Fast indexed query in PostgreSQL: check by email or google_id
    const userRes = await query<IUser>(
      `SELECT id, email, full_name, role, phone, organization, company_name, industry_category, company_phone, company_website, avatar_url, approval_status, is_active, google_id
       FROM users WHERE LOWER(email) = LOWER($1) OR google_id = $2`,
      [email, googleId]
    );

    if (userRes.rowCount && userRes.rowCount > 0) {
      const user = userRes.rows[0];

      // Rejection rule: If account is registered as Attendee or Organizer, reject
      if (user.role?.toLowerCase() !== 'sponsor') {
        const err: any = new Error(
          'This Google account is already registered as an Attendee or Organizer. Sponsor accounts require a dedicated corporate account.'
        );
        err.statusCode = 409;
        throw err;
      }

      // Check admin approval
      if (user.approval_status !== 'approved') {
        const err: any = new Error('Your application will be reviewed shortly. Sheeba Administration is reviewing your sponsor account.');
        err.statusCode = 403;
        err.isPendingApproval = true;
        err.approvalStatus = user.approval_status || 'pending';
        throw err;
      }

      // Ensure google_id is linked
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

      const userFormatted = this.formatUserResponse(user);
      userFormatted.role = 'SPONSOR' as any;
      return { user: userFormatted, token };
    }

    // Account does not exist:
    if (mode === 'login') {
      const err: any = new Error('No sponsor account found for this Google email. Please register as a sponsor first.');
      err.statusCode = 404;
      throw err;
    }

    // Google registration mode: create pending sponsor account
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

    const err: any = new Error('Your application will be reviewed shortly. Sheeba Administration is reviewing your sponsor account.');
    err.statusCode = 201;
    err.isPendingApproval = true;
    err.user = this.formatUserResponse(newUser);
    throw err;
  }

  /**
   * Dispatch a 6-digit numeric OTP to sponsor email (15-minute expiration)
   */
  static async sendPasswordResetOtp(email: string): Promise<{ success: boolean; message: string }> {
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
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

    // Delete older unverified OTPs for this email
    await query('DELETE FROM otp_verifications WHERE LOWER(email) = LOWER($1)', [cleanEmail]);

    // Insert new OTP record
    await query(
      'INSERT INTO otp_verifications (email, otp_code, expires_at, attempts) VALUES (LOWER($1), $2, $3, 0)',
      [cleanEmail, otpCode, expiresAt]
    );

    // Dispatch email
    await EmailService.sendSponsorOtpEmail(cleanEmail, otpCode, user.full_name || user.company_name || 'Partner');

    return {
      success: true,
      message: 'A 6-digit verification code has been sent to your email. It will expire in 15 minutes.',
    };
  }

  /**
   * Verify 6-digit OTP code before displaying new password inputs
   */
  static async verifySponsorOtp(email: string, otp: string): Promise<{ success: boolean; message: string }> {
    const cleanEmail = email.toLowerCase().trim();
    const cleanOtp = otp.trim();

    const otpRes = await query(
      'SELECT id, otp_code, expires_at, attempts FROM otp_verifications WHERE LOWER(email) = LOWER($1) ORDER BY created_at DESC LIMIT 1',
      [cleanEmail]
    );

    if (!otpRes.rowCount || otpRes.rowCount === 0) {
      const err: any = new Error('No active verification code found for this email. Please request a new code.');
      err.statusCode = 400;
      throw err;
    }

    const record = otpRes.rows[0];

    // Limit failed attempts to prevent brute-forcing
    if (record.attempts >= 5) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('Too many failed attempts. Please request a new verification code.');
      err.statusCode = 429;
      throw err;
    }

    // Check expiration
    if (new Date() > new Date(record.expires_at)) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('The verification code has expired. Please request a fresh one.');
      err.statusCode = 400;
      throw err;
    }

    // Match verification code
    if (record.otp_code !== cleanOtp) {
      await query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [record.id]);
      const remaining = 5 - (record.attempts + 1);
      const err: any = new Error(`Invalid verification code. You have ${remaining} attempt(s) remaining.`);
      err.statusCode = 400;
      throw err;
    }

    // Mark OTP verified in database
    await query('UPDATE otp_verifications SET is_verified = TRUE WHERE id = $1', [record.id]);

    return {
      success: true,
      message: 'Code verified successfully! Please enter your new password below.',
    };
  }

  /**
   * Verify 6-digit OTP and reset account password
   */
  static async verifyOtpAndResetPassword(
    email: string,
    otp: string,
    newPassword: string
  ): Promise<{ success: boolean; message: string }> {
    const cleanEmail = email.toLowerCase().trim();
    const cleanOtp = otp.trim();

    const otpRes = await query(
      'SELECT id, otp_code, expires_at, attempts FROM otp_verifications WHERE LOWER(email) = LOWER($1) ORDER BY created_at DESC LIMIT 1',
      [cleanEmail]
    );

    if (!otpRes.rowCount || otpRes.rowCount === 0) {
      const err: any = new Error('No active verification code found for this email. Please request a new one.');
      err.statusCode = 400;
      throw err;
    }

    const record = otpRes.rows[0];

    // Limit failed attempts to prevent brute-forcing
    if (record.attempts >= 5) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('Too many failed attempts. Please request a new verification code.');
      err.statusCode = 429;
      throw err;
    }

    // Check expiration
    if (new Date() > new Date(record.expires_at)) {
      await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);
      const err: any = new Error('The verification code has expired. Please request a new one.');
      err.statusCode = 400;
      throw err;
    }

    // Match verification code
    if (record.otp_code !== cleanOtp) {
      await query('UPDATE otp_verifications SET attempts = attempts + 1 WHERE id = $1', [record.id]);
      const remaining = 5 - (record.attempts + 1);
      const err: any = new Error(`Invalid verification code. You have ${remaining} attempt(s) remaining.`);
      err.statusCode = 400;
      throw err;
    }

    // Validate new password
    if (!newPassword || newPassword.length < 6) {
      const err: any = new Error('New password must be at least 6 characters.');
      err.statusCode = 400;
      throw err;
    }

    // Hash and update
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE LOWER(email) = LOWER($2)',
      [passwordHash, cleanEmail]
    );

    // Clean up OTP record
    await query('DELETE FROM otp_verifications WHERE id = $1', [record.id]);

    const sponsorUserRes = await query<IUser>('SELECT id, full_name, email FROM users WHERE LOWER(email) = LOWER($1)', [cleanEmail]);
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

  /**
   * Change user password from settings with current password verification
   */
  static async changePassword(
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

    // Dispatch Brevo notification confirming password has been changed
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
    const stats = await this.computeUserStats(user.id);
    const userFormatted = this.formatUserResponse(updatedRaw, stats);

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

  static async getOrganizerResponseDetails(token?: string, authenticatedUserId?: string) {
    let targetUserId = authenticatedUserId;

    if (token) {
      try {
        const payload = verifyAuthToken(token);
        targetUserId = payload.userId;
      } catch (tokenErr) {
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

  static async submitOrganizerResponse(data: {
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
    let targetUserId = data.authenticatedUserId;

    if (data.token) {
      try {
        const payload = verifyAuthToken(data.token);
        targetUserId = payload.userId;
      } catch (tokenErr) {
        const err: any = new Error('Your response link has expired or is invalid.');
        err.statusCode = 401;
        throw err;
      }
    }

    if (!targetUserId) {
      const err: any = new Error('Authentication or valid token is required.');
      err.statusCode = 401;
      throw err;
    }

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
      ? (existingUser.full_name || 'Individual Organizer')
      : (data.organization || data.organization_name || existingUser.organization || '').trim();
    const finalOrgType = (data.organization_type || data.organizationType || '').trim();
    const finalPosition = (data.applicant_position || data.applicantPosition || data.position || '').trim();
    const finalOrgDesc = (data.organization_description || data.organizationDescription || '').trim();
    const finalOrgWebsite = (data.organization_website || data.organizationWebsite || data.website || '').trim();
    const finalOrgLogo = (data.organization_logo || data.organizationLogo || '').trim();
    const personalIntro = (data.personal_introduction || data.personalIntroduction || '').trim();
    const finalBio = isIndividual ? personalIntro : finalOrgDesc;

    // Combine admin question with applicant answer for transparent history in the review modal
    const applicantAnswer = (data.answer || '').trim();
    const existingQuestion = existingUser.organizer_info_requested_notes || '';
    let updatedNotesHistory = existingQuestion;
    if (applicantAnswer) {
      updatedNotesHistory = existingQuestion
        ? `${existingQuestion}\n\n[Applicant Answer]: ${applicantAnswer}`
        : `[Applicant Answer]: ${applicantAnswer}`;
    }

    const currentSocials = typeof existingUser.organizer_socials === 'object' && existingUser.organizer_socials !== null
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
        isIndividual ? null : (finalOrgType || null),
        isIndividual ? null : (finalPosition || null),
        isIndividual ? null : (finalOrgDesc || null),
        isIndividual ? null : (finalOrgWebsite || null),
        isIndividual ? null : (finalOrgLogo || null),
        finalBio || null,
        finalPhone || null,
        JSON.stringify(updatedSocials),
        updatedNotesHistory,
        targetUserId,
      ]
    );

    // Invalidate admin cache so updated application appears in review queue immediately
    try {
      await CacheService.delPattern('admin:users:*');
      await CacheService.del('admin:dashboard:metrics');
    } catch (cacheErr) {
      // ignore
    }

    return {
      success: true,
      message: 'Your response and updated application have been submitted successfully. Sheeba Administration is reviewing your details.',
    };
  }
}
