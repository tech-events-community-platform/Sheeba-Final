process.env.NODE_ENV = 'test';

import assert from 'assert';
import crypto from 'crypto';
import http from 'http';
import app from '../app';
import { LogActionParams } from '../services/audit.service';
import { CacheService } from '../services/cache.service';
import { DEFAULT_LANDING_CONTENT } from '../services/landing/landingBaseline';
import { LandingDbAdapter } from '../services/landing/landingHelpers';
import { TransactionalDbClient } from '../services/landing/landingInit.service';
import { LandingPageService } from '../services/landing.service';
import { LandingPageContent } from '../types/landing.types';
import { signAuthToken } from '../utils/jwt.util';

interface MockConfigRow {
  page_key: string;
  draft_content: LandingPageContent;
  published_content: LandingPageContent;
  baseline_content: LandingPageContent;
  published_version_number: number;
  has_unpublished_changes: boolean;
  draft_updated_by: string | null;
  draft_updated_at: Date;
  published_by: string | null;
  published_at: Date;
  created_at: Date;
  updated_at: Date;
}

interface MockVersionRow {
  id: string;
  page_key: string;
  version_number: number;
  action_type: string;
  content: LandingPageContent;
  change_summary: string | null;
  created_by: string | null;
  created_by_name: string | null;
  created_by_email: string | null;
  created_at: Date;
}

interface MockUserRow {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

interface MockAuditRow {
  action: string;
  category: string;
  entity_type: string;
  entity_id: string;
  entity_title: string | null;
  performed_by: string | null;
  details: string | null;
}

function createInMemoryLandingDb(): LandingDbAdapter & {
  configs: Map<string, MockConfigRow>;
  versions: MockVersionRow[];
  auditLogs: MockAuditRow[];
  setFailNextAuditInsert: (fail: boolean) => void;
} {
  const configs = new Map<string, MockConfigRow>();
  const versions: MockVersionRow[] = [];
  const auditLogs: MockAuditRow[] = [];
  const users = new Map<string, MockUserRow>([
    ['00000000-0000-4000-8000-000000000001', { id: '00000000-0000-4000-8000-000000000001', full_name: 'Admin One', email: 'admin1@sheeba.test', role: 'admin' }],
    ['00000000-0000-4000-8000-000000000002', { id: '00000000-0000-4000-8000-000000000002', full_name: 'Admin Two', email: 'admin2@sheeba.test', role: 'admin' }],
  ]);

  let failNextAuditInsert = false;
  let lockHeld = false;
  const waitQueue: Array<() => void> = [];
  let timestampTick = 0;
  const nextNow = () => new Date(Date.now() + ++timestampTick * 10);

  const runSql = async (
    text: string,
    params: unknown[] = [],
    txState?: {
      heldLock: boolean;
      snapshotConfigs?: Map<string, MockConfigRow>;
      snapshotVersions?: MockVersionRow[];
      snapshotAuditLogs?: MockAuditRow[];
    }
  ): Promise<{ rowCount: number | null; rows: Record<string, unknown>[] }> => {
    const sql = text.trim().replace(/\s+/g, ' ');

    if (sql === 'BEGIN') {
      if (txState) {
        txState.snapshotConfigs = structuredClone(configs);
        txState.snapshotVersions = structuredClone(versions);
        txState.snapshotAuditLogs = structuredClone(auditLogs);
      }
      return { rowCount: 0, rows: [] };
    }

    if (sql === 'COMMIT') {
      if (txState?.heldLock) {
        txState.heldLock = false;
        lockHeld = false;
        const next = waitQueue.shift();
        if (next) next();
      }
      return { rowCount: 0, rows: [] };
    }

    if (sql === 'ROLLBACK') {
      if (txState?.snapshotConfigs) {
        configs.clear();
        for (const [k, v] of txState.snapshotConfigs.entries()) configs.set(k, v);
      }
      if (txState?.snapshotVersions) {
        versions.length = 0;
        versions.push(...txState.snapshotVersions);
      }
      if (txState?.snapshotAuditLogs) {
        auditLogs.length = 0;
        auditLogs.push(...txState.snapshotAuditLogs);
      }
      if (txState?.heldLock) {
        txState.heldLock = false;
        lockHeld = false;
        const next = waitQueue.shift();
        if (next) next();
      }
      return { rowCount: 0, rows: [] };
    }

    if (sql.includes('pg_advisory_xact_lock(hashtext($1::text)::bigint)')) {
      if (lockHeld) {
        await new Promise<void>((resolve) => waitQueue.push(resolve));
      }
      lockHeld = true;
      if (txState) txState.heldLock = true;
      return { rowCount: 1, rows: [{}] };
    }

    if (sql.startsWith('INSERT INTO landing_page_configs')) {
      const pageKey = String(params[0]);
      if (configs.has(pageKey)) return { rowCount: 0, rows: [] };
      const payload = JSON.parse(String(params[1])) as LandingPageContent;
      const now = nextNow();
      configs.set(pageKey, {
        page_key: pageKey,
        draft_content: structuredClone(payload),
        published_content: structuredClone(payload),
        baseline_content: structuredClone(payload),
        published_version_number: 1,
        has_unpublished_changes: false,
        draft_updated_by: null,
        draft_updated_at: now,
        published_by: null,
        published_at: now,
        created_at: now,
        updated_at: now,
      });
      return { rowCount: 1, rows: [{ page_key: pageKey }] };
    }

    if (sql.startsWith('INSERT INTO landing_page_versions') && sql.includes('FROM landing_page_configs')) {
      const pageKey = String(params[0]);
      const summary = String(params[1]);
      const cfg = configs.get(pageKey);
      if (!cfg) return { rowCount: 0, rows: [] };
      if (versions.some((v) => v.page_key === pageKey && v.version_number === 1)) {
        return { rowCount: 0, rows: [] };
      }
      const id = crypto.randomUUID();
      versions.push({
        id,
        page_key: pageKey,
        version_number: 1,
        action_type: 'baseline',
        content: structuredClone(cfg.baseline_content),
        change_summary: summary,
        created_by: null,
        created_by_name: null,
        created_by_email: null,
        created_at: nextNow(),
      });
      return { rowCount: 1, rows: [{ id }] };
    }

    if (sql.startsWith('INSERT INTO landing_page_versions')) {
      const pageKey = String(params[0]);
      const versionNumber = Number(params[1]);
      const content = JSON.parse(String(params[2])) as LandingPageContent;
      const summary = params[3] ? String(params[3]) : null;
      const createdBy = params[4] ? String(params[4]) : null;
      const createdByName = params[5] ? String(params[5]) : null;
      const createdByEmail = params[6] ? String(params[6]) : null;
      const id = crypto.randomUUID();
      versions.push({
        id,
        page_key: pageKey,
        version_number: versionNumber,
        action_type: 'publish',
        content: structuredClone(content),
        change_summary: summary,
        created_by: createdBy,
        created_by_name: createdByName,
        created_by_email: createdByEmail,
        created_at: nextNow(),
      });
      return { rowCount: 1, rows: [{ id }] };
    }

    if (sql.startsWith('SELECT 1 FROM landing_page_configs')) {
      const pageKey = String(params[0]);
      return configs.has(pageKey) ? { rowCount: 1, rows: [{ '?column?': 1 }] } : { rowCount: 0, rows: [] };
    }

    if (sql.startsWith('SELECT page_key, published_content, published_version_number, published_at FROM landing_page_configs')) {
      const pageKey = String(params[0]);
      const cfg = configs.get(pageKey);
      if (!cfg) return { rowCount: 0, rows: [] };
      return {
        rowCount: 1,
        rows: [
          {
            page_key: cfg.page_key,
            published_content: structuredClone(cfg.published_content),
            published_version_number: cfg.published_version_number,
            published_at: cfg.published_at,
          },
        ],
      };
    }

    if (sql.startsWith('SELECT * FROM landing_page_configs WHERE page_key = $1 FOR UPDATE')) {
      const pageKey = String(params[0]);
      const cfg = configs.get(pageKey);
      if (!cfg) return { rowCount: 0, rows: [] };
      return { rowCount: 1, rows: [{ ...structuredClone(cfg), draft_updated_at: cfg.draft_updated_at }] };
    }

    if (sql.includes('FROM landing_page_configs c')) {
      const pageKey = String(params[0]);
      const cfg = configs.get(pageKey);
      if (!cfg) return { rowCount: 0, rows: [] };
      const du = cfg.draft_updated_by ? users.get(cfg.draft_updated_by) : undefined;
      const pu = cfg.published_by ? users.get(cfg.published_by) : undefined;
      return {
        rowCount: 1,
        rows: [
          {
            ...structuredClone(cfg),
            draft_updated_at: cfg.draft_updated_at,
            published_at: cfg.published_at,
            created_at: cfg.created_at,
            updated_at: cfg.updated_at,
            draft_updated_by_name: du?.full_name ?? null,
            draft_updated_by_email: du?.email ?? null,
            published_by_name: pu?.full_name ?? null,
            published_by_email: pu?.email ?? null,
          },
        ],
      };
    }

    if (sql.startsWith('UPDATE landing_page_configs SET draft_content = $2::jsonb')) {
      const pageKey = String(params[0]);
      const cfg = configs.get(pageKey);
      if (!cfg) return { rowCount: 0, rows: [] };
      const now = nextNow();
      cfg.draft_content = JSON.parse(String(params[1])) as LandingPageContent;
      cfg.has_unpublished_changes = Boolean(params[2]);
      cfg.draft_updated_by = String(params[3]);
      cfg.draft_updated_at = now;
      cfg.updated_at = now;
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('UPDATE landing_page_configs SET draft_content = baseline_content')) {
      const pageKey = String(params[0]);
      const cfg = configs.get(pageKey);
      if (!cfg) return { rowCount: 0, rows: [] };
      const now = nextNow();
      cfg.draft_content = structuredClone(cfg.baseline_content);
      cfg.has_unpublished_changes = Boolean(params[1]);
      cfg.draft_updated_by = String(params[2]);
      cfg.draft_updated_at = now;
      cfg.updated_at = now;
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('UPDATE landing_page_configs SET published_content = draft_content')) {
      const pageKey = String(params[0]);
      const cfg = configs.get(pageKey);
      if (!cfg) return { rowCount: 0, rows: [] };
      const now = nextNow();
      cfg.published_content = structuredClone(cfg.draft_content);
      cfg.published_version_number = Number(params[1]);
      cfg.has_unpublished_changes = false;
      cfg.published_by = String(params[2]);
      cfg.published_at = now;
      cfg.updated_at = now;
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('SELECT COALESCE(MAX(version_number), 0)::INTEGER + 1 AS next_version')) {
      const pageKey = String(params[0]);
      const maxVer = versions.filter((v) => v.page_key === pageKey).reduce((m, v) => Math.max(m, v.version_number), 0);
      return { rowCount: 1, rows: [{ next_version: maxVer + 1 }] };
    }

    if (sql.startsWith('SELECT full_name, email, role FROM users') || sql.startsWith('SELECT full_name, email FROM users')) {
      const user = users.get(String(params[0]));
      return user ? { rowCount: 1, rows: [user as unknown as Record<string, unknown>] } : { rowCount: 0, rows: [] };
    }

    if (sql.startsWith('INSERT INTO system_audit_logs')) {
      if (failNextAuditInsert) {
        failNextAuditInsert = false;
        throw new Error('Simulated system_audit_logs insert failure');
      }
      auditLogs.push({
        action: String(params[0]),
        category: String(params[1]),
        entity_type: String(params[2]),
        entity_id: String(params[3]),
        entity_title: params[4] ? String(params[4]) : null,
        performed_by: params[5] ? String(params[5]) : null,
        details: params[9] ? String(params[9]) : null,
      });
      return { rowCount: 1, rows: [] };
    }

    if (sql.startsWith('SELECT COUNT(*)::INTEGER AS total FROM landing_page_versions')) {
      const pageKey = String(params[0]);
      const total = versions.filter((v) => v.page_key === pageKey).length;
      return { rowCount: 1, rows: [{ total }] };
    }

    if (sql.startsWith('SELECT id, page_key, version_number, action_type, content')) {
      const pageKey = String(params[0]);
      const limit = Number(params[1]);
      const offset = Number(params[2]);
      const rows = versions
        .filter((v) => v.page_key === pageKey)
        .sort((a, b) => b.version_number - a.version_number)
        .slice(offset, offset + limit)
        .map((v) => ({ ...structuredClone(v), created_at: v.created_at }));
      return { rowCount: rows.length, rows };
    }

    if (sql.startsWith('SELECT id, version_number, content FROM landing_page_versions')) {
      const id = String(params[0]);
      const pageKey = String(params[1]);
      const found = versions.find((v) => v.id === id && v.page_key === pageKey);
      return found ? { rowCount: 1, rows: [structuredClone(found) as unknown as Record<string, unknown>] } : { rowCount: 0, rows: [] };
    }

    throw new Error(`Unhandled SQL in test adapter: ${sql}`);
  };

  return {
    configs,
    versions,
    auditLogs,
    setFailNextAuditInsert: (fail: boolean) => {
      failNextAuditInsert = fail;
    },
    query: (text, params) => runSql(text, params),
    getClient: async (): Promise<TransactionalDbClient> => {
      const txState = { heldLock: false };
      return {
        query: (text, params) => runSql(text, params, txState),
        release: () => {
          if (txState.heldLock) {
            txState.heldLock = false;
            lockHeld = false;
            const next = waitQueue.shift();
            if (next) next();
          }
        },
      };
    },
  };
}

function requestJson(
  port: number,
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {}
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: any }> {
  return new Promise((resolve, reject) => {
    const payload = options.body !== undefined ? JSON.stringify(options.body) : undefined;
    const headers: Record<string, string> = {};
    if (payload !== undefined) {
      headers['Content-Type'] = 'application/json';
      headers['Content-Length'] = Buffer.byteLength(payload).toString();
    }
    if (options.token) {
      headers['Authorization'] = `Bearer ${options.token}`;
    }

    const req = http.request({ hostname: '127.0.0.1', port, path, method: options.method || 'GET', headers }, (res) => {
      let raw = '';
      res.on('data', (chunk) => (raw += chunk));
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode || 0, headers: res.headers, body: raw ? JSON.parse(raw) : null });
        } catch {
          resolve({ status: res.statusCode || 0, headers: res.headers, body: raw });
        }
      });
    });
    req.on('error', reject);
    if (payload !== undefined) req.write(payload);
    req.end();
  });
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  async function check(name: string, fn: () => Promise<void> | void) {
    try {
      await fn();
      console.log(`  PASS: ${name}`);
      passed++;
    } catch (err: any) {
      console.error(`  FAIL: ${name} -> ${err?.message || err}`);
      failed++;
    }
  }

  console.log('====================================================');
  console.log('SHEEBA LANDING PAGE PHASE 2 API & SECURITY SUITE');
  console.log('====================================================\n');

  const mockDb = createInMemoryLandingDb();
  const auditEvents: LogActionParams[] = [];
  LandingPageService.setTestOverrides({
    db: mockDb,
    auditLogger: async (params) => {
      auditEvents.push(params);
    },
  });
  await CacheService.flush();

  const admin1Token = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000001',
    email: 'admin1@sheeba.test',
    fullName: 'Admin One',
    role: 'admin',
  });
  const admin2Token = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000002',
    email: 'admin2@sheeba.test',
    fullName: 'Admin Two',
    role: 'admin',
  });
  const attendeeToken = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000010',
    email: 'att@sheeba.test',
    fullName: 'Attendee User',
    role: 'attendee',
  });
  const sponsorToken = signAuthToken({
    userId: '00000000-0000-4000-8000-000000000011',
    email: 'spon@sheeba.test',
    fullName: 'Sponsor User',
    role: 'sponsor',
  });

  const server = app.listen(0);
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 5098;

  try {
    await check('GET /api/landing is public, returns published v1 only, and caches response', async () => {
      const res1 = await requestJson(port, '/api/landing');
      assert.strictEqual(res1.status, 200);
      assert.strictEqual(res1.body.success, true);
      assert.strictEqual(res1.headers['x-cache'], 'MISS');
      assert.strictEqual(res1.body.data.versionNumber, 1);
      assert.deepStrictEqual(res1.body.data.content, DEFAULT_LANDING_CONTENT);
      assert.strictEqual(res1.body.data.draftContent, undefined);
      assert.strictEqual(res1.body.data.baselineContent, undefined);

      const res2 = await requestJson(port, '/api/landing');
      assert.strictEqual(res2.status, 200);
      assert.strictEqual(res2.headers['x-cache'], 'HIT');
    });

    await check('Admin endpoints reject unauthenticated and non-admin callers', async () => {
      assert.strictEqual((await requestJson(port, '/api/admin/landing')).status, 401);
      assert.strictEqual(
        (await requestJson(port, '/api/admin/landing/draft', { method: 'PUT', body: {} })).status,
        401
      );
      assert.strictEqual((await requestJson(port, '/api/admin/landing', { token: attendeeToken })).status, 403);
      assert.strictEqual((await requestJson(port, '/api/admin/landing', { token: sponsorToken })).status, 403);
      assert.strictEqual(
        (await requestJson(port, '/api/admin/landing/publish', { method: 'POST', token: attendeeToken })).status,
        403
      );
      assert.strictEqual(
        (await requestJson(port, '/api/admin/landing/restore-original', { method: 'POST', token: sponsorToken })).status,
        403
      );
      assert.strictEqual((await requestJson(port, '/api/admin/landing/versions', { token: attendeeToken })).status, 403);
    });

    let currentDraftUpdatedAt = '';

    await check('GET /api/admin/landing returns draft, published, baseline, and metadata', async () => {
      const res = await requestJson(port, '/api/admin/landing', { token: admin1Token });
      assert.strictEqual(res.status, 200);
      assert.strictEqual(res.body.data.publishedVersionNumber, 1);
      assert.strictEqual(res.body.data.hasUnpublishedChanges, false);
      assert.deepStrictEqual(res.body.data.draftContent, DEFAULT_LANDING_CONTENT);
      assert.deepStrictEqual(res.body.data.publishedContent, DEFAULT_LANDING_CONTENT);
      assert.deepStrictEqual(res.body.data.baselineContent, DEFAULT_LANDING_CONTENT);
      currentDraftUpdatedAt = res.body.data.draftUpdatedAt;
      assert(Boolean(currentDraftUpdatedAt));
    });

    await check('URL validation rejects unsafe protocols, backslashes, control chars, and duplicate IDs', async () => {
      const invalidUrls = [
        'javascript:alert(1)',
        '//evil.example.com',
        '/\\evil.example.com',
        'https://example.com/\\bad',
        '/register\x00',
        '/register\x1f',
        '/register\x7f',
      ];
      for (const badUrl of invalidUrls) {
        const payload = structuredClone(DEFAULT_LANDING_CONTENT);
        payload.hero.primaryCta.url = badUrl;
        const r = await requestJson(port, '/api/admin/landing/draft', {
          method: 'PUT',
          token: admin1Token,
          body: { content: payload },
        });
        assert.strictEqual(r.status, 400, `Expected 400 for URL: ${JSON.stringify(badUrl)}`);
      }

      const invalidImageUrls = [
        'data:text/html,<script>alert(1)</script>',
        '/\\evil.png',
        '/hero-bg.webp\x07',
      ];
      for (const badImgUrl of invalidImageUrls) {
        const payload = structuredClone(DEFAULT_LANDING_CONTENT);
        payload.hero.backgroundImageUrl = badImgUrl;
        const r = await requestJson(port, '/api/admin/landing/draft', {
          method: 'PUT',
          token: admin1Token,
          body: { content: payload },
        });
        assert.strictEqual(r.status, 400, `Expected 400 for image URL: ${JSON.stringify(badImgUrl)}`);
      }

      // Duplicate IDs in trustedBy.slides, selectedEvents.items, and faq.items
      const dupSlide = structuredClone(DEFAULT_LANDING_CONTENT);
      dupSlide.trustedBy.slides.push({ ...dupSlide.trustedBy.slides[0] });
      assert.strictEqual(
        (await requestJson(port, '/api/admin/landing/draft', { method: 'PUT', token: admin1Token, body: { content: dupSlide } })).status,
        400
      );

      const dupEvent = structuredClone(DEFAULT_LANDING_CONTENT);
      dupEvent.selectedEvents.items.push({ ...dupEvent.selectedEvents.items[0] });
      assert.strictEqual(
        (await requestJson(port, '/api/admin/landing/draft', { method: 'PUT', token: admin1Token, body: { content: dupEvent } })).status,
        400
      );

      const dupFaq = structuredClone(DEFAULT_LANDING_CONTENT);
      dupFaq.faq.items.push({ ...dupFaq.faq.items[0] });
      assert.strictEqual(
        (await requestJson(port, '/api/admin/landing/draft', { method: 'PUT', token: admin1Token, body: { content: dupFaq } })).status,
        400
      );
    });

    await check('PUT /api/admin/landing/draft updates draft only and never exposes draft to public GET', async () => {
      const draftV2 = structuredClone(DEFAULT_LANDING_CONTENT);
      draftV2.hero.headingLead = 'Updated Draft Hero Heading';
      draftV2.hero.primaryCta = { label: 'Join Now', url: '/register' };
      draftV2.faq.visible = false;

      const saveRes = await requestJson(port, '/api/admin/landing/draft', {
        method: 'PUT',
        token: admin1Token,
        body: { content: draftV2, expectedUpdatedAt: currentDraftUpdatedAt },
      });
      assert.strictEqual(saveRes.status, 200);
      assert.strictEqual(saveRes.body.data.hasUnpublishedChanges, true);
      assert.strictEqual(saveRes.body.data.draftContent.hero.headingLead, 'Updated Draft Hero Heading');
      assert.strictEqual(saveRes.body.data.publishedContent.hero.headingLead, DEFAULT_LANDING_CONTENT.hero.headingLead);
      assert.strictEqual(saveRes.body.data.publishedVersionNumber, 1);

      const staleTimestamp = currentDraftUpdatedAt;
      currentDraftUpdatedAt = saveRes.body.data.draftUpdatedAt;

      // Public endpoint (cached and bypassed, even with admin token) never leaks draft
      const pubCached = await requestJson(port, '/api/landing');
      assert.strictEqual(pubCached.body.data.content.hero.headingLead, DEFAULT_LANDING_CONTENT.hero.headingLead);

      const pubBypass = await requestJson(port, '/api/landing?refresh=true', { token: admin1Token });
      assert.strictEqual(pubBypass.status, 200);
      assert.strictEqual(pubBypass.body.data.content.hero.headingLead, DEFAULT_LANDING_CONTENT.hero.headingLead);
      assert.strictEqual(pubBypass.body.data.draftContent, undefined);

      // Optimistic concurrency rejects stale timestamp from Admin 2
      const conflictRes = await requestJson(port, '/api/admin/landing/draft', {
        method: 'PUT',
        token: admin2Token,
        body: { content: DEFAULT_LANDING_CONTENT, expectedUpdatedAt: staleTimestamp },
      });
      assert.strictEqual(conflictRes.status, 409);
      assert.strictEqual(conflictRes.body.code, 'CONFLICT_STALE_DRAFT');
    });

    await check('POST /api/admin/landing/publish copies draft to published, creates v2, audits, and invalidates cache', async () => {
      const pubRes = await requestJson(port, '/api/admin/landing/publish', {
        method: 'POST',
        token: admin1Token,
        body: { changeSummary: 'Hero CTA and heading update', expectedUpdatedAt: currentDraftUpdatedAt },
      });
      assert.strictEqual(pubRes.status, 200);
      assert.strictEqual(pubRes.body.data.publishedVersionNumber, 2);
      assert.strictEqual(pubRes.body.data.hasUnpublishedChanges, false);
      assert.strictEqual(pubRes.body.data.publishedContent.hero.headingLead, 'Updated Draft Hero Heading');
      assert.strictEqual(pubRes.body.data.baselineContent.hero.headingLead, DEFAULT_LANDING_CONTENT.hero.headingLead);

      // Cache must be invalidated so public GET sees v2 immediately
      const liveRes = await requestJson(port, '/api/landing');
      assert.strictEqual(liveRes.status, 200);
      assert.strictEqual(liveRes.headers['x-cache'], 'MISS');
      assert.strictEqual(liveRes.body.data.versionNumber, 2);
      assert.strictEqual(liveRes.body.data.content.hero.headingLead, 'Updated Draft Hero Heading');
      assert(auditEvents.some((e) => e.action === 'LANDING_PUBLISHED' && e.category === 'LANDING_PAGE'));
      assert(mockDb.auditLogs.some((e) => e.action === 'LANDING_PUBLISHED' && e.category === 'LANDING_PAGE'));

      // Warm public cache again, then verify unchanged publish returns 400 NO_UNPUBLISHED_CHANGES
      const cachedHit = await requestJson(port, '/api/landing');
      assert.strictEqual(cachedHit.headers['x-cache'], 'HIT');

      const versionCountBefore = mockDb.versions.length;
      const auditCountBefore = mockDb.auditLogs.length;
      const publishedAtBefore = pubRes.body.data.publishedAt;

      const repeatPub = await requestJson(port, '/api/admin/landing/publish', {
        method: 'POST',
        token: admin2Token,
        body: { changeSummary: 'Sequential duplicate publish' },
      });
      assert.strictEqual(repeatPub.status, 400);
      assert.strictEqual(repeatPub.body.code, 'NO_UNPUBLISHED_CHANGES');
      assert.strictEqual(mockDb.versions.length, versionCountBefore);
      assert.strictEqual(mockDb.auditLogs.length, auditCountBefore);
      assert.strictEqual(mockDb.configs.get('home')!.published_at.toISOString(), publishedAtBefore);

      // Public cache must NOT have been invalidated by rejected publish
      const stillCached = await requestJson(port, '/api/landing');
      assert.strictEqual(stillCached.headers['x-cache'], 'HIT');
    });

    await check('POST /api/admin/landing/restore-original restores baseline to draft without publishing', async () => {
      const restoreRes = await requestJson(port, '/api/admin/landing/restore-original', {
        method: 'POST',
        token: admin2Token,
        body: { expectedUpdatedAt: currentDraftUpdatedAt },
      });
      assert.strictEqual(restoreRes.status, 200);
      assert.deepStrictEqual(restoreRes.body.data.draftContent, DEFAULT_LANDING_CONTENT);
      assert.strictEqual(restoreRes.body.data.publishedContent.hero.headingLead, 'Updated Draft Hero Heading');
      assert.strictEqual(restoreRes.body.data.publishedVersionNumber, 2);
      assert.strictEqual(restoreRes.body.data.hasUnpublishedChanges, true);
      currentDraftUpdatedAt = restoreRes.body.data.draftUpdatedAt;

      // Public endpoint still serves v2
      const liveRes = await requestJson(port, '/api/landing');
      assert.strictEqual(liveRes.body.data.versionNumber, 2);
      assert.strictEqual(liveRes.body.data.content.hero.headingLead, 'Updated Draft Hero Heading');
    });

    await check('GET /api/admin/landing/versions & POST /versions/:versionId/restore preserve history and restore to draft only', async () => {
      // Publish v3 first so v2 is strictly historical
      const draftV3 = structuredClone(DEFAULT_LANDING_CONTENT);
      draftV3.hero.headingLead = 'Version Three Hero';
      const saveV3 = await requestJson(port, '/api/admin/landing/draft', {
        method: 'PUT',
        token: admin1Token,
        body: { content: draftV3, expectedUpdatedAt: currentDraftUpdatedAt },
      });
      currentDraftUpdatedAt = saveV3.body.data.draftUpdatedAt;

      const pubV3 = await requestJson(port, '/api/admin/landing/publish', {
        method: 'POST',
        token: admin1Token,
        body: { changeSummary: 'Publish v3' },
      });
      assert.strictEqual(pubV3.body.data.publishedVersionNumber, 3);

      const listRes = await requestJson(port, '/api/admin/landing/versions?page=1&limit=10', { token: admin1Token });
      assert.strictEqual(listRes.status, 200);
      assert.strictEqual(listRes.body.data.versions.length, 3);
      assert.deepStrictEqual(
        listRes.body.data.versions.map((v: any) => v.versionNumber),
        [3, 2, 1]
      );

      const v2Record = listRes.body.data.versions.find((v: any) => v.versionNumber === 2);
      assert(Boolean(v2Record));

      // Invalid UUID & nonexistent UUID checks
      assert.strictEqual(
        (await requestJson(port, '/api/admin/landing/versions/not-a-uuid/restore', { method: 'POST', token: admin1Token })).status,
        400
      );
      assert.strictEqual(
        (
          await requestJson(port, '/api/admin/landing/versions/00000000-0000-4000-8000-999999999999/restore', {
            method: 'POST',
            token: admin1Token,
          })
        ).status,
        404
      );

      // Restore v2 into draft
      const restoreV2 = await requestJson(port, `/api/admin/landing/versions/${v2Record.id}/restore`, {
        method: 'POST',
        token: admin2Token,
      });
      assert.strictEqual(restoreV2.status, 200);
      assert.strictEqual(restoreV2.body.data.draftContent.hero.headingLead, 'Updated Draft Hero Heading');
      assert.strictEqual(restoreV2.body.data.publishedContent.hero.headingLead, 'Version Three Hero');
      assert.strictEqual(restoreV2.body.data.publishedVersionNumber, 3);
      assert.strictEqual(restoreV2.body.data.hasUnpublishedChanges, true);

      // Version history remains untouched
      const afterList = await requestJson(port, '/api/admin/landing/versions', { token: admin1Token });
      assert.strictEqual(afterList.body.data.versions.length, 3);
    });

    await check('Audit failure rolls back publish atomically without touching published content or version history', async () => {
      // Warm public cache on v3
      const warmRes = await requestJson(port, '/api/landing');
      assert.strictEqual(warmRes.body.data.versionNumber, 3);

      const versionsBefore = mockDb.versions.length;
      const auditsBefore = mockDb.auditLogs.length;
      const publishedBefore = mockDb.configs.get('home')!.published_content.hero.headingLead;

      // Draft currently holds v2 restored content (hasUnpublishedChanges = true)
      mockDb.setFailNextAuditInsert(true);
      const failedPublish = await requestJson(port, '/api/admin/landing/publish', {
        method: 'POST',
        token: admin1Token,
        body: { changeSummary: 'Should roll back on audit error' },
      });
      assert.strictEqual(failedPublish.status, 500);

      // Entire transaction rolled back: version history, published content, and audit logs unchanged
      assert.strictEqual(mockDb.versions.length, versionsBefore);
      assert.strictEqual(mockDb.auditLogs.length, auditsBefore);
      assert.strictEqual(mockDb.configs.get('home')!.published_version_number, 3);
      assert.strictEqual(mockDb.configs.get('home')!.published_content.hero.headingLead, publishedBefore);
      assert.strictEqual(mockDb.configs.get('home')!.has_unpublished_changes, true);

      // Public endpoint still serves v3 cleanly from cache
      const liveAfterRollback = await requestJson(port, '/api/landing');
      assert.strictEqual(liveAfterRollback.headers['x-cache'], 'HIT');
      assert.strictEqual(liveAfterRollback.body.data.versionNumber, 3);
      assert.strictEqual(liveAfterRollback.body.data.content.hero.headingLead, publishedBefore);
    });

    await check('Concurrent publish requests allow only one version creation and reject duplicate with 400', async () => {
      const [rA, rB] = await Promise.all([
        requestJson(port, '/api/admin/landing/publish', {
          method: 'POST',
          token: admin1Token,
          body: { changeSummary: 'Concurrent publish A' },
        }),
        requestJson(port, '/api/admin/landing/publish', {
          method: 'POST',
          token: admin2Token,
          body: { changeSummary: 'Concurrent publish B' },
        }),
      ]);

      const statuses = [rA.status, rB.status].sort((a, b) => a - b);
      assert.deepStrictEqual(statuses, [200, 400]);
      const rejected = rA.status === 400 ? rA : rB;
      assert.strictEqual(rejected.body.code, 'NO_UNPUBLISHED_CHANGES');
      assert.strictEqual(mockDb.versions.length, 4);
      assert.strictEqual(mockDb.configs.get('home')!.published_version_number, 4);
    });
  } finally {
    server.close();
    LandingPageService.setTestOverrides();
    await CacheService.flush();
  }

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Fatal error running landing API tests:', err);
  process.exit(1);
});
