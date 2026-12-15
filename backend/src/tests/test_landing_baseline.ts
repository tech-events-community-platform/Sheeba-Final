import assert from 'assert';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import ts from 'typescript';
import { DEFAULT_LANDING_CONTENT, DEFAULT_LANDING_PAGE_KEY } from '../services/landing/landingBaseline';
import { ensureLandingBaselineInitialized, TransactionalDbClient } from '../services/landing/landingInit.service';
import { landingPageContentSchema } from '../schemas/landing.schema';
import { LandingPageContent } from '../types/landing.types';

interface MockConfigRow {
  page_key: string;
  draft_content: LandingPageContent;
  published_content: LandingPageContent;
  baseline_content: LandingPageContent;
  published_version_number: number;
  has_unpublished_changes: boolean;
}

interface MockVersionRow {
  id: string;
  page_key: string;
  version_number: number;
  action_type: string;
  content: LandingPageContent;
  change_summary: string;
}

function createMockTransactionalClient(state: {
  configs: Map<string, MockConfigRow>;
  versions: Map<string, MockVersionRow>;
  lockCount: number;
  lockHeld: boolean;
  waitQueue: Array<() => void>;
}): TransactionalDbClient {
  let heldHere = false;

  const acquireLock = async () => {
    if (state.lockHeld) {
      await new Promise<void>((resolve) => state.waitQueue.push(resolve));
    }
    state.lockHeld = true;
    heldHere = true;
    state.lockCount += 1;
  };

  const releaseLock = () => {
    if (!heldHere) return;
    heldHere = false;
    state.lockHeld = false;
    const next = state.waitQueue.shift();
    if (next) next();
  };

  const locksSeen: string[] = [];

  return {
    async query(text: string, params: unknown[] = []) {
      const sql = text.trim();

      if (sql === 'BEGIN') {
        return { rowCount: 0, rows: [] };
      }

      if (sql === 'COMMIT' || sql === 'ROLLBACK') {
        releaseLock();
        return { rowCount: 0, rows: [] };
      }

      if (sql.includes('pg_advisory_xact_lock(hashtext($1::text)::bigint)')) {
        locksSeen.push(sql);
        await acquireLock();
        return { rowCount: 1, rows: [{ pg_advisory_xact_lock: '' }] };
      }

      if (sql.startsWith('INSERT INTO landing_page_configs')) {
        const pageKey = String(params[0]);
        const payload = JSON.parse(String(params[1])) as LandingPageContent;
        if (state.configs.has(pageKey)) {
          return { rowCount: 0, rows: [] };
        }
        state.configs.set(pageKey, {
          page_key: pageKey,
          draft_content: structuredClone(payload),
          published_content: structuredClone(payload),
          baseline_content: structuredClone(payload),
          published_version_number: 1,
          has_unpublished_changes: false,
        });
        return { rowCount: 1, rows: [{ page_key: pageKey }] };
      }

      if (sql.startsWith('INSERT INTO landing_page_versions')) {
        const pageKey = String(params[0]);
        const summary = String(params[1]);
        const cfg = state.configs.get(pageKey);
        if (!cfg) {
          return { rowCount: 0, rows: [] };
        }
        const versionKey = `${pageKey}:1`;
        if (state.versions.has(versionKey)) {
          return { rowCount: 0, rows: [] };
        }
        const id = `ver-${state.versions.size + 1}`;
        state.versions.set(versionKey, {
          id,
          page_key: pageKey,
          version_number: 1,
          action_type: 'baseline',
          content: structuredClone(cfg.baseline_content),
          change_summary: summary,
        });
        return { rowCount: 1, rows: [{ id }] };
      }

      throw new Error(`Unexpected SQL in mock client: ${sql}`);
    },
    release() {
      releaseLock();
    },
  };
}

function assertPublicAssetExists(publicDir: string, assetPath: string) {
  if (!assetPath.startsWith('/')) return;
  const fullPath = path.join(publicDir, assetPath.slice(1));
  assert(fs.existsSync(fullPath), `Missing public asset: ${assetPath} (${fullPath})`);
}

function loadFrontendDefaults(filePath: string): LandingPageContent {
  const source = fs.readFileSync(filePath, 'utf-8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const exportsObj: Record<string, unknown> = {};
  const sandbox = { exports: exportsObj, module: { exports: exportsObj } };
  vm.runInNewContext(transpiled.outputText, sandbox);
  return (sandbox.module.exports as { DEFAULT_LANDING_CONTENT: LandingPageContent }).DEFAULT_LANDING_CONTENT;
}

async function runTests() {
  let passed = 0;
  let failed = 0;

  async function check(name: string, fn: () => void | Promise<void>) {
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
  console.log('SHEEBA LANDING PAGE PHASE 1 VERIFICATION SUITE');
  console.log('====================================================\n');

  const frontendDefaultsPath = path.resolve(__dirname, '../../../frontend/src/config/landingDefaults.ts');
  const frontendDefaults = loadFrontendDefaults(frontendDefaultsPath);

  await check('Backend baseline and frontend fallback are deeply identical and pass Zod schema', () => {
    assert.deepStrictEqual(
      JSON.parse(JSON.stringify(DEFAULT_LANDING_CONTENT)),
      JSON.parse(JSON.stringify(frontendDefaults))
    );
    landingPageContentSchema.parse(DEFAULT_LANDING_CONTENT);
  });

  await check('Schema SQL defines landing_page_configs and landing_page_versions safely', () => {
    const schemaPath = path.resolve(__dirname, '../db/schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf-8');
    assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS landing_page_configs'));
    assert(schemaSql.includes('CREATE TABLE IF NOT EXISTS landing_page_versions'));
    assert(schemaSql.includes('CONSTRAINT unique_landing_page_version UNIQUE (page_key, version_number)'));
    assert(schemaSql.includes('REFERENCES landing_page_configs(page_key) ON DELETE CASCADE'));

    const initPath = path.resolve(__dirname, '../services/landing/landingInit.service.ts');
    const initSrc = fs.readFileSync(initPath, 'utf-8');
    assert(initSrc.includes('pg_advisory_xact_lock(hashtext($1::text)::bigint)'));
  });

  await check('Frontend defaults, section wiring, anchor IDs, and public assets match canonical baseline', () => {
    const frontendSrcDir = path.resolve(__dirname, '../../../frontend/src');
    const sectionsDir = path.join(frontendSrcDir, 'components/sections');
    const eventsDir = path.join(frontendSrcDir, 'components/events');
    const layoutDir = path.join(frontendSrcDir, 'components/layout');
    const pagesDir = path.join(frontendSrcDir, 'pages/public');
    const landingCompDir = path.join(frontendSrcDir, 'components/landing');
    const publicDir = path.resolve(__dirname, '../../../frontend/public');

    const defaultsSrc = fs.readFileSync(frontendDefaultsPath, 'utf-8');
    const landingPageSrc = fs.readFileSync(path.join(pagesDir, 'LandingPage.tsx'), 'utf-8');
    const landingPageViewSrc = fs.readFileSync(path.join(landingCompDir, 'LandingPageView.tsx'), 'utf-8');
    const heroSrc = fs.readFileSync(path.join(sectionsDir, 'Hero.tsx'), 'utf-8');
    const trustedSrc = fs.readFileSync(path.join(sectionsDir, 'StrideMilestoneCard.tsx'), 'utf-8');
    const selectedSrc = fs.readFileSync(path.join(sectionsDir, 'SelectedEventsSection.tsx'), 'utf-8');
    const rolesSrc = fs.readFileSync(path.join(sectionsDir, 'RoleSpotlightSection.tsx'), 'utf-8');
    const howSrc = fs.readFileSync(path.join(sectionsDir, 'HowItWorksSection.tsx'), 'utf-8');
    const simSrc = fs.readFileSync(path.join(sectionsDir, 'LiveTicketSimulatorSection.tsx'), 'utf-8');
    const simDashSrc = fs.readFileSync(path.join(sectionsDir, 'SimulatorDashboardPreview.tsx'), 'utf-8');
    const exploreSrc = fs.readFileSync(path.join(eventsDir, 'EventDiscoverySection.tsx'), 'utf-8');
    const contactSrc = fs.readFileSync(path.join(sectionsDir, 'ContactUsSection.tsx'), 'utf-8');
    const faqSrc = fs.readFileSync(path.join(sectionsDir, 'FAQSection.tsx'), 'utf-8');
    const footerSrc = fs.readFileSync(path.join(layoutDir, 'Footer.tsx'), 'utf-8');

    // Verify every component defaults to DEFAULT_LANDING_CONTENT.<section>
    assert(heroSrc.includes('DEFAULT_LANDING_CONTENT.hero'));
    assert(trustedSrc.includes('DEFAULT_LANDING_CONTENT.trustedBy'));
    assert(selectedSrc.includes('DEFAULT_LANDING_CONTENT.selectedEvents'));
    assert(rolesSrc.includes('DEFAULT_LANDING_CONTENT.roleSpotlight'));
    assert(howSrc.includes('DEFAULT_LANDING_CONTENT.howItWorks'));
    assert(simSrc.includes('DEFAULT_LANDING_CONTENT.simulator'));
    assert(simDashSrc.includes(DEFAULT_LANDING_CONTENT.simulator.badgeImageUrl));
    assert(exploreSrc.includes('DEFAULT_LANDING_CONTENT.exploreEvents'));
    assert(contactSrc.includes('DEFAULT_LANDING_CONTENT.contact'));
    assert(faqSrc.includes('DEFAULT_LANDING_CONTENT.faq'));
    assert(footerSrc.includes('DEFAULT_LANDING_CONTENT.footer'));

    // Verify all navigation/section anchor IDs remain intact
    assert(selectedSrc.includes('id="selected-events"'));
    assert(rolesSrc.includes('id="features"'));
    assert(rolesSrc.includes("id: 'exhibitors'"));
    assert(howSrc.includes('id="how-it-works"'));
    assert(simSrc.includes('id="simulator"'));
    assert(landingPageSrc.includes('LandingPageView'));
    assert(landingPageViewSrc.includes('id="explore-events"'));
    assert(landingPageViewSrc.includes('id="contact"'));
    assert(faqSrc.includes('id="faq"'));

    // Verify canonical strings, URLs, FAQs, and public assets exist in landingDefaults.ts & public/
    const b = DEFAULT_LANDING_CONTENT;
    assert(defaultsSrc.includes(b.hero.headingHighlight));
    assert(defaultsSrc.includes(b.hero.primaryCta.url));
    assertPublicAssetExists(publicDir, b.hero.backgroundImageUrl);

    assert(defaultsSrc.includes(b.trustedBy.slides[0].title));
    assertPublicAssetExists(publicDir, b.trustedBy.slides[0].posterUrl);

    assert.strictEqual(b.selectedEvents.items.length, 3);
    for (const item of b.selectedEvents.items) {
      assert(defaultsSrc.includes(item.title));
      assertPublicAssetExists(publicDir, item.imageUrl);
      for (const img of item.images) assertPublicAssetExists(publicDir, img);
    }

    for (const roleKey of ['attendees', 'organizers', 'sponsors', 'exhibitors'] as const) {
      const role = b.roleSpotlight.roles[roleKey];
      assert(defaultsSrc.includes(role.title));
      assertPublicAssetExists(publicDir, role.imageUrl);
      for (const cta of role.ctas) {
        assert(defaultsSrc.includes(cta.label));
        assert(defaultsSrc.includes(cta.url));
      }
    }

    assert.strictEqual(b.howItWorks.steps.length, 3);
    for (const step of b.howItWorks.steps) {
      assert(defaultsSrc.includes(step.title));
      assert(defaultsSrc.includes(step.screenHeader));
    }

    assertPublicAssetExists(publicDir, b.simulator.badgeImageUrl);
    assert(defaultsSrc.includes(b.contact.teamEmail));
    assert.strictEqual(b.faq.items.length, 7);
    for (const item of b.faq.items) {
      assert(defaultsSrc.includes(item.question));
      assert(defaultsSrc.includes(item.answer));
    }
    assert(defaultsSrc.includes(b.footer.copyrightText));
    assert(defaultsSrc.includes(b.footer.socialLinks.linkedinUrl));
  });

  await check('Baseline initialization inserts config + v1 once and is idempotent on repeat calls', async () => {
    const state = {
      configs: new Map<string, MockConfigRow>(),
      versions: new Map<string, MockVersionRow>(),
      lockCount: 0,
      lockHeld: false,
      waitQueue: [] as Array<() => void>,
    };

    const first = await ensureLandingBaselineInitialized({
      clientFactory: async () => createMockTransactionalClient(state),
    });
    assert.strictEqual(first.configInserted, true);
    assert.strictEqual(first.baselineVersionInserted, true);
    assert.strictEqual(state.configs.size, 1);
    assert.strictEqual(state.versions.size, 1);

    const second = await ensureLandingBaselineInitialized({
      clientFactory: async () => createMockTransactionalClient(state),
    });
    assert.strictEqual(second.configInserted, false);
    assert.strictEqual(second.baselineVersionInserted, false);
    assert.strictEqual(state.configs.size, 1);
    assert.strictEqual(state.versions.size, 1);
  });

  await check('Initialization never overwrites existing draft, published, or baseline content', async () => {
    const customDraft = structuredClone(DEFAULT_LANDING_CONTENT);
    customDraft.hero.headingLead = 'Edited Draft Title';
    const customPublished = structuredClone(DEFAULT_LANDING_CONTENT);
    customPublished.hero.headingLead = 'Edited Published Title';

    const state = {
      configs: new Map<string, MockConfigRow>([
        [
          DEFAULT_LANDING_PAGE_KEY,
          {
            page_key: DEFAULT_LANDING_PAGE_KEY,
            draft_content: customDraft,
            published_content: customPublished,
            baseline_content: structuredClone(DEFAULT_LANDING_CONTENT),
            published_version_number: 2,
            has_unpublished_changes: true,
          },
        ],
      ]),
      versions: new Map<string, MockVersionRow>(),
      lockCount: 0,
      lockHeld: false,
      waitQueue: [] as Array<() => void>,
    };

    // Missing v1 should backfill v1 without touching draft/published/baseline
    const result = await ensureLandingBaselineInitialized({
      clientFactory: async () => createMockTransactionalClient(state),
    });
    assert.strictEqual(result.configInserted, false);
    assert.strictEqual(result.baselineVersionInserted, true);

    const cfg = state.configs.get(DEFAULT_LANDING_PAGE_KEY)!;
    assert.strictEqual(cfg.draft_content.hero.headingLead, 'Edited Draft Title');
    assert.strictEqual(cfg.published_content.hero.headingLead, 'Edited Published Title');
    assert.strictEqual(cfg.published_version_number, 2);
  });

  await check('Concurrent initialization calls serialize via advisory lock safely', async () => {
    const state = {
      configs: new Map<string, MockConfigRow>(),
      versions: new Map<string, MockVersionRow>(),
      lockCount: 0,
      lockHeld: false,
      waitQueue: [] as Array<() => void>,
    };

    const [resA, resB] = await Promise.all([
      ensureLandingBaselineInitialized({
        clientFactory: async () => createMockTransactionalClient(state),
      }),
      ensureLandingBaselineInitialized({
        clientFactory: async () => createMockTransactionalClient(state),
      }),
    ]);

    assert.strictEqual(state.lockCount, 2);
    assert.strictEqual(state.configs.size, 1);
    assert.strictEqual(state.versions.size, 1);
    assert.strictEqual(Number(resA.configInserted) + Number(resB.configInserted), 1);
    assert.strictEqual(Number(resA.baselineVersionInserted) + Number(resB.baselineVersionInserted), 1);
  });

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Fatal error running landing baseline tests:', err);
  process.exit(1);
});
