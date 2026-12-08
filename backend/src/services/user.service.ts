import { query } from '../config/db';
import { AuthService } from './auth.service';
import { BadgeService } from './badge.service';
import { syncUserToEventVendors, auditProfileUpdate } from './user/profileSync';
import { deleteUserAccount, exportUserData, getUserAttendanceHistory } from './user/userAccount';

export class UserService {
  static async getUserProfile(userId: string) {
    return AuthService.getCurrentUser(userId);
  }

  static async getPublicProfile(userId: string, viewerId?: string, viewerRole?: string) {
    const result = await query(
      `SELECT id, email, full_name, role, phone, bio, organization, avatar_url, visibility, member_since, created_at
       FROM users WHERE id = $1`,
      [userId]
    );

    if (!result.rowCount || result.rowCount === 0) {
      const err: any = new Error('Public profile not found.');
      err.statusCode = 404;
      throw err;
    }

    const user = result.rows[0];
    const isOwner = viewerId === user.id;
    const isAdmin = viewerRole?.toLowerCase() === 'admin';
    const isPrivate = user.visibility === 'private';

    if (isPrivate && !isOwner && !isAdmin) {
      return {
        isPrivate: true,
        user: {
          id: user.id,
          name: user.full_name,
          avatarUrl: user.avatar_url,
          memberSince: user.member_since,
          visibility: 'private',
        },
        badges: [],
        message: 'This attendee has made their verified profile private.',
      };
    }

    const stats = await AuthService.computeUserStats(user.id);
    const badges = await BadgeService.getAttendeeBadges(user.id);
    const formatted = AuthService.formatUserResponse(user, stats);

    if (!isOwner && !isAdmin) {
      formatted.email = undefined;
      formatted.phone = undefined;
      formatted.companyPhone = undefined;
    }

    return {
      isPrivate: false,
      isOwnerPreview: isOwner && isPrivate,
      user: formatted,
      badges,
    };
  }

  static async updateUserProfile(
    userId: string,
    data: {
      full_name?: string;
      phone?: string;
      bio?: string;
      organization?: string;
      visibility?: 'public' | 'private';
      avatar_url?: string | null;
      company_name?: string | null;
      industry_category?: string | null;
      company_phone?: string | null;
      company_website?: string | null;
      applicant_type?: string | null;
      organization_type?: string | null;
      applicant_position?: string | null;
      organization_description?: string | null;
      organization_website?: string | null;
      organization_logo?: string | null;
      organizer_bio?: string | null;
      organizer_socials?: Record<string, string> | null;
    }
  ) {
    const fields: string[] = [];
    const values: any[] = [];
    let counter = 1;

    const directCols = [
      'full_name',
      'phone',
      'bio',
      'organization',
      'company_name',
      'industry_category',
      'company_phone',
      'company_website',
      'visibility',
      'applicant_type',
      'organization_type',
      'applicant_position',
      'organization_description',
      'organization_website',
    ] as const;

    for (const col of directCols) {
      if (data[col] !== undefined) {
        fields.push(`${col} = $${counter++}`);
        values.push(data[col]);
      }
    }

    if (data.organization_logo !== undefined) {
      const cleanLogo = data.organization_logo && data.organization_logo.trim() ? data.organization_logo.trim() : null;
      fields.push(`organization_logo = $${counter++}`);
      values.push(cleanLogo);
      if (data.avatar_url === undefined) {
        fields.push(`avatar_url = $${counter++}`);
        values.push(cleanLogo);
      }
    }
    if (data.avatar_url !== undefined) {
      const cleanAvatar = data.avatar_url && data.avatar_url.trim() ? data.avatar_url.trim() : null;
      fields.push(`avatar_url = $${counter++}`);
      values.push(cleanAvatar);
    }
    if (data.organizer_bio !== undefined) {
      fields.push(`organizer_bio = $${counter++}`);
      values.push(data.organizer_bio);
      if (data.bio === undefined && data.organizer_bio) {
        fields.push(`bio = $${counter++}`);
        values.push(data.organizer_bio);
      }
    }
    if (data.organizer_socials !== undefined) {
      fields.push(`organizer_socials = $${counter++}`);
      values.push(
        typeof data.organizer_socials === 'object'
          ? JSON.stringify(data.organizer_socials)
          : data.organizer_socials
      );
    }

    if (fields.length === 0) {
      return this.getUserProfile(userId);
    }

    fields.push(`updated_at = NOW()`);
    values.push(userId);

    const queryText = `
      UPDATE users
      SET ${fields.join(', ')}
      WHERE id = $${counter}
      RETURNING id, email, full_name, role, phone, bio, organization, company_name, industry_category, company_phone, company_website, avatar_url, visibility, member_since, is_active, approval_status, is_organizer, organizer_approval_status, organizer_bio, organizer_socials, applicant_type, organization_type, applicant_position, organization_description, organization_website, organization_logo, sponsor_preferences, created_at, updated_at
    `;

    const result = await query(queryText, values);
    if (!result.rowCount || result.rowCount === 0) {
      const err: any = new Error('User not found.');
      err.statusCode = 404;
      throw err;
    }

    const rawUser = result.rows[0];
    const stats = await AuthService.computeUserStats(userId);
    const formatted = AuthService.formatUserResponse(rawUser, stats);

    await syncUserToEventVendors(userId, rawUser);
    await auditProfileUpdate(rawUser);

    return formatted;
  }

  static async updateVisibility(userId: string, visibility: 'public' | 'private') {
    await query('UPDATE users SET visibility = $1, updated_at = NOW() WHERE id = $2', [visibility, userId]);
    return true;
  }

  static deleteAccount = deleteUserAccount;
  static exportUserData = exportUserData;
  static getUserAttendanceHistory = getUserAttendanceHistory;
}
