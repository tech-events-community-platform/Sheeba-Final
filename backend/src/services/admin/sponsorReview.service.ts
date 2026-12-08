import { query } from '../../config/db';
import { EmailService } from '../email.service';
import { CacheService } from '../cache.service';
import { AuditService } from '../audit.service';

export async function approveSponsor(userId: string) {
  const res = await query(
    `UPDATE users
     SET approval_status = 'approved',
         is_active = TRUE,
         updated_at = NOW()
     WHERE id = $1 AND role = 'sponsor'
     RETURNING id, full_name, email, role, company_name, organization, is_active, approval_status`,
    [userId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Sponsor account not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = res.rows[0];
  try {
    await EmailService.sendSponsorApprovalEmail(
      user.email,
      user.full_name,
      user.company_name || user.organization || 'Corporate Partner'
    );
  } catch (e) {
    console.warn('Failed to dispatch sponsor approval email:', e);
  }

  await CacheService.del('admin:dashboard:metrics');
  await CacheService.delPattern('*http:*/api/admin*');

  await AuditService.logAction({
    action: 'SPONSOR_APPROVED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: userId,
    entityTitle: user.company_name || user.organization || user.full_name,
    details: `Corporate sponsor approved: ${user.company_name || user.full_name} (${user.email})`,
    metadata: { role: 'sponsor', email: user.email, companyName: user.company_name },
  });

  return user;
}

export async function rejectSponsor(userId: string) {
  const res = await query(
    `UPDATE users
     SET approval_status = 'rejected',
         is_active = FALSE,
         updated_at = NOW()
     WHERE id = $1 AND role = 'sponsor'
     RETURNING id, full_name, email, role, company_name, organization, is_active, approval_status`,
    [userId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Sponsor account not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = res.rows[0];
  try {
    await EmailService.sendSponsorRejectionEmail(
      user.email,
      user.full_name,
      user.company_name || user.organization || 'Corporate Partner'
    );
  } catch (e) {
    console.warn('Failed to dispatch sponsor rejection email:', e);
  }

  await CacheService.del('admin:dashboard:metrics');
  await CacheService.delPattern('*http:*/api/admin*');

  await AuditService.logAction({
    action: 'SPONSOR_REJECTED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: userId,
    entityTitle: user.company_name || user.organization || user.full_name,
    details: `Corporate sponsor application rejected for ${user.company_name || user.full_name}`,
    metadata: { role: 'sponsor', email: user.email, companyName: user.company_name },
  });

  return user;
}

export async function getSponsorDetails(sponsorId: string) {
  const res = await query(
    `SELECT 
      u.id, u.full_name, u.email, u.phone, u.company_name, u.industry_category,
      u.company_phone, u.company_website, u.bio, u.avatar_url,
      u.sponsor_preferences, u.organization, u.role, u.is_active,
      u.approval_status, u.created_at, u.updated_at
     FROM users u
     WHERE u.id = $1 AND u.role = 'sponsor' AND u.deleted_at IS NULL`,
    [sponsorId]
  );

  if (!res.rows || res.rows.length === 0) {
    const err: any = new Error('Sponsor account not found.');
    err.statusCode = 404;
    throw err;
  }

  const s = res.rows[0];
  return {
    id: s.id,
    name: s.full_name,
    email: s.email,
    phone: s.phone || '',
    companyName: s.company_name || s.organization || 'Corporate Partner',
    industryCategory: s.industry_category || 'Technology',
    companyPhone: s.company_phone || s.phone || '',
    website: s.company_website || '',
    companyWebsite: s.company_website || '',
    bio: s.bio || '',
    avatarUrl: s.avatar_url || '',
    sponsorPreferences: s.sponsor_preferences || {},
    status:
      s.approval_status === 'pending'
        ? 'Pending Approval'
        : s.approval_status === 'approved'
        ? 'Active'
        : 'Rejected',
    approvalStatus: s.approval_status,
    isActive: s.approval_status === 'approved',
    registeredAt: s.created_at,
    updatedAt: s.updated_at,
  };
}
