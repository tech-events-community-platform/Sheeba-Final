import { query } from '../../config/db';
import { CacheService } from '../cache.service';
import { AuditService } from '../audit.service';
import { RecycleBinService } from '../recycleBin.service';

export async function toggleUserStatus(userId: string) {
  const res = await query(
    `UPDATE users
     SET is_active = NOT is_active,
         updated_at = NOW()
     WHERE id = $1
     RETURNING id, full_name, email, is_active, approval_status`,
    [userId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    const err: any = new Error('User not found.');
    err.statusCode = 404;
    throw err;
  }

  await CacheService.del('admin:dashboard:metrics');
  await CacheService.delPattern('*http:*/api/admin*');

  const updatedUser = res.rows[0];
  await AuditService.logAction({
    action: updatedUser.is_active ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
    category: 'USER_MANAGEMENT',
    entityType: 'user',
    entityId: userId,
    entityTitle: updatedUser.full_name,
    details: `User account ${updatedUser.is_active ? 'activated' : 'deactivated'} by administrator (${updatedUser.email})`,
    metadata: { email: updatedUser.email, isActive: updatedUser.is_active },
  });

  return updatedUser;
}

export async function deleteUser(
  userId: string,
  adminId: string,
  options?: { permanent?: boolean; reason?: string }
) {
  if (userId === adminId) {
    const err: any = new Error('You cannot delete your own administrator account.');
    err.statusCode = 400;
    throw err;
  }

  const userRes = await query(
    `SELECT id, full_name, email, role, organization, company_name, deleted_at
     FROM users
     WHERE id = $1`,
    [userId]
  );

  if (!userRes.rowCount || userRes.rowCount === 0) {
    const err: any = new Error('User account not found.');
    err.statusCode = 404;
    throw err;
  }

  const targetUser = userRes.rows[0];
  if ((targetUser.role || '').toLowerCase() === 'admin') {
    const err: any = new Error('Administrator accounts cannot be deleted.');
    err.statusCode = 403;
    throw err;
  }

  const cleanReason = options?.reason?.trim() || 'Deleted by platform administrator';

  if (options?.permanent) {
    const payCheck = await query(
      `SELECT COUNT(*)::int AS count FROM payments WHERE user_id = $1 AND status IN ('SETTLED', 'REFUNDED')`,
      [userId]
    );
    if (Number(payCheck.rows[0]?.count || 0) > 0) {
      const err: any = new Error(
        'Cannot permanently delete user: User is tied to settled or refunded payment records. Move to Recycle Bin instead to preserve financial audit records.'
      );
      err.statusCode = 400;
      throw err;
    }

    await RecycleBinService.hardDeleteUserRow(userId);
    await CacheService.del('admin:dashboard:metrics');
    await CacheService.delPattern('*http:*/api/admin*');
    await CacheService.delPattern(`*http:*user:${userId}*`);

    await RecycleBinService.recordAuditLog({
      entityType: 'user',
      entityId: userId,
      action: 'permanent_delete',
      performedBy: adminId,
      entityTitle: targetUser.full_name,
      metadata: { email: targetUser.email, role: targetUser.role, reason: cleanReason },
    });

    await AuditService.logAction({
      action: 'ADMIN_USER_PERMANENTLY_DELETED',
      category: 'USER_MANAGEMENT',
      entityType: 'user',
      entityId: userId,
      entityTitle: targetUser.full_name,
      performedBy: adminId,
      details: `User account "${targetUser.full_name}" (${targetUser.email}) permanently deleted by administrator. Reason: ${cleanReason}`,
      metadata: { email: targetUser.email, role: targetUser.role, permanent: true, reason: cleanReason },
    });

    return {
      id: userId,
      permanent: true,
      message: `User account "${targetUser.full_name}" has been permanently deleted.`,
    };
  }

  if (targetUser.deleted_at) {
    const err: any = new Error('User account is already in the Recycle Bin.');
    err.statusCode = 400;
    throw err;
  }

  await query(
    `UPDATE users
     SET deleted_at = NOW(), deleted_by = $2, is_active = FALSE, updated_at = NOW()
     WHERE id = $1`,
    [userId, adminId]
  );

  await CacheService.del('admin:dashboard:metrics');
  await CacheService.delPattern('*http:*/api/admin*');
  await CacheService.delPattern(`*http:*user:${userId}*`);

  await RecycleBinService.recordAuditLog({
    entityType: 'user',
    entityId: userId,
    action: 'soft_delete',
    performedBy: adminId,
    entityTitle: targetUser.full_name,
    metadata: { email: targetUser.email, role: targetUser.role, reason: cleanReason },
  });

  await AuditService.logAction({
    action: 'ADMIN_USER_DELETED',
    category: 'USER_MANAGEMENT',
    entityType: 'user',
    entityId: userId,
    entityTitle: targetUser.full_name,
    performedBy: adminId,
    details: `User account "${targetUser.full_name}" (${targetUser.email}) moved to Recycle Bin by administrator. Reason: ${cleanReason}`,
    metadata: { email: targetUser.email, role: targetUser.role, permanent: false, reason: cleanReason },
  });

  return {
    id: userId,
    permanent: false,
    message: `User account "${targetUser.full_name}" has been moved to the Recycle Bin.`,
  };
}
