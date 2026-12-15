import { PoolClient } from 'pg';
import { getClient } from '../../config/db';
import { DEFAULT_LANDING_CONTENT, DEFAULT_LANDING_PAGE_KEY } from './landingBaseline';

export interface LandingInitResult {
  pageKey: string;
  configInserted: boolean;
  baselineVersionInserted: boolean;
}

export interface TransactionalDbClient {
  query: (text: string, params?: unknown[]) => Promise<{ rowCount: number | null; rows: Record<string, unknown>[] }>;
  release?: () => void;
}

/**
 * Idempotently initializes the landing page configuration and immutable version 1 baseline.
 * Uses a transaction-scoped PostgreSQL advisory lock and ON CONFLICT DO NOTHING so concurrent
 * initializations never overwrite existing drafts, published content, or the baseline record.
 */
export async function ensureLandingBaselineInitialized(options?: {
  pageKey?: string;
  client?: TransactionalDbClient;
  clientFactory?: () => Promise<TransactionalDbClient>;
}): Promise<LandingInitResult> {
  const pageKey = (options?.pageKey || DEFAULT_LANDING_PAGE_KEY).trim() || DEFAULT_LANDING_PAGE_KEY;
  const ownsClient = !options?.client;
  const client: TransactionalDbClient =
    options?.client ??
    (options?.clientFactory ? await options.clientFactory() : ((await getClient()) as PoolClient));
  const serializedBaseline = JSON.stringify(DEFAULT_LANDING_CONTENT);

  try {
    if (ownsClient) {
      await client.query('BEGIN');
    }

    // Serialize concurrent startups / initializations for the same page_key
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1::text)::bigint)', [`landing_page_init:${pageKey}`]);

    const configInsert = await client.query(
      `INSERT INTO landing_page_configs (
        page_key,
        draft_content,
        published_content,
        baseline_content,
        published_version_number,
        has_unpublished_changes
      )
      VALUES ($1, $2::jsonb, $2::jsonb, $2::jsonb, 1, FALSE)
      ON CONFLICT (page_key) DO NOTHING
      RETURNING page_key`,
      [pageKey, serializedBaseline]
    );

    const versionInsert = await client.query(
      `INSERT INTO landing_page_versions (
        page_key,
        version_number,
        action_type,
        content,
        change_summary
      )
      SELECT
        page_key,
        1,
        'baseline',
        baseline_content,
        $2
      FROM landing_page_configs
      WHERE page_key = $1
      ON CONFLICT (page_key, version_number) DO NOTHING
      RETURNING id`,
      [pageKey, 'Initial hardcoded landing page baseline']
    );

    if (ownsClient) {
      await client.query('COMMIT');
    }

    return {
      pageKey,
      configInserted: (configInsert.rowCount ?? 0) > 0,
      baselineVersionInserted: (versionInsert.rowCount ?? 0) > 0,
    };
  } catch (error) {
    if (ownsClient) {
      try {
        await client.query('ROLLBACK');
      } catch {
        // Ignore rollback failure after primary error
      }
    }
    throw error;
  } finally {
    if (ownsClient && typeof client.release === 'function') {
      client.release();
    }
  }
}
