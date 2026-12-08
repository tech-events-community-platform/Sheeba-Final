import { query } from '../../config/db';
import { AuditService } from '../audit.service';

export type RecycleBinEntityType =
  | 'event'
  | 'registration'
  | 'sponsorship_application'
  | 'sponsorship_deal'
  | 'event_vendor'
  | 'user'
  | 'review';

export interface RecycleBinItem {
  id: string;
  entityType: RecycleBinEntityType;
  title: string;
  subtitle?: string;
  description?: string;
  ownerId?: string;
  ownerName?: string;
  deletedAt: string;
  deletedBy?: string;
  deletedByName?: string;
  expiresAt: string;
  daysRemaining: number;
  metadata?: Record<string, any>;
  canRestore: boolean;
  canPermanentDelete: boolean;
  permanentDeleteBlockReason?: string;
}

export interface RecycleBinStats {
  totalItems: number;
  expiringSoonCount: number;
  byType: Record<string, number>;
}

export const RETENTION_DAYS = 30;

export function computeRetention(deletedAt: Date | string): { expiresAt: string; daysRemaining: number } {
  const d = new Date(deletedAt);
  const exp = new Date(d.getTime() + RETENTION_DAYS * 24 * 60 * 60 * 1000);
  const now = new Date();
  const diffMs = exp.getTime() - now.getTime();
  const daysRemaining = Math.max(0, Math.ceil(diffMs / (24 * 60 * 60 * 1000)));
  return {
    expiresAt: exp.toISOString(),
    daysRemaining,
  };
}

export async function recordAuditLog(params: {
  entityType: RecycleBinEntityType;
  entityId: string;
  action: 'soft_delete' | 'restore' | 'permanent_delete' | 'purge_expired';
  performedBy?: string | null;
  entityTitle?: string | null;
  metadata?: Record<string, any>;
}): Promise<void> {
  try {
    await query(
      `INSERT INTO recycle_bin_audit_logs (
        entity_type, entity_id, action, performed_by, entity_title, metadata, created_at
      ) VALUES ($1, $2, $3, $4, $5, $6, NOW())`,
      [
        params.entityType,
        params.entityId,
        params.action,
        params.performedBy || null,
        params.entityTitle || null,
        JSON.stringify(params.metadata || {}),
      ]
    );

    await AuditService.logAction({
      action: `RECYCLE_BIN_${params.action.toUpperCase()}`,
      category: 'RECYCLE_BIN',
      entityType: params.entityType,
      entityId: params.entityId,
      entityTitle: params.entityTitle || undefined,
      performedBy: params.performedBy || null,
      details: `Recycle Bin action: ${params.action.replace('_', ' ')} on ${params.entityType} "${params.entityTitle || params.entityId}"`,
      metadata: params.metadata,
    });
  } catch (err: any) {
    console.warn('[RecycleBinService] Failed to record audit log:', err?.message || err);
  }
}

export async function getAuditLogs(options: { limit?: number; offset?: number } = {}): Promise<any[]> {
  const limit = options.limit || 50;
  const offset = options.offset || 0;

  const res = await query(
    `SELECT 
      l.*,
      u.full_name AS performed_by_name,
      u.email AS performed_by_email,
      u.role AS performed_by_role
     FROM recycle_bin_audit_logs l
     LEFT JOIN users u ON l.performed_by = u.id
     ORDER BY l.created_at DESC
     LIMIT $1 OFFSET $2`,
    [limit, offset]
  );

  return res.rows;
}
