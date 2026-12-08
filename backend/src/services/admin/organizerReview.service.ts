import { query } from '../../config/db';
import { EmailService } from '../email.service';
import { CacheService } from '../cache.service';
import { AuditService } from '../audit.service';
import { signAuthToken } from '../../utils/jwt.util';
import { mapOrganizer } from './userMappers';

export async function approveOrganizer(userId: string) {
  const res = await query(
    `UPDATE users
     SET role = 'organizer',
         approval_status = 'approved',
         organizer_approval_status = 'approved',
         is_organizer = TRUE,
         is_active = TRUE,
         organizer_rejection_reason = NULL,
         organizer_info_requested_notes = NULL,
         updated_at = NOW()
     WHERE id = $1 AND (role = 'organizer' OR is_organizer = TRUE OR organizer_approval_status IS NOT NULL)
     RETURNING id, full_name, email, role, organization, is_active, approval_status, is_organizer, organizer_approval_status`,
    [userId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Organizer account not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = res.rows[0];
  try {
    await EmailService.sendOrganizerApprovalEmail(
      user.email,
      user.full_name,
      user.organization || user.full_name
    );
  } catch (e) {
    console.warn('Failed to dispatch organizer approval email:', e);
  }

  await CacheService.del('admin:dashboard:metrics');
  await CacheService.delPattern('*http:*/api/admin*');

  await AuditService.logAction({
    action: 'ORGANIZER_APPROVED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: userId,
    entityTitle: user.organization || user.full_name,
    details: `Organizer application approved for ${user.full_name} (${user.email})`,
    metadata: { role: 'organizer', email: user.email, organization: user.organization },
  });

  return user;
}

export async function rejectOrganizer(userId: string, reason?: string) {
  const res = await query(
    `UPDATE users
     SET approval_status = 'rejected',
         organizer_approval_status = 'rejected',
         role = 'attendee',
         is_organizer = FALSE,
         is_active = TRUE,
         organizer_rejection_reason = COALESCE($2, organizer_rejection_reason),
         updated_at = NOW()
     WHERE id = $1 AND (role = 'organizer' OR is_organizer = TRUE OR organizer_approval_status IS NOT NULL)
     RETURNING id, full_name, email, role, organization, is_active, approval_status, is_organizer, organizer_approval_status, organizer_rejection_reason`,
    [userId, reason ? reason.trim() : null]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Organizer account not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = res.rows[0];
  try {
    await EmailService.sendOrganizerRejectionEmail(
      user.email,
      user.full_name,
      user.organization || user.full_name,
      reason
    );
  } catch (e) {
    console.warn('Failed to dispatch organizer rejection email:', e);
  }

  await CacheService.del('admin:dashboard:metrics');
  await CacheService.delPattern('*http:*/api/admin*');

  await AuditService.logAction({
    action: 'ORGANIZER_REJECTED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: userId,
    entityTitle: user.organization || user.full_name,
    details: reason ? `Organizer application rejected: ${reason}` : 'Organizer application rejected',
    metadata: { email: user.email, reason },
  });

  return user;
}

export async function requestOrganizerInfo(userId: string, notes: string) {
  if (!notes || !notes.trim()) {
    const err: any = new Error('Please specify the additional information requested.');
    err.statusCode = 400;
    throw err;
  }

  const res = await query(
    `UPDATE users
     SET organizer_approval_status = 'more_info_needed',
         is_organizer = FALSE,
         organizer_info_requested_notes = $2,
         updated_at = NOW()
     WHERE id = $1 AND (role = 'organizer' OR is_organizer = TRUE OR organizer_approval_status IS NOT NULL)
     RETURNING id, full_name, email, role, organization, is_active, approval_status, is_organizer, organizer_approval_status, organizer_info_requested_notes`,
    [userId, notes.trim()]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Organizer account not found.');
    err.statusCode = 404;
    throw err;
  }

  const user = res.rows[0];
  const actionToken = signAuthToken({
    userId: user.id,
    email: user.email,
    role: 'attendee',
    fullName: user.full_name,
  });

  try {
    await EmailService.sendOrganizerInfoRequestedEmail(
      user.email,
      user.full_name,
      user.organization || user.full_name,
      notes.trim(),
      actionToken
    );
  } catch (e) {
    console.warn('Failed to dispatch organizer info requested email:', e);
  }

  await CacheService.del('admin:dashboard:metrics');
  await CacheService.delPattern('*http:*/api/admin*');

  await AuditService.logAction({
    action: 'ORGANIZER_INFO_REQUESTED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: userId,
    entityTitle: user.organization || user.full_name,
    details: `Additional information requested: ${notes.trim()}`,
    metadata: { email: user.email, notes: notes.trim() },
  });

  return user;
}

export async function getOrganizerDetails(userId: string) {
  const res = await query(
    `SELECT id, full_name, email, phone, organization, role, is_active, approval_status,
            is_organizer, organizer_approval_status, created_at,
            applicant_type, organization_type, applicant_position, organization_description,
            organization_website, organization_logo, organizer_rejection_reason,
            organizer_info_requested_notes, organizer_applied_at, bio, organizer_bio, avatar_url
     FROM users
     WHERE id = $1 AND (role = 'organizer' OR is_organizer = TRUE OR organizer_approval_status IS NOT NULL) AND deleted_at IS NULL`,
    [userId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('Organizer record not found.');
    err.statusCode = 404;
    throw err;
  }

  return mapOrganizer(res.rows[0]);
}
