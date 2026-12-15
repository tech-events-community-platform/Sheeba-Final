import { getClient as dbGetClient, query as dbQuery } from '../../config/db';
import {
  LandingPageConfigRecord,
  LandingPageContent,
  LandingPageVersionRecord,
  LandingVersionAction,
} from '../../types/landing.types';
import { TransactionalDbClient } from './landingInit.service';

export interface LandingDbAdapter {
  query: (text: string, params?: unknown[]) => Promise<{ rowCount: number | null; rows: Record<string, unknown>[] }>;
  getClient: () => Promise<TransactionalDbClient>;
}

export const defaultLandingDbAdapter: LandingDbAdapter = {
  query: dbQuery,
  getClient: async () => (await dbGetClient()) as TransactionalDbClient,
};

export interface LandingAdminState extends LandingPageConfigRecord {
  draftUpdatedByName: string | null;
  draftUpdatedByEmail: string | null;
  publishedByName: string | null;
  publishedByEmail: string | null;
}

export interface PublishedLandingPayload {
  pageKey: string;
  content: LandingPageContent;
  versionNumber: number;
  publishedAt: string;
}

export function createHttpError(message: string, statusCode: number, code?: string): Error {
  const err = new Error(message) as Error & { statusCode: number; code?: string };
  err.statusCode = statusCode;
  if (code) err.code = code;
  return err;
}

export function toIsoString(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === 'string' && value.trim()) return new Date(value).toISOString();
  return new Date().toISOString();
}

export function deepEqualJson(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== typeof b) return false;

  if (Array.isArray(a)) {
    if (!Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, idx) => deepEqualJson(item, b[idx]));
  }

  if (typeof a === 'object') {
    const objA = a as Record<string, unknown>;
    const objB = b as Record<string, unknown>;
    const keysA = Object.keys(objA).filter((k) => objA[k] !== undefined);
    const keysB = Object.keys(objB).filter((k) => objB[k] !== undefined);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((key) => Object.prototype.hasOwnProperty.call(objB, key) && deepEqualJson(objA[key], objB[key]));
  }

  return false;
}

export function assertNoConcurrencyConflict(
  currentDraftUpdatedAt: unknown,
  expectedUpdatedAt?: string
): void {
  if (!expectedUpdatedAt) return;
  const currentMs = new Date(toIsoString(currentDraftUpdatedAt)).getTime();
  const expectedMs = new Date(expectedUpdatedAt).getTime();

  if (Number.isNaN(expectedMs) || currentMs !== expectedMs) {
    throw createHttpError(
      'The landing page draft was modified by another administrator. Please reload the latest draft before saving.',
      409,
      'CONFLICT_STALE_DRAFT'
    );
  }
}

export function mapAdminStateRow(row: Record<string, unknown>): LandingAdminState {
  return {
    pageKey: String(row.page_key),
    draftContent: row.draft_content as LandingPageContent,
    publishedContent: row.published_content as LandingPageContent,
    baselineContent: row.baseline_content as LandingPageContent,
    publishedVersionNumber: Number(row.published_version_number),
    hasUnpublishedChanges: Boolean(row.has_unpublished_changes),
    draftUpdatedBy: row.draft_updated_by ? String(row.draft_updated_by) : null,
    draftUpdatedAt: toIsoString(row.draft_updated_at),
    publishedBy: row.published_by ? String(row.published_by) : null,
    publishedAt: toIsoString(row.published_at),
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
    draftUpdatedByName: row.draft_updated_by_name ? String(row.draft_updated_by_name) : null,
    draftUpdatedByEmail: row.draft_updated_by_email ? String(row.draft_updated_by_email) : null,
    publishedByName: row.published_by_name ? String(row.published_by_name) : null,
    publishedByEmail: row.published_by_email ? String(row.published_by_email) : null,
  };
}

export function mapVersionRow(row: Record<string, unknown>): LandingPageVersionRecord {
  return {
    id: String(row.id),
    pageKey: String(row.page_key),
    versionNumber: Number(row.version_number),
    actionType: String(row.action_type) as LandingVersionAction,
    content: row.content as LandingPageContent,
    changeSummary: row.change_summary ? String(row.change_summary) : null,
    createdBy: row.created_by ? String(row.created_by) : null,
    createdByName: row.created_by_name ? String(row.created_by_name) : null,
    createdByEmail: row.created_by_email ? String(row.created_by_email) : null,
    createdAt: toIsoString(row.created_at),
  };
}
