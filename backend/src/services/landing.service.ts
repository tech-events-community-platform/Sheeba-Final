import { AuditService, LogActionParams } from './audit.service';
import { CacheService } from './cache.service';
import { DEFAULT_LANDING_PAGE_KEY } from './landing/landingBaseline';
import { ensureLandingBaselineInitialized, TransactionalDbClient } from './landing/landingInit.service';
import {
  assertNoConcurrencyConflict,
  createHttpError,
  deepEqualJson,
  defaultLandingDbAdapter,
  LandingAdminState,
  LandingDbAdapter,
  mapAdminStateRow,
  mapVersionRow,
  PublishedLandingPayload,
  toIsoString,
} from './landing/landingHelpers';
import { LandingPageContent, LandingPageVersionRecord } from '../types/landing.types';

export const LANDING_PUBLIC_CACHE_PREFIX = 'http:/api/landing';

type AuditLoggerFn = (params: LogActionParams) => Promise<void>;

export class LandingPageService {
  private static db: LandingDbAdapter = defaultLandingDbAdapter;
  private static auditLoggerOverride: AuditLoggerFn | null = null;

  public static setTestOverrides(overrides?: {
    db?: LandingDbAdapter | null;
    auditLogger?: AuditLoggerFn | null;
  }): void {
    this.db = overrides?.db ?? defaultLandingDbAdapter;
    this.auditLoggerOverride = overrides?.auditLogger ?? null;
  }

  private static async recordNonTransactionalAudit(params: LogActionParams): Promise<void> {
    if (this.auditLoggerOverride) {
      await this.auditLoggerOverride(params);
      return;
    }
    await AuditService.logAction(params);
  }

  private static async fetchAdminStateRow(
    queryRunner: { query: LandingDbAdapter['query'] },
    pageKey: string
  ): Promise<LandingAdminState> {
    const res = await queryRunner.query(
      `SELECT
        c.*,
        du.full_name AS draft_updated_by_name,
        du.email AS draft_updated_by_email,
        pu.full_name AS published_by_name,
        pu.email AS published_by_email
      FROM landing_page_configs c
      LEFT JOIN users du ON c.draft_updated_by = du.id
      LEFT JOIN users pu ON c.published_by = pu.id
      WHERE c.page_key = $1
      LIMIT 1`,
      [pageKey]
    );

    if (!res.rowCount || res.rowCount === 0) {
      throw createHttpError('Landing page configuration not found.', 404, 'LANDING_CONFIG_NOT_FOUND');
    }

    return mapAdminStateRow(res.rows[0]);
  }

  private static async withLockedConfigTransaction<T>(
    pageKey: string,
    expectedUpdatedAt: string | undefined,
    fn: (client: TransactionalDbClient, lockedRow: Record<string, unknown>) => Promise<T>
  ): Promise<T> {
    const client = await this.db.getClient();
    try {
      await client.query('BEGIN');
      await ensureLandingBaselineInitialized({ pageKey, client });

      const lockedRes = await client.query(
        `SELECT * FROM landing_page_configs WHERE page_key = $1 FOR UPDATE`,
        [pageKey]
      );
      if (!lockedRes.rowCount || lockedRes.rowCount === 0) {
        throw createHttpError('Landing page configuration not found.', 404, 'LANDING_CONFIG_NOT_FOUND');
      }

      const lockedRow = lockedRes.rows[0];
      assertNoConcurrencyConflict(lockedRow.draft_updated_at, expectedUpdatedAt);

      const result = await fn(client, lockedRow);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // Ignore rollback failure
      }
      throw error;
    } finally {
      if (typeof client.release === 'function') {
        client.release();
      }
    }
  }

  static async getPublished(pageKey: string = DEFAULT_LANDING_PAGE_KEY): Promise<PublishedLandingPayload> {
    const selectPublished = () =>
      this.db.query(
        `SELECT page_key, published_content, published_version_number, published_at
         FROM landing_page_configs
         WHERE page_key = $1
         LIMIT 1`,
        [pageKey]
      );

    let res = await selectPublished();
    if (!res.rowCount || res.rowCount === 0) {
      await ensureLandingBaselineInitialized({
        pageKey,
        clientFactory: () => this.db.getClient(),
      });
      res = await selectPublished();
    }

    if (!res.rowCount || res.rowCount === 0) {
      throw createHttpError('Published landing page content is unavailable.', 404, 'LANDING_CONFIG_NOT_FOUND');
    }

    const row = res.rows[0];
    return {
      pageKey: String(row.page_key),
      content: row.published_content as LandingPageContent,
      versionNumber: Number(row.published_version_number),
      publishedAt: toIsoString(row.published_at),
    };
  }

  static async getAdminState(pageKey: string = DEFAULT_LANDING_PAGE_KEY): Promise<LandingAdminState> {
    let res = await this.db.query(
      `SELECT 1 FROM landing_page_configs WHERE page_key = $1 LIMIT 1`,
      [pageKey]
    );
    if (!res.rowCount || res.rowCount === 0) {
      await ensureLandingBaselineInitialized({
        pageKey,
        clientFactory: () => this.db.getClient(),
      });
    }
    return this.fetchAdminStateRow(this.db, pageKey);
  }

  static async saveDraft(params: {
    pageKey?: string;
    content: LandingPageContent;
    adminId: string;
    expectedUpdatedAt?: string;
  }): Promise<LandingAdminState> {
    const pageKey = params.pageKey || DEFAULT_LANDING_PAGE_KEY;

    const updatedState = await this.withLockedConfigTransaction(
      pageKey,
      params.expectedUpdatedAt,
      async (client, lockedRow) => {
        const hasUnpublishedChanges = !deepEqualJson(params.content, lockedRow.published_content);

        await client.query(
          `UPDATE landing_page_configs
           SET draft_content = $2::jsonb,
               has_unpublished_changes = $3,
               draft_updated_by = $4,
               draft_updated_at = NOW(),
               updated_at = NOW()
           WHERE page_key = $1`,
          [pageKey, JSON.stringify(params.content), hasUnpublishedChanges, params.adminId]
        );

        return this.fetchAdminStateRow(client, pageKey);
      }
    );

    await this.recordNonTransactionalAudit({
      action: 'LANDING_DRAFT_SAVED',
      category: 'LANDING_PAGE',
      entityType: 'landing_page',
      entityId: pageKey,
      entityTitle: 'Public Landing Page Draft',
      performedBy: params.adminId,
      details: 'Updated landing page draft content.',
      metadata: {
        hasUnpublishedChanges: updatedState.hasUnpublishedChanges,
        publishedVersionNumber: updatedState.publishedVersionNumber,
      },
    });

    return updatedState;
  }

  static async publishDraft(params: {
    pageKey?: string;
    adminId: string;
    changeSummary?: string;
    expectedUpdatedAt?: string;
  }): Promise<LandingAdminState> {
    const pageKey = params.pageKey || DEFAULT_LANDING_PAGE_KEY;
    const summary = params.changeSummary?.trim() || 'Published landing page updates';

    const updatedState = await this.withLockedConfigTransaction(
      pageKey,
      params.expectedUpdatedAt,
      async (client, lockedRow) => {
        const hasChanges = !deepEqualJson(lockedRow.draft_content, lockedRow.published_content);
        if (!hasChanges) {
          throw createHttpError(
            'There are no unpublished draft changes to publish.',
            400,
            'NO_UNPUBLISHED_CHANGES'
          );
        }

        const nextVersionRes = await client.query(
          `SELECT COALESCE(MAX(version_number), 0)::INTEGER + 1 AS next_version
           FROM landing_page_versions
           WHERE page_key = $1`,
          [pageKey]
        );
        const nextVersion = Number(nextVersionRes.rows[0]?.next_version ?? 1);

        const adminRes = await client.query(
          `SELECT full_name, email, role FROM users WHERE id = $1 LIMIT 1`,
          [params.adminId]
        );
        const adminName = adminRes.rows[0]?.full_name ? String(adminRes.rows[0].full_name) : null;
        const adminEmail = adminRes.rows[0]?.email ? String(adminRes.rows[0].email) : null;
        const adminRole = adminRes.rows[0]?.role ? String(adminRes.rows[0].role) : undefined;

        const draftPayload = JSON.stringify(lockedRow.draft_content);

        await client.query(
          `INSERT INTO landing_page_versions (
            page_key, version_number, action_type, content, change_summary,
            created_by, created_by_name, created_by_email
          ) VALUES ($1, $2, 'publish', $3::jsonb, $4, $5, $6, $7)`,
          [pageKey, nextVersion, draftPayload, summary, params.adminId, adminName, adminEmail]
        );

        await client.query(
          `UPDATE landing_page_configs
           SET published_content = draft_content,
               published_version_number = $2,
               has_unpublished_changes = FALSE,
               published_by = $3,
               published_at = NOW(),
               updated_at = NOW()
           WHERE page_key = $1`,
          [pageKey, nextVersion, params.adminId]
        );

        const state = await this.fetchAdminStateRow(client, pageKey);

        const auditParams: LogActionParams = {
          action: 'LANDING_PUBLISHED',
          category: 'LANDING_PAGE',
          entityType: 'landing_page',
          entityId: pageKey,
          entityTitle: `Landing Page v${state.publishedVersionNumber}`,
          performedBy: params.adminId,
          performedByName: adminName ?? undefined,
          performedByEmail: adminEmail ?? undefined,
          performedByRole: adminRole,
          details: summary,
          metadata: {
            publishedVersionNumber: state.publishedVersionNumber,
          },
        };

        await AuditService.logActionWithClient(client, auditParams);
        if (this.auditLoggerOverride) {
          await this.auditLoggerOverride(auditParams);
        }

        return state;
      }
    );

    await CacheService.delPrefix(LANDING_PUBLIC_CACHE_PREFIX);

    return updatedState;
  }

  static async restoreBaselineToDraft(params: {
    pageKey?: string;
    adminId: string;
    changeSummary?: string;
    expectedUpdatedAt?: string;
  }): Promise<LandingAdminState> {
    const pageKey = params.pageKey || DEFAULT_LANDING_PAGE_KEY;

    const updatedState = await this.withLockedConfigTransaction(
      pageKey,
      params.expectedUpdatedAt,
      async (client, lockedRow) => {
        const hasUnpublishedChanges = !deepEqualJson(lockedRow.baseline_content, lockedRow.published_content);

        await client.query(
          `UPDATE landing_page_configs
           SET draft_content = baseline_content,
               has_unpublished_changes = $2,
               draft_updated_by = $3,
               draft_updated_at = NOW(),
               updated_at = NOW()
           WHERE page_key = $1`,
          [pageKey, hasUnpublishedChanges, params.adminId]
        );

        return this.fetchAdminStateRow(client, pageKey);
      }
    );

    await this.recordNonTransactionalAudit({
      action: 'LANDING_BASELINE_RESTORED_TO_DRAFT',
      category: 'LANDING_PAGE',
      entityType: 'landing_page',
      entityId: pageKey,
      entityTitle: 'Original Baseline Restored to Draft',
      performedBy: params.adminId,
      details: params.changeSummary?.trim() || 'Restored original hardcoded baseline into draft.',
      metadata: {
        hasUnpublishedChanges: updatedState.hasUnpublishedChanges,
        publishedVersionNumber: updatedState.publishedVersionNumber,
      },
    });

    return updatedState;
  }

  static async getVersions(params: {
    pageKey?: string;
    page?: number;
    limit?: number;
  }): Promise<{
    versions: LandingPageVersionRecord[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const pageKey = params.pageKey || DEFAULT_LANDING_PAGE_KEY;
    const page = Math.max(1, Number(params.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(params.limit) || 20));
    const offset = (page - 1) * limit;

    await this.getAdminState(pageKey);

    const countRes = await this.db.query(
      `SELECT COUNT(*)::INTEGER AS total FROM landing_page_versions WHERE page_key = $1`,
      [pageKey]
    );
    const total = Number(countRes.rows[0]?.total ?? 0);
    const totalPages = Math.ceil(total / limit) || 1;

    const listRes = await this.db.query(
      `SELECT id, page_key, version_number, action_type, content, change_summary,
              created_by, created_by_name, created_by_email, created_at
       FROM landing_page_versions
       WHERE page_key = $1
       ORDER BY version_number DESC
       LIMIT $2 OFFSET $3`,
      [pageKey, limit, offset]
    );

    return {
      versions: listRes.rows.map(mapVersionRow),
      pagination: { page, limit, total, totalPages },
    };
  }

  static async restoreVersionToDraft(params: {
    pageKey?: string;
    versionId: string;
    adminId: string;
    expectedUpdatedAt?: string;
  }): Promise<{ state: LandingAdminState; restoredFromVersion: number }> {
    const pageKey = params.pageKey || DEFAULT_LANDING_PAGE_KEY;

    const outcome = await this.withLockedConfigTransaction(
      pageKey,
      params.expectedUpdatedAt,
      async (client, lockedRow) => {
        const verRes = await client.query(
          `SELECT id, version_number, content
           FROM landing_page_versions
           WHERE id = $1 AND page_key = $2
           LIMIT 1`,
          [params.versionId, pageKey]
        );

        if (!verRes.rowCount || verRes.rowCount === 0) {
          throw createHttpError('Landing page version not found.', 404, 'LANDING_VERSION_NOT_FOUND');
        }

        const versionRow = verRes.rows[0];
        const restoredFromVersion = Number(versionRow.version_number);
        const hasUnpublishedChanges = !deepEqualJson(versionRow.content, lockedRow.published_content);

        await client.query(
          `UPDATE landing_page_configs
           SET draft_content = $2::jsonb,
               has_unpublished_changes = $3,
               draft_updated_by = $4,
               draft_updated_at = NOW(),
               updated_at = NOW()
           WHERE page_key = $1`,
          [pageKey, JSON.stringify(versionRow.content), hasUnpublishedChanges, params.adminId]
        );

        const state = await this.fetchAdminStateRow(client, pageKey);
        return { state, restoredFromVersion };
      }
    );

    await this.recordNonTransactionalAudit({
      action: 'LANDING_VERSION_RESTORED_TO_DRAFT',
      category: 'LANDING_PAGE',
      entityType: 'landing_page',
      entityId: pageKey,
      entityTitle: `Restored v${outcome.restoredFromVersion} to Draft`,
      performedBy: params.adminId,
      details: `Restored version ${outcome.restoredFromVersion} into draft without publishing.`,
      metadata: {
        restoredVersionId: params.versionId,
        restoredVersionNumber: outcome.restoredFromVersion,
        hasUnpublishedChanges: outcome.state.hasUnpublishedChanges,
      },
    });

    return outcome;
  }
}
