import assert from 'node:assert/strict';

const mockStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => (mockStorage.has(k) ? mockStorage.get(k) : null),
  setItem: (k, v) => mockStorage.set(k, String(v)),
  removeItem: (k) => mockStorage.delete(k),
  clear: () => mockStorage.clear(),
};

globalThis.window = {
  location: { hostname: 'localhost', protocol: 'http:' },
};

let fetchCalls = [];
let mockHandler = async () => ({
  ok: true,
  status: 200,
  headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
  json: async () => ({ success: true, data: {} }),
});

globalThis.fetch = async (url, options = {}) => {
  fetchCalls.push({ url, options });
  return mockHandler(url, options);
};

async function runTests() {
  let passed = 0;
  let failed = 0;

  async function check(name, fn) {
    try {
      await fn();
      console.log(`  PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  FAIL: ${name} -> ${err?.message || err}`);
      failed++;
    }
  }

  const { DEFAULT_LANDING_CONTENT } = await import('../src/config/landingDefaults.ts');
  const { api, clearApiCache, getClientApiCacheStats, setAuthToken } = await import('../src/services/api.ts');

  const sampleAdminState = {
    pageKey: 'home',
    draftContent: DEFAULT_LANDING_CONTENT,
    publishedContent: DEFAULT_LANDING_CONTENT,
    baselineContent: DEFAULT_LANDING_CONTENT,
    publishedVersionNumber: 1,
    hasUnpublishedChanges: false,
    draftUpdatedBy: null,
    draftUpdatedAt: '2026-12-10T10:00:00.000Z',
    publishedBy: null,
    publishedAt: '2026-12-10T10:00:00.000Z',
    createdAt: '2026-12-10T10:00:00.000Z',
    updatedAt: '2026-12-10T10:00:00.000Z',
    draftUpdatedByName: 'Admin One',
    draftUpdatedByEmail: 'admin@sheeba.test',
    publishedByName: 'Admin One',
    publishedByEmail: 'admin@sheeba.test',
  };

  console.log('====================================================');
  console.log('SHEEBA PHASE 4.2 ADMIN LANDING API TEST SUITE');
  console.log('====================================================\n');

  setAuthToken('admin-jwt-token');

  await check('All six admin landing endpoints use expected HTTP methods, URLs, and request bodies', async () => {
    fetchCalls = [];
    mockHandler = async (url) => {
      if (String(url).includes('/admin/landing/versions')) {
        return {
          ok: true,
          status: 200,
          headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
          json: async () => ({
            success: true,
            data: {
              versions: [
                {
                  id: 'ver-1',
                  pageKey: 'home',
                  versionNumber: 1,
                  actionType: 'baseline',
                  content: DEFAULT_LANDING_CONTENT,
                  changeSummary: 'Initial baseline',
                  createdBy: null,
                  createdByName: null,
                  createdByEmail: null,
                  createdAt: '2026-12-10T10:00:00.000Z',
                },
              ],
              pagination: { page: 2, limit: 15, total: 1, totalPages: 1 },
            },
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
        json: async () => ({ success: true, data: sampleAdminState }),
      };
    };

    const state = await api.admin.getLandingState();
    assert.equal(state.publishedVersionNumber, 1);
    assert.equal(fetchCalls[0].options.method || 'GET', 'GET');
    assert.ok(fetchCalls[0].url.endsWith('/api/admin/landing'));

    const saved = await api.admin.saveLandingDraft({
      content: DEFAULT_LANDING_CONTENT,
      expectedUpdatedAt: '2026-12-10T10:00:00.000Z',
    });
    assert.equal(saved.pageKey, 'home');
    assert.equal(fetchCalls[1].options.method, 'PUT');
    assert.ok(fetchCalls[1].url.endsWith('/api/admin/landing/draft'));
    assert.deepEqual(JSON.parse(fetchCalls[1].options.body), {
      content: DEFAULT_LANDING_CONTENT,
      expectedUpdatedAt: '2026-12-10T10:00:00.000Z',
    });

    await api.admin.publishLanding({
      changeSummary: 'Publish v2',
      expectedUpdatedAt: '2026-12-10T10:00:00.000Z',
    });
    assert.equal(fetchCalls[2].options.method, 'POST');
    assert.ok(fetchCalls[2].url.endsWith('/api/admin/landing/publish'));
    assert.deepEqual(JSON.parse(fetchCalls[2].options.body), {
      changeSummary: 'Publish v2',
      expectedUpdatedAt: '2026-12-10T10:00:00.000Z',
    });

    await api.admin.restoreOriginalLanding({ changeSummary: 'Reset draft' });
    assert.equal(fetchCalls[3].options.method, 'POST');
    assert.ok(fetchCalls[3].url.endsWith('/api/admin/landing/restore-original'));
    assert.deepEqual(JSON.parse(fetchCalls[3].options.body), { changeSummary: 'Reset draft' });

    const versionsRes = await api.admin.getLandingVersions({ page: 2, limit: 15 });
    assert.equal(versionsRes.versions.length, 1);
    assert.equal(versionsRes.pagination.page, 2);
    assert.equal(fetchCalls[4].options.method || 'GET', 'GET');
    assert.ok(fetchCalls[4].url.endsWith('/api/admin/landing/versions?page=2&limit=15'));

    await api.admin.restoreLandingVersion('11111111-1111-4111-8111-111111111111', {
      expectedUpdatedAt: '2026-12-10T10:00:00.000Z',
    });
    assert.equal(fetchCalls[5].options.method, 'POST');
    assert.ok(
      fetchCalls[5].url.endsWith('/api/admin/landing/versions/11111111-1111-4111-8111-111111111111/restore')
    );
    assert.deepEqual(JSON.parse(fetchCalls[5].options.body), {
      expectedUpdatedAt: '2026-12-10T10:00:00.000Z',
    });
  });

  await check('Backend error codes (400, 403, 404, 409) and 401/network failures remain inspectable', async () => {
    const errorCases = [
      { status: 400, body: { success: false, message: 'Validation failed', error: 'VALIDATION_ERROR', errors: [{ field: 'content', message: 'Invalid' }] }, expectedCode: 'VALIDATION_ERROR' },
      { status: 400, body: { success: false, message: 'No changes', code: 'NO_UNPUBLISHED_CHANGES' }, expectedCode: 'NO_UNPUBLISHED_CHANGES' },
      { status: 403, body: { success: false, message: 'Forbidden' }, expectedCode: undefined },
      { status: 404, body: { success: false, message: 'Version not found', code: 'LANDING_VERSION_NOT_FOUND' }, expectedCode: 'LANDING_VERSION_NOT_FOUND' },
      { status: 409, body: { success: false, message: 'Stale draft', code: 'CONFLICT_STALE_DRAFT' }, expectedCode: 'CONFLICT_STALE_DRAFT' },
    ];

    for (const c of errorCases) {
      mockHandler = async () => ({
        ok: false,
        status: c.status,
        statusText: 'Error',
        headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
        json: async () => c.body,
      });

      await assert.rejects(
        () => api.admin.saveLandingDraft({ content: DEFAULT_LANDING_CONTENT }),
        (err) => {
          assert.equal(err.status, c.status);
          assert.equal(err.code, c.expectedCode);
          assert.equal(err.message, c.body.message);
          assert.deepEqual(err.data, c.body);
          return true;
        }
      );
    }

    // 401 unauthorized on GET state
    mockHandler = async () => ({
      ok: false,
      status: 401,
      statusText: 'Unauthorized',
      headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
      json: async () => ({ success: false, message: 'Authentication token is required.' }),
    });
    await assert.rejects(
      () => api.admin.getLandingState(),
      (err) => err.status === 401 && err.message === 'Authentication token is required.'
    );

    // Network failure
    setAuthToken('admin-jwt-token');
    mockHandler = async () => {
      throw new Error('ECONNREFUSED');
    };
    await assert.rejects(
      () => api.admin.publishLanding(),
      (err) => err.message === 'Please check your internet connection and try again.'
    );
  });

  await check('Draft-only mutations preserve public /landing cache while publish invalidates it', async () => {
    clearApiCache();
    setAuthToken('admin-jwt-token');

    mockHandler = async (url) => {
      if (String(url).endsWith('/api/landing')) {
        return {
          ok: true,
          status: 200,
          headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
          json: async () => ({
            success: true,
            data: { pageKey: 'home', content: DEFAULT_LANDING_CONTENT, versionNumber: 1, publishedAt: '2026-12-10T10:00:00.000Z' },
          }),
        };
      }
      return {
        ok: true,
        status: 200,
        headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
        json: async () => ({ success: true, data: sampleAdminState }),
      };
    };

    // Seed public /landing cache and an unrelated /admin/dashboard cache entry
    await api.landing.getPublished();
    await api.admin.getDashboard();
    let keys = getClientApiCacheStats().keys;
    assert.ok(keys.some((k) => k.includes('GET:/landing:')));
    assert.ok(keys.some((k) => k.includes('GET:/admin/dashboard:')));

    // Draft save, restore original, and restore historical version must NOT invalidate public /landing cache
    await api.admin.saveLandingDraft({ content: DEFAULT_LANDING_CONTENT });
    await api.admin.restoreOriginalLanding();
    await api.admin.restoreLandingVersion('11111111-1111-4111-8111-111111111111');

    keys = getClientApiCacheStats().keys;
    assert.ok(keys.some((k) => k.includes('GET:/landing:')), 'Public /landing cache must remain intact after draft operations');
    assert.ok(keys.some((k) => k.includes('GET:/admin/dashboard:')), 'Unrelated admin dashboard cache must remain intact');

    // Publishing MUST invalidate public /landing cache
    await api.admin.publishLanding({ changeSummary: 'Live update' });
    keys = getClientApiCacheStats().keys;
    assert.ok(!keys.some((k) => k.includes('GET:/landing:')), 'Public /landing cache must be cleared after publish');
    assert.ok(keys.some((k) => k.includes('GET:/admin/dashboard:')), 'Unrelated admin cache remains preserved');
  });

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Fatal error running Admin Landing API tests:', err);
  process.exit(1);
});
