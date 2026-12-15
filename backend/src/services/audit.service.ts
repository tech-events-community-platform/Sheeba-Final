import { query } from '../config/db';
import { ensureAuditTableInitialized, sanitizeAuditMetadata } from './audit/auditSetup';

export interface AuditQueryClient {
  query: (text: string, params?: unknown[]) => Promise<{ rowCount: number | null; rows: Record<string, unknown>[] }>;
}

export interface LogActionParams {
  action: string;
  category:
    | 'USER_MANAGEMENT'
    | 'EVENTS'
    | 'REGISTRATIONS'
    | 'BADGES'
    | 'ORGANIZER_SPONSOR'
    | 'MODERATION'
    | 'RECYCLE_BIN'
    | 'PAYMENTS'
    | 'AUTH_SECURITY'
    | 'LANDING_PAGE';
  entityType: string;
  entityId: string;
  entityTitle?: string;
  performedBy?: string | null;
  performedByName?: string;
  performedByEmail?: string;
  performedByRole?: string;
  details?: string;
  metadata?: Record<string, any>;
}

const INSERT_AUDIT_LOG_SQL = `INSERT INTO system_audit_logs (
  action, category, entity_type, entity_id, entity_title,
  performed_by, performed_by_name, performed_by_email, performed_by_role,
  details, metadata, created_at
) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, NOW())`;

export class AuditService {
  private static async buildAuditValues(
    params: LogActionParams,
    queryRunner: AuditQueryClient
  ): Promise<unknown[]> {
    let performedByName = params.performedByName || null;
    let performedByEmail = params.performedByEmail || null;
    let performedByRole = params.performedByRole || null;

    if (params.performedBy && (!performedByName || !performedByEmail || !performedByRole)) {
      const userRes = await queryRunner.query(
        'SELECT full_name, email, role FROM users WHERE id = $1 LIMIT 1',
        [params.performedBy]
      );
      if (userRes.rows.length > 0) {
        performedByName = performedByName || (userRes.rows[0].full_name ? String(userRes.rows[0].full_name) : null);
        performedByEmail = performedByEmail || (userRes.rows[0].email ? String(userRes.rows[0].email) : null);
        performedByRole = performedByRole || (userRes.rows[0].role ? String(userRes.rows[0].role) : null);
      }
    }

    const cleanMeta = sanitizeAuditMetadata(params.metadata);

    return [
      params.action,
      params.category,
      params.entityType,
      String(params.entityId),
      params.entityTitle || null,
      params.performedBy || null,
      performedByName,
      performedByEmail,
      performedByRole,
      params.details || null,
      JSON.stringify(cleanMeta),
    ];
  }

  static async logActionWithClient(client: AuditQueryClient, params: LogActionParams): Promise<void> {
    const values = await this.buildAuditValues(params, client);
    await client.query(INSERT_AUDIT_LOG_SQL, values);
  }

  static async logAction(params: LogActionParams): Promise<void> {
    try {
      const defaultRunner: AuditQueryClient = { query };
      const values = await this.buildAuditValues(params, defaultRunner);
      await query(INSERT_AUDIT_LOG_SQL, values);
    } catch (err: any) {
      console.warn('[AuditService] Failed to record audit log:', err?.message || err);
    }
  }

  static async initAuditTable(): Promise<void> {
    return ensureAuditTableInitialized();
  }

  static async getAuditLogs(params: {
    page?: number;
    limit?: number;
    search?: string;
    category?: string;
    action?: string;
  }): Promise<{
    logs: any[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    categoryCounts: Record<string, number>;
  }> {
    await this.initAuditTable();

    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 15));
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const values: any[] = [];
    let pIdx = 1;

    if (params.category && params.category !== 'ALL' && params.category.trim()) {
      conditions.push(`category = $${pIdx}`);
      values.push(params.category.trim().toUpperCase());
      pIdx++;
    }

    if (params.action && params.action !== 'ALL' && params.action.trim()) {
      conditions.push(`action = $${pIdx}`);
      values.push(params.action.trim());
      pIdx++;
    }

    if (params.search && params.search.trim()) {
      const term = `%${params.search.trim().toLowerCase()}%`;
      conditions.push(
        `(LOWER(action) LIKE $${pIdx} OR LOWER(COALESCE(entity_title, '')) LIKE $${pIdx} OR LOWER(COALESCE(performed_by_name, '')) LIKE $${pIdx} OR LOWER(COALESCE(performed_by_email, '')) LIKE $${pIdx} OR LOWER(COALESCE(details, '')) LIKE $${pIdx} OR LOWER(entity_id) LIKE $${pIdx})`
      );
      values.push(term);
      pIdx++;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*)::INTEGER AS total FROM system_audit_logs ${whereClause}`;
    const countRes = await query(countSql, values);
    const total = countRes.rows[0]?.total || 0;
    const totalPages = Math.ceil(total / limit) || 1;

    const dataValues = [...values, limit, offset];
    const dataSql = `
      SELECT 
        id, action, category, entity_type, entity_id, entity_title,
        performed_by, performed_by_name, performed_by_email, performed_by_role,
        details, metadata, created_at
      FROM system_audit_logs
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${pIdx} OFFSET $${pIdx + 1}
    `;
    const dataRes = await query(dataSql, dataValues);

    const catRes = await query(`
      SELECT category, COUNT(*)::INTEGER AS count
      FROM system_audit_logs
      GROUP BY category
    `);
    const categoryCounts: Record<string, number> = { ALL: total };
    for (const r of catRes.rows) {
      categoryCounts[r.category] = r.count;
    }

    return {
      logs: dataRes.rows.map((row: any) => ({
        id: row.id,
        action: row.action,
        category: row.category,
        entityType: row.entity_type,
        entityId: row.entity_id,
        entityTitle: row.entity_title,
        performedBy: row.performed_by,
        performedByName: row.performed_by_name || (row.performed_by ? 'System User' : 'System Routine'),
        performedByEmail: row.performed_by_email || '',
        performedByRole: row.performed_by_role || '',
        details: row.details,
        metadata: row.metadata || {},
        createdAt: row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString(),
      })),
      pagination: { page, limit, total, totalPages },
      categoryCounts,
    };
  }
}
