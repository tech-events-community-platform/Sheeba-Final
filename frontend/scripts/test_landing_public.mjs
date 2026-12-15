import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

globalThis.React = React;

// Mock browser globals needed by api client and FadeIn before importing modules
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

globalThis.IntersectionObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

let fetchCalls = [];
let mockFetchImpl = async () => ({
  ok: true,
  status: 200,
  headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
  json: async () => ({ success: true, data: null }),
});

globalThis.fetch = async (url, options = {}) => {
  fetchCalls.push({ url, options });
  return mockFetchImpl(url, options);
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
  const { mergeLandingContent } = await import('../src/config/landingMerge.ts');
  const { getHeaderPublicNavLinks } = await import('../src/components/header/headerHelpers.ts');
  const { api, clearApiCache, getDefaultTtlForEndpoint } = await import('../src/services/api.ts');
  const { default: Hero } = await import('../src/components/sections/Hero.tsx');
  const { StrideMilestoneCard } = await import('../src/components/sections/StrideMilestoneCard.tsx');
  const { SelectedEventsSection } = await import('../src/components/sections/SelectedEventsSection.tsx');
  const { RoleSpotlightSection } = await import('../src/components/sections/RoleSpotlightSection.tsx');
  const { HowItWorksSection } = await import('../src/components/sections/HowItWorksSection.tsx');
  const { LiveTicketSimulatorSection } = await import('../src/components/sections/LiveTicketSimulatorSection.tsx');
  const { ContactUsSection } = await import('../src/components/sections/ContactUsSection.tsx');
  const { FAQSection } = await import('../src/components/sections/FAQSection.tsx');
  const { Footer } = await import('../src/components/layout/Footer.tsx');
  const { AuthProvider } = await import('../src/context/AuthContext.tsx');
  const { LandingContentProvider } = await import('../src/context/LandingContentContext.tsx');
  const { LandingPage } = await import('../src/pages/public/LandingPage.tsx');

  console.log('====================================================');
  console.log('SHEEBA LANDING PAGE PHASE 3 PUBLIC INTEGRATION SUITE');
  console.log('====================================================\n');

  await check('mergeLandingContent safely falls back on null, invalid, or partial payloads', () => {
    assert.deepEqual(mergeLandingContent(null), DEFAULT_LANDING_CONTENT);
    assert.deepEqual(mergeLandingContent('bad'), DEFAULT_LANDING_CONTENT);

    const partial = mergeLandingContent({
      hero: { headingLead: 'Custom Ethiopia Hero', primaryCta: { label: 'Join', url: 'javascript:alert(1)' } },
      faq: { items: [] },
    });
    assert.equal(partial.hero.headingLead, 'Custom Ethiopia Hero');
    assert.equal(partial.hero.primaryCta.label, 'Join');
    // Unsafe javascript: URL falls back to default /register
    assert.equal(partial.hero.primaryCta.url, '/register');
    // Empty FAQ array falls back to default 7 items
    assert.equal(partial.faq.items.length, 7);
    assert.equal(partial.contact.teamEmail, DEFAULT_LANDING_CONTENT.contact.teamEmail);
  });

  await check('mergeLandingContent rejects backslash and protocol-relative URLs', () => {
    const merged = mergeLandingContent({
      hero: {
        backgroundImageUrl: '/\\evil.webp',
        sponsorCta: { label: 'Sponsor', url: '//evil.example.com' },
      },
      footer: {
        socialLinks: { linkedinUrl: 'https://linkedin.com/company/sheeba' },
      },
    });
    assert.equal(merged.hero.backgroundImageUrl, DEFAULT_LANDING_CONTENT.hero.backgroundImageUrl);
    assert.equal(merged.hero.sponsorCta.url, DEFAULT_LANDING_CONTENT.hero.sponsorCta.url);
    assert.equal(merged.footer.socialLinks.linkedinUrl, 'https://linkedin.com/company/sheeba');
  });

  await check('api.landing.getPublished fetches GET /landing with 30s TTL and handles errors', async () => {
    assert.equal(getDefaultTtlForEndpoint('/landing'), 30);
    clearApiCache();
    fetchCalls = [];

    const customPayload = structuredClone(DEFAULT_LANDING_CONTENT);
    customPayload.hero.headingLead = 'Published Live Heading';

    mockFetchImpl = async () => ({
      ok: true,
      status: 200,
      headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
      json: async () => ({
        success: true,
        data: { pageKey: 'home', content: customPayload, versionNumber: 2, publishedAt: '2026-12-10T00:00:00.000Z' },
      }),
    });

    const res = await api.landing.getPublished();
    assert.equal(fetchCalls.length, 1);
    assert.ok(fetchCalls[0].url.endsWith('/landing'));
    assert.equal(res?.versionNumber, 2);
    assert.equal(res?.content.hero.headingLead, 'Published Live Heading');

    // API outage error path
    clearApiCache();
    mockFetchImpl = async () => ({
      ok: false,
      status: 503,
      statusText: 'Service Unavailable',
      headers: { get: (h) => (h.toLowerCase() === 'content-type' ? 'application/json' : null) },
      json: async () => ({ success: false, message: 'DB unavailable' }),
    });
    await assert.rejects(() => api.landing.getPublished());
  });

  await check('Header navigation removes anchor links for hidden sections', () => {
    assert.deepEqual(
      getHeaderPublicNavLinks(true, DEFAULT_LANDING_CONTENT).map((l) => l.href),
      ['#features', '#explore-events', '#how-it-works', '#exhibitors', '#contact']
    );

    const hiddenSome = structuredClone(DEFAULT_LANDING_CONTENT);
    hiddenSome.exploreEvents.visible = false;
    hiddenSome.contact.visible = false;
    hiddenSome.roleSpotlight.roles.exhibitors.visible = false;

    assert.deepEqual(
      getHeaderPublicNavLinks(true, hiddenSome).map((l) => l.href),
      ['#features', '#how-it-works']
    );

    const hiddenRoleSpotlight = structuredClone(DEFAULT_LANDING_CONTENT);
    hiddenRoleSpotlight.roleSpotlight.visible = false;
    assert.deepEqual(
      getHeaderPublicNavLinks(true, hiddenRoleSpotlight).map((l) => l.href),
      ['#explore-events', '#how-it-works', '#contact']
    );

    // Non-home routes preserve standard links
    assert.deepEqual(
      getHeaderPublicNavLinks(false, hiddenRoleSpotlight).map((l) => l.href),
      ['/', '/#exhibitors', '/contact']
    );
  });

  await check('Sections render dynamic published content and preserve default shared usage', () => {
    const custom = structuredClone(DEFAULT_LANDING_CONTENT);
    custom.hero.headingLead = 'Dynamic Hero Title';
    custom.hero.primaryCta = { label: 'Join Community', url: '/register' };
    custom.trustedBy.heading = 'Backed By';
    custom.selectedEvents.heading = 'Past Highlights';
    custom.roleSpotlight.heading = 'Built For Everyone';
    custom.howItWorks.heading = 'Three Simple Steps';
    custom.simulator.heading = 'Try Sample Pass';
    custom.contact.teamEmail = 'hello@sheebanet.com';
    custom.faq.heading = 'Common Questions';
    custom.footer.copyrightText = '© 2027 Sheeba.';

    const wrap = (node) => renderToStaticMarkup(React.createElement(MemoryRouter, null, node));

    assert.ok(wrap(React.createElement(Hero, { content: custom.hero })).includes('Dynamic Hero Title'));
    assert.ok(wrap(React.createElement(Hero, { content: custom.hero })).includes('Join Community'));
    assert.ok(wrap(React.createElement(StrideMilestoneCard, { content: custom.trustedBy })).includes('Backed By'));
    assert.ok(wrap(React.createElement(SelectedEventsSection, { content: custom.selectedEvents })).includes('Past Highlights'));
    assert.ok(wrap(React.createElement(RoleSpotlightSection, { content: custom.roleSpotlight })).includes('Built For Everyone'));
    assert.ok(wrap(React.createElement(HowItWorksSection, { content: custom.howItWorks })).includes('Three Simple Steps'));
    assert.ok(wrap(React.createElement(LiveTicketSimulatorSection, { content: custom.simulator })).includes('Try Sample Pass'));
    assert.ok(wrap(React.createElement(ContactUsSection, { id: 'contact', content: custom.contact })).includes('hello@sheebanet.com'));
    assert.ok(wrap(React.createElement(FAQSection, { content: custom.faq })).includes('Common Questions'));
    assert.ok(wrap(React.createElement(Footer, { content: custom.footer })).includes('© 2027 Sheeba.'));

    // Shared DashboardPage and ContactPage usages without props stay on defaults
    const sharedCompact = wrap(React.createElement(StrideMilestoneCard, { compact: true }));
    assert.ok(sharedCompact.includes('STRIDE Ethiopia 2.0 Summit (Hosted by MInT)'));

    const sharedContact = wrap(React.createElement(ContactUsSection, { id: 'contact-form', isStandalone: true }));
    assert.ok(sharedContact.includes('sheebanet.events@gmail.com'));
  });

  await check('LandingPage renders immediately with defaults inside AuthProvider and LandingContentProvider', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        AuthProvider,
        null,
        React.createElement(
          MemoryRouter,
          null,
          React.createElement(LandingContentProvider, { enabled: true }, React.createElement(LandingPage))
        )
      )
    );
    assert.ok(html.includes('event &amp; community ecosystem.'));
    assert.ok(html.includes('id="selected-events"'));
    assert.ok(html.includes('id="features"'));
    assert.ok(html.includes('id="how-it-works"'));
    assert.ok(html.includes('id="simulator"'));
    assert.ok(html.includes('id="explore-events"'));
    assert.ok(html.includes('id="contact"'));
    assert.ok(html.includes('id="faq"'));
  });

  console.log(`\nResults: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}

runTests().catch((err) => {
  console.error('Fatal error running Phase 3 public integration tests:', err);
  process.exit(1);
});
