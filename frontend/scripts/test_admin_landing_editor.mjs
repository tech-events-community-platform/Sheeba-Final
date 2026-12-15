import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

globalThis.React = React;

const mockStorage = new Map();
globalThis.localStorage = {
  getItem: (k) => (mockStorage.has(k) ? mockStorage.get(k) : null),
  setItem: (k, v) => mockStorage.set(k, String(v)),
  removeItem: (k) => mockStorage.delete(k),
  clear: () => mockStorage.clear(),
};

globalThis.window = {
  location: { hostname: 'localhost', protocol: 'http:' },
  addEventListener: () => {},
  removeEventListener: () => {},
};

globalThis.IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

let fetchCalls = [];
globalThis.fetch = async (url, options = {}) => {
  fetchCalls.push({ url, options });
  return {
    ok: true,
    status: 200,
    headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => ({ success: true, data: [] }),
  };
};

function expandAndFind(node, predicate, acc = []) {
  if (!node || typeof node !== 'object') return acc;
  if (Array.isArray(node)) {
    for (const child of node) expandAndFind(child, predicate, acc);
    return acc;
  }
  if (typeof node.type === 'function') {
    if (node.type.name === 'LandingImageField') return acc;
    try {
      const rendered = node.type(node.props);
      expandAndFind(rendered, predicate, acc);
    } catch {
      // Skip child components that rely on React hooks during pure tree walk
    }
    return acc;
  }
  if (predicate(node)) acc.push(node);
  if (node.props?.children) expandAndFind(node.props.children, predicate, acc);
  return acc;
}

function getButtonByText(tree, label) {
  return expandAndFind(tree, (el) => el.type === 'button' && JSON.stringify(el.props.children).includes(label))[0];
}

function getInputByValue(tree, value) {
  return expandAndFind(tree, (el) => (el.type === 'input' || el.type === 'textarea') && el.props.value === value)[0];
}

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

  const { AuthProvider } = await import('../src/context/AuthContext.tsx');
  const { DEFAULT_LANDING_CONTENT } = await import('../src/config/landingDefaults.ts');
  const { LandingPageView } = await import('../src/components/landing/LandingPageView.tsx');
  const { LandingDraftPreviewModal } = await import(
    '../src/components/admin/landing/LandingDraftPreviewModal.tsx'
  );
  const {
    createUniqueId,
    isSafeDestinationUrl,
    isSafeLandingImageUrl,
    moveArrayItem,
    processLandingImageFileUpload,
    validateLandingContentDraft,
    validateSelectedEventItem,
  } = await import('../src/components/admin/landing/landingEditorUtils.ts');
  const { SelectedEventCardModal } = await import(
    '../src/components/admin/landing/SelectedEventCardModal.tsx'
  );
  const { LandingImageField } = await import(
    '../src/components/admin/landing/LandingImageField.tsx'
  );
  const {
    executePublishWorkflow,
    executeRestoreOriginalWorkflow,
    executeRestoreVersionWorkflow,
    executeSaveDraftWorkflow,
  } = await import('../src/components/admin/landing/adminLandingActions.ts');
  const { HeroSectionEditor } = await import('../src/components/admin/landing/HeroSectionEditor.tsx');
  const { TrustedBySectionEditor } = await import(
    '../src/components/admin/landing/TrustedBySectionEditor.tsx'
  );
  const { SelectedEventsSectionEditor } = await import(
    '../src/components/admin/landing/SelectedEventsSectionEditor.tsx'
  );
  const { RoleSpotlightSectionEditor } = await import(
    '../src/components/admin/landing/RoleSpotlightSectionEditor.tsx'
  );
  const { HowItWorksSectionEditor } = await import(
    '../src/components/admin/landing/HowItWorksSectionEditor.tsx'
  );
  const { SimulatorSectionEditor } = await import(
    '../src/components/admin/landing/SimulatorSectionEditor.tsx'
  );
  const { ExploreEventsSectionEditor } = await import(
    '../src/components/admin/landing/ExploreEventsSectionEditor.tsx'
  );
  const { ContactSectionEditor } = await import(
    '../src/components/admin/landing/ContactSectionEditor.tsx'
  );
  const { FaqSectionEditor } = await import('../src/components/admin/landing/FaqSectionEditor.tsx');
  const { FooterSectionEditor } = await import(
    '../src/components/admin/landing/FooterSectionEditor.tsx'
  );

  const wrapRouter = (node) =>
    renderToStaticMarkup(
      React.createElement(AuthProvider, null, React.createElement(MemoryRouter, null, node))
    );

  console.log('====================================================');
  console.log('SHEEBA PHASE 4.3 ADMIN LANDING EDITOR & PREVIEW SUITE');
  console.log('====================================================\n');

  await check('LandingPageView renders sections in order, preserves anchors, and hides disabled sections', () => {
    const html = wrapRouter(
      React.createElement(LandingPageView, { content: DEFAULT_LANDING_CONTENT, showFooter: true })
    );

    const expectedOrder = [
      'event &amp; community ecosystem.',
      DEFAULT_LANDING_CONTENT.trustedBy.heading,
      'id="selected-events"',
      'id="features"',
      'id="how-it-works"',
      'id="simulator"',
      'id="explore-events"',
      'id="contact"',
      'id="faq"',
      DEFAULT_LANDING_CONTENT.footer.copyrightText,
    ];

    let prevIdx = -1;
    for (const marker of expectedOrder) {
      const idx = html.indexOf(marker);
      assert.ok(idx > prevIdx, `Expected marker "${marker}" after index ${prevIdx}, got ${idx}`);
      prevIdx = idx;
    }

    const hiddenFaqAndHero = structuredClone(DEFAULT_LANDING_CONTENT);
    hiddenFaqAndHero.hero.visible = false;
    hiddenFaqAndHero.faq.visible = false;
    hiddenFaqAndHero.footer.visible = false;
    const hiddenHtml = wrapRouter(
      React.createElement(LandingPageView, { content: hiddenFaqAndHero, showFooter: true })
    );
    assert.ok(!hiddenHtml.includes(DEFAULT_LANDING_CONTENT.hero.headingHighlight));
    assert.ok(!hiddenHtml.includes('id="faq"'));
    assert.ok(!hiddenHtml.includes(DEFAULT_LANDING_CONTENT.footer.copyrightText));
  });

  await check('LandingDraftPreviewModal renders local draft directly without fetching public/admin APIs', () => {
    fetchCalls = [];
    const customDraft = structuredClone(DEFAULT_LANDING_CONTENT);
    customDraft.hero.headingLead = 'UNPUBLISHED DRAFT HEADLINE';
    customDraft.footer.copyrightText = '© 2029 Draft Preview Footer';

    const html = wrapRouter(
      React.createElement(LandingDraftPreviewModal, {
        isOpen: true,
        content: customDraft,
        hasUnsavedEdits: true,
        onClose: () => {},
      })
    );

    assert.ok(html.includes('UNPUBLISHED DRAFT HEADLINE'));
    assert.ok(html.includes('© 2029 Draft Preview Footer'));
    assert.ok(html.includes('Includes unsaved local edits'));
    assert.ok(html.includes('Close Preview'));
    assert.ok(html.includes('Desktop'));
    assert.ok(html.includes('Mobile'));
    // Preview never calls /landing or save/publish endpoints during render
    const landingCalls = fetchCalls.filter(
      (c) => String(c.url).includes('/landing') || String(c.url).includes('/admin/landing')
    );
    assert.equal(landingCalls.length, 0);
  });

  await check('Section editors update target content fields accurately and support repeatable add/remove/reorder', () => {
    // 1. Hero
    let heroNext = null;
    const heroTree = HeroSectionEditor({
      value: DEFAULT_LANDING_CONTENT.hero,
      onChange: (next) => { heroNext = next; },
    });
    const heroLeadInput = getInputByValue(heroTree, DEFAULT_LANDING_CONTENT.hero.headingLead);
    assert.ok(heroLeadInput, 'Hero headingLead input missing');
    heroLeadInput.props.onChange({ target: { value: 'Updated Hero Lead' } });
    assert.equal(heroNext.headingLead, 'Updated Hero Lead');

    // 2. TrustedBy (field update + add + reorder + remove)
    let tbState = structuredClone(DEFAULT_LANDING_CONTENT.trustedBy);
    const tbTree = TrustedBySectionEditor({
      value: tbState,
      onChange: (next) => { tbState = next; },
    });
    getButtonByText(tbTree, 'Add Slide').props.onClick();
    assert.equal(tbState.slides.length, 2);
    assert.notEqual(tbState.slides[0].id, tbState.slides[1].id);
    const secondTitle = tbState.slides[1].title;
    const tbTree2 = TrustedBySectionEditor({
      value: tbState,
      onChange: (next) => { tbState = next; },
    });
    const moveUpSlide2 = expandAndFind(
      tbTree2,
      (el) => el.type === 'button' && el.props['aria-label'] === 'Move slide 2 up'
    )[0];
    moveUpSlide2.props.onClick();
    assert.equal(tbState.slides[0].title, secondTitle);
    const tbTree3 = TrustedBySectionEditor({
      value: tbState,
      onChange: (next) => { tbState = next; },
    });
    const removeSlide1 = expandAndFind(
      tbTree3,
      (el) => el.type === 'button' && el.props['aria-label'] === 'Remove slide 1'
    )[0];
    removeSlide1.props.onClick();
    assert.equal(tbState.slides.length, 1);

    // 3. SelectedEvents (compact summary cards, edit buttons, and modal delegation)
    const seHtml = wrapRouter(
      React.createElement(SelectedEventsSectionEditor, {
        value: DEFAULT_LANDING_CONTENT.selectedEvents,
        onChange: () => {},
      })
    );
    assert.ok(seHtml.includes('Portfolio Items (3/12)'));
    assert.ok(seHtml.includes('MInT') && seHtml.includes('Her Space'));
    assert.ok(seHtml.includes('aria-label="Edit event 1"'));
    assert.ok(seHtml.includes('Add Event Card'));
    // Large inline gallery editors are no longer expanded inline inside the list
    assert.ok(!seHtml.includes('Lightbox Gallery Images'));

    const maxItemsSelected = structuredClone(DEFAULT_LANDING_CONTENT.selectedEvents);
    while (maxItemsSelected.items.length < 12) {
      maxItemsSelected.items.push({
        ...structuredClone(DEFAULT_LANDING_CONTENT.selectedEvents.items[0]),
        id: `extra-${maxItemsSelected.items.length}`,
      });
    }
    const maxSeHtml = wrapRouter(
      React.createElement(SelectedEventsSectionEditor, {
        value: maxItemsSelected,
        onChange: () => {},
      })
    );
    assert.ok(maxSeHtml.includes('Portfolio Items (12/12)'));
    assert.ok(maxSeHtml.includes('disabled=""'));

    // 4. RoleSpotlight (verify render & role tabs)
    const rsHtml = wrapRouter(
      React.createElement(RoleSpotlightSectionEditor, {
        value: DEFAULT_LANDING_CONTENT.roleSpotlight,
        onChange: () => {},
      })
    );
    assert.ok(rsHtml.includes('Attendees') && rsHtml.includes('Organizers'));
    assert.ok(rsHtml.includes('Sponsors') && rsHtml.includes('Exhibitors'));

    // 5. HowItWorks (add step + edit heading)
    let hiwState = structuredClone(DEFAULT_LANDING_CONTENT.howItWorks);
    const hiwTree = HowItWorksSectionEditor({
      value: hiwState,
      onChange: (next) => { hiwState = next; },
    });
    getButtonByText(hiwTree, 'Add Step').props.onClick();
    assert.equal(hiwState.steps.length, 4);

    // 6. Simulator
    let simState = structuredClone(DEFAULT_LANDING_CONTENT.simulator);
    const simTree = SimulatorSectionEditor({
      value: simState,
      onChange: (next) => { simState = next; },
    });
    getInputByValue(simTree, DEFAULT_LANDING_CONTENT.simulator.buttonLabel).props.onChange({
      target: { value: 'Generate Pass' },
    });
    assert.equal(simState.buttonLabel, 'Generate Pass');

    // 7. ExploreEvents
    let eeState = structuredClone(DEFAULT_LANDING_CONTENT.exploreEvents);
    const eeTree = ExploreEventsSectionEditor({
      value: eeState,
      onChange: (next) => { eeState = next; },
    });
    getInputByValue(eeTree, DEFAULT_LANDING_CONTENT.exploreEvents.searchPlaceholder).props.onChange({
      target: { value: 'Search Addis events...' },
    });
    assert.equal(eeState.searchPlaceholder, 'Search Addis events...');

    // 8. Contact
    let contactState = structuredClone(DEFAULT_LANDING_CONTENT.contact);
    const contactTree = ContactSectionEditor({
      value: contactState,
      onChange: (next) => { contactState = next; },
    });
    getInputByValue(contactTree, DEFAULT_LANDING_CONTENT.contact.teamEmail).props.onChange({
      target: { value: 'support@sheebanet.com' },
    });
    assert.equal(contactState.teamEmail, 'support@sheebanet.com');

    // 9. FAQ (add + remove + reorder)
    let faqState = structuredClone(DEFAULT_LANDING_CONTENT.faq);
    const faqTree = FaqSectionEditor({
      value: faqState,
      onChange: (next) => { faqState = next; },
    });
    getButtonByText(faqTree, 'Add FAQ').props.onClick();
    assert.equal(faqState.items.length, 8);
    assert.deepEqual(moveArrayItem(['a', 'b', 'c'], 2, -1), ['a', 'c', 'b']);
    assert.equal(createUniqueId('faq', ['faq-1', 'faq-2']), 'faq-3');

    // 10. Footer
    let footerState = structuredClone(DEFAULT_LANDING_CONTENT.footer);
    const footerTree = FooterSectionEditor({
      value: footerState,
      onChange: (next) => { footerState = next; },
    });
    getInputByValue(footerTree, DEFAULT_LANDING_CONTENT.footer.copyrightText).props.onChange({
      target: { value: '© 2028 Sheeba.' },
    });
    assert.equal(footerState.copyrightText, '© 2028 Sheeba.');
  });

  await check('LandingImageField enforces sheeba_landing_assets folder, MIME/size rules, and rejects data:image URLs', async () => {
    const validPng = new File(['png-bytes'], 'banner.png', { type: 'image/png' });
    let capturedFolder = null;
    const okUrl = await processLandingImageFileUpload(validPng, async (_f, opts) => {
      capturedFolder = opts?.folder;
      return 'https://res.cloudinary.com/demo/image/upload/v1/sheeba_landing_assets/banner.png';
    });
    assert.equal(capturedFolder, 'sheeba_landing_assets');
    assert.equal(okUrl, 'https://res.cloudinary.com/demo/image/upload/v1/sheeba_landing_assets/banner.png');

    // Reject PDF & SVG
    const pdfFile = new File(['%PDF'], 'doc.pdf', { type: 'application/pdf' });
    await assert.rejects(
      () => processLandingImageFileUpload(pdfFile, async () => 'https://res.cloudinary.com/demo/doc.pdf'),
      /Unsupported format/i
    );
    const svgFile = new File(['<svg/>'], 'icon.svg', { type: 'image/svg+xml' });
    await assert.rejects(
      () => processLandingImageFileUpload(svgFile, async () => 'https://res.cloudinary.com/demo/icon.svg'),
      /Unsupported format/i
    );

    // Reject oversized (>5MB)
    const bigFile = new File([new Uint8Array(5 * 1024 * 1024 + 10)], 'huge.jpg', { type: 'image/jpeg' });
    await assert.rejects(
      () => processLandingImageFileUpload(bigFile, async () => 'https://res.cloudinary.com/demo/huge.jpg'),
      /5MB/i
    );

    // Reject local data:image fallback
    await assert.rejects(
      () => processLandingImageFileUpload(validPng, async () => 'data:image/png;base64,iVBORw0KGgo='),
      /Local data URLs cannot be saved/i
    );

    // Unsafe URL warning rendered cleanly
    const unsafeFieldHtml = renderToStaticMarkup(
      React.createElement(LandingImageField, {
        label: 'Hero BG',
        value: 'data:image/png;base64,ABC',
        onChange: () => {},
      })
    );
    assert.ok(unsafeFieldHtml.includes('Local data URLs are not accepted'));
  });

  await check('Validation helpers reject unsafe protocols, backslashes, control chars, and duplicate IDs', () => {
    assert.equal(isSafeDestinationUrl('/register'), true);
    assert.equal(isSafeDestinationUrl('#contact'), true);
    assert.equal(isSafeDestinationUrl('https://sheebanet.com/events'), true);
    assert.equal(isSafeDestinationUrl('javascript:alert(1)'), false);
    assert.equal(isSafeDestinationUrl('//evil.com'), false);
    assert.equal(isSafeDestinationUrl('/\\bad'), false);
    assert.equal(isSafeLandingImageUrl('data:image/png;base64,AAA'), false);
    assert.equal(isSafeLandingImageUrl('http://insecure.com/a.png'), false);
    assert.equal(isSafeLandingImageUrl('/hero-bg.webp'), true);

    const invalidContent = structuredClone(DEFAULT_LANDING_CONTENT);
    invalidContent.faq.items.push({
      id: invalidContent.faq.items[0].id,
      question: 'Duplicate ID question',
      answer: 'Answer',
    });
    const errors = validateLandingContentDraft(invalidContent);
    assert.ok(errors.some((e) => e.includes('FAQ IDs must be unique')));
  });

  await check('Workflow enforces Save Draft isolation, Save-before-Publish, blocked Publish on save fail, draft-only restores, and 409 conflict preservation', async () => {
    const baseState = {
      pageKey: 'home',
      draftContent: structuredClone(DEFAULT_LANDING_CONTENT),
      publishedContent: structuredClone(DEFAULT_LANDING_CONTENT),
      baselineContent: structuredClone(DEFAULT_LANDING_CONTENT),
      publishedVersionNumber: 1,
      hasUnpublishedChanges: false,
      draftUpdatedBy: 'admin-1',
      draftUpdatedAt: '2026-12-10T09:00:00.000Z',
      publishedBy: 'admin-1',
      publishedAt: '2026-12-10T09:00:00.000Z',
      createdAt: '2026-12-10T08:00:00.000Z',
      updatedAt: '2026-12-10T09:00:00.000Z',
      draftUpdatedByName: 'Admin',
      draftUpdatedByEmail: 'admin@sheeba.et',
      publishedByName: 'Admin',
      publishedByEmail: 'admin@sheeba.et',
    };

    const calls = [];
    const mockClient = {
      getLandingState: async () => structuredClone(baseState),
      saveLandingDraft: async (payload) => {
        calls.push({ op: 'save', payload });
        return {
          ...structuredClone(baseState),
          draftContent: payload.content,
          hasUnpublishedChanges: true,
          draftUpdatedAt: '2026-12-10T09:05:00.000Z',
        };
      },
      publishLanding: async (payload) => {
        calls.push({ op: 'publish', payload });
        return {
          ...structuredClone(baseState),
          publishedVersionNumber: 2,
          hasUnpublishedChanges: false,
          draftUpdatedAt: payload?.expectedUpdatedAt || baseState.draftUpdatedAt,
        };
      },
      restoreOriginalLanding: async (payload) => {
        calls.push({ op: 'restoreOriginal', payload });
        return {
          ...structuredClone(baseState),
          hasUnpublishedChanges: true,
          publishedVersionNumber: 2,
        };
      },
      getLandingVersions: async () => ({
        versions: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 1 },
      }),
      restoreLandingVersion: async (versionId, payload) => {
        calls.push({ op: 'restoreVersion', versionId, payload });
        return {
          ...structuredClone(baseState),
          hasUnpublishedChanges: true,
          publishedVersionNumber: 2,
        };
      },
    };

    // 1. Save Draft does NOT publish
    const edited = structuredClone(DEFAULT_LANDING_CONTENT);
    edited.hero.headingLead = 'Draft Only Lead';
    const saveRes = await executeSaveDraftWorkflow(mockClient, edited, baseState);
    assert.equal(saveRes.ok, true);
    assert.deepEqual(calls.map((c) => c.op), ['save']);

    // 2. Publish with unsaved local edits saves FIRST, then publishes using new expectedUpdatedAt
    calls.length = 0;
    const pubRes = await executePublishWorkflow(mockClient, edited, baseState, 'Launch edit');
    assert.equal(pubRes.ok, true);
    assert.deepEqual(calls.map((c) => c.op), ['save', 'publish']);
    assert.equal(calls[1].payload.expectedUpdatedAt, '2026-12-10T09:05:00.000Z');
    assert.equal(calls[1].payload.changeSummary, 'Launch edit');

    // 3. Publish is BLOCKED if saving fails
    calls.length = 0;
    const failingSaveClient = {
      ...mockClient,
      saveLandingDraft: async () => {
        calls.push({ op: 'saveFail' });
        const err = new Error('Network write failed');
        err.status = 500;
        throw err;
      },
    };
    const blockedPub = await executePublishWorkflow(failingSaveClient, edited, baseState);
    assert.equal(blockedPub.ok, false);
    assert.deepEqual(calls.map((c) => c.op), ['saveFail']);

    // 4. Restore Original & Historical Restore change draft only (never call publish)
    calls.length = 0;
    const origRes = await executeRestoreOriginalWorkflow(mockClient, baseState, 'Reset');
    assert.equal(origRes.ok, true);
    assert.deepEqual(calls.map((c) => c.op), ['restoreOriginal']);

    calls.length = 0;
    const histRes = await executeRestoreVersionWorkflow(mockClient, 'ver-uuid-1', baseState);
    assert.equal(histRes.ok, true);
    assert.deepEqual(calls.map((c) => c.op), ['restoreVersion']);

    // 5. 409 CONFLICT_STALE_DRAFT is flagged explicitly
    const conflictClient = {
      ...mockClient,
      saveLandingDraft: async () => {
        const err = new Error('Stale draft conflict');
        err.status = 409;
        err.code = 'CONFLICT_STALE_DRAFT';
        throw err;
      },
    };
    const conflictRes = await executeSaveDraftWorkflow(conflictClient, edited, baseState);
    assert.equal(conflictRes.ok, false);
    assert.equal(conflictRes.conflict, true);
    assert.ok(conflictRes.errorMessage.includes('Stale draft conflict'));
  });

  await check('Admin route, sidebar, and mobile navigation are registered cleanly under ADMIN protection', () => {
    const portalRoutesSrc = fs.readFileSync(path.resolve('src/router/portalRoutes.tsx'), 'utf-8');
    const sidebarSrc = fs.readFileSync(path.resolve('src/components/layout/AdminSidebar.tsx'), 'utf-8');
    const layoutSrc = fs.readFileSync(path.resolve('src/layouts/AdminLayout.tsx'), 'utf-8');

    assert.ok(portalRoutesSrc.includes("import('../pages/admin/AdminLandingPage')"));
    assert.ok(portalRoutesSrc.includes("path: 'landing'"));
    assert.equal(sidebarSrc.match(/\/admin\/landing/g)?.length, 1);
    assert.equal(layoutSrc.match(/\/admin\/landing/g)?.length, 1);
  });

  await check('Code review invariants: safe preview anchor matching, shared hook concurrency ref, and NO_UNPUBLISHED_CHANGES handling', () => {
    const previewSrc = fs.readFileSync(
      path.resolve('src/components/admin/landing/LandingDraftPreviewModal.tsx'),
      'utf-8'
    );
    const hookSrc = fs.readFileSync(
      path.resolve('src/components/admin/landing/useAdminLandingPage.ts'),
      'utf-8'
    );
    const adminPageSrc = fs.readFileSync(path.resolve('src/pages/admin/AdminLandingPage.tsx'), 'utf-8');

    // Preview looks up element ids safely without interpolating raw selector strings
    assert.ok(previewSrc.includes("querySelectorAll('[id]')"));
    assert.ok(!previewSrc.includes('querySelector(`[id='));
    // Hook uses single shared synchronous mutationInFlightRef & monotonic request IDs
    assert.ok(hookSrc.includes('mutationInFlightRef'));
    assert.ok(hookSrc.includes('stateRequestIdRef'));
    // Admin page protects against navigating away with unsaved edits
    assert.ok(adminPageSrc.includes('beforeunload'));
    assert.ok(adminPageSrc.includes('useBlocker'));
  });

  await check('SelectedEventCardModal renders Add and Edit forms with scrollable body and enforces item validation', () => {
    const existingItems = DEFAULT_LANDING_CONTENT.selectedEvents.items;
    const newItemDraft = {
      id: 'event-4',
      imageUrl: '/mint.webp',
      images: ['/mint.webp'],
      category: 'TECH',
      title: 'Addis Tech Week',
      description: 'Annual conference.',
      imagePosition: 'object-center',
    };

    const addHtml = wrapRouter(
      React.createElement(SelectedEventCardModal, {
        isOpen: true,
        mode: 'add',
        initialItem: newItemDraft,
        existingItems,
        editingIndex: null,
        onCancel: () => {},
        onSave: () => {},
      })
    );
    assert.ok(addHtml.includes('Add Selected Event Card'));
    assert.ok(addHtml.includes('overflow-y-auto') && addHtml.includes('max-h-[90vh]'));
    assert.ok(addHtml.includes('Unique ID') && addHtml.includes('Category Label'));
    assert.ok(addHtml.includes('Image Crop / Position Class') && addHtml.includes('Event Title'));
    assert.ok(addHtml.includes('Card Cover Image') && addHtml.includes('Lightbox Gallery Images (1/10)'));
    assert.ok(addHtml.includes('Cancel'));

    const editHtml = wrapRouter(
      React.createElement(SelectedEventCardModal, {
        isOpen: true,
        mode: 'edit',
        initialItem: existingItems[0],
        existingItems,
        editingIndex: 0,
        onCancel: () => {},
        onSave: () => {},
      })
    );
    assert.ok(editHtml.includes('Edit Selected Event Card'));
    assert.ok(editHtml.includes('Save Card Changes'));
    assert.ok(editHtml.includes(existingItems[0].title));
    assert.ok(editHtml.includes(existingItems[0].imagePosition || ''));

    // Validation rules: allow valid add and edit keeping own ID
    assert.deepEqual(validateSelectedEventItem(newItemDraft, existingItems, null), []);
    assert.deepEqual(validateSelectedEventItem(existingItems[0], existingItems, 0), []);

    // Reject duplicate ID when adding or colliding with sibling card
    const dupAddErrors = validateSelectedEventItem(
      { ...newItemDraft, id: existingItems[0].id },
      existingItems,
      null
    );
    assert.ok(dupAddErrors.some((e) => e.includes('unique')));

    const dupEditErrors = validateSelectedEventItem(
      { ...existingItems[0], id: existingItems[1].id },
      existingItems,
      0
    );
    assert.ok(dupEditErrors.some((e) => e.includes('unique')));

    // Reject unsafe image URLs, empty title, invalid imagePosition, and empty/excess gallery
    const badItemErrors = validateSelectedEventItem(
      {
        ...newItemDraft,
        title: '   ',
        imageUrl: 'data:image/png;base64,ABC',
        images: [],
        imagePosition: 'bad;selector!',
      },
      existingItems,
      null
    );
    assert.ok(badItemErrors.some((e) => e.includes('Event title is required')));
    assert.ok(badItemErrors.some((e) => e.includes('Main cover image')));
    assert.ok(badItemErrors.some((e) => e.includes('between 1 and 10 images')));
    assert.ok(badItemErrors.some((e) => e.includes('invalid characters')));
  });

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Fatal error running Admin Landing Editor tests:', err);
  process.exit(1);
});
