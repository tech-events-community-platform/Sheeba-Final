import { DEFAULT_LANDING_CONTENT } from './landingDefaults';
import type {
  LandingLink,
  LandingPageContent,
  RoleSpotlightItem,
} from '../types/landing';

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function pickString(value: unknown, fallback: string): string {
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback;
}

function pickBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function isSafeClientUrl(raw: string, allowAnchor: boolean): boolean {
  const value = raw.trim();
  if (!value || /[\s\\\x00-\x1f\x7f]/.test(value) || value.startsWith('//')) {
    return false;
  }
  if (value.startsWith('/')) return true;
  if (allowAnchor && value.startsWith('#')) return /^#[A-Za-z0-9_-]+$/.test(value);
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function pickSafeUrl(value: unknown, fallback: string, allowAnchor = true): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  return isSafeClientUrl(trimmed, allowAnchor) ? trimmed : fallback;
}

function mergeLink(raw: unknown, fallback: LandingLink): LandingLink {
  if (!isRecord(raw)) return fallback;
  return {
    label: pickString(raw.label, fallback.label),
    url: pickSafeUrl(raw.url, fallback.url, true),
  };
}

function mergeRoleItem(raw: unknown, fallback: RoleSpotlightItem): RoleSpotlightItem {
  if (!isRecord(raw)) return fallback;
  const rawCtas = Array.isArray(raw.ctas)
    ? raw.ctas
        .filter((item): item is Record<string, unknown> => isRecord(item))
        .map((item, idx) => mergeLink(item, fallback.ctas[idx] ?? fallback.ctas[0]))
        .filter((item) => item.label && item.url)
    : [];

  return {
    visible: pickBoolean(raw.visible, fallback.visible),
    badgeLabel: pickString(raw.badgeLabel, fallback.badgeLabel),
    title: pickString(raw.title, fallback.title),
    description: pickString(raw.description, fallback.description),
    imageUrl: pickSafeUrl(raw.imageUrl, fallback.imageUrl, false),
    imageAlt: pickString(raw.imageAlt, fallback.imageAlt),
    ctas: rawCtas.length > 0 ? rawCtas : fallback.ctas,
  };
}

/**
 * Safely merges an untrusted/partial API landing payload onto DEFAULT_LANDING_CONTENT.
 * Guarantees every section, field, array, and URL remains valid so the UI never breaks.
 */
export function mergeLandingContent(raw: unknown): LandingPageContent {
  if (!isRecord(raw)) return DEFAULT_LANDING_CONTENT;

  const d = DEFAULT_LANDING_CONTENT;
  const hero = isRecord(raw.hero) ? raw.hero : {};
  const trustedBy = isRecord(raw.trustedBy) ? raw.trustedBy : {};
  const selectedEvents = isRecord(raw.selectedEvents) ? raw.selectedEvents : {};
  const roleSpotlight = isRecord(raw.roleSpotlight) ? raw.roleSpotlight : {};
  const roles = isRecord(roleSpotlight.roles) ? roleSpotlight.roles : {};
  const howItWorks = isRecord(raw.howItWorks) ? raw.howItWorks : {};
  const simulator = isRecord(raw.simulator) ? raw.simulator : {};
  const exploreEvents = isRecord(raw.exploreEvents) ? raw.exploreEvents : {};
  const contact = isRecord(raw.contact) ? raw.contact : {};
  const faq = isRecord(raw.faq) ? raw.faq : {};
  const footer = isRecord(raw.footer) ? raw.footer : {};
  const socialLinks = isRecord(footer.socialLinks) ? footer.socialLinks : {};

  const slides = Array.isArray(trustedBy.slides)
    ? trustedBy.slides
        .filter((s): s is Record<string, unknown> => isRecord(s))
        .map((s, idx) => {
          const fb = d.trustedBy.slides[idx] ?? d.trustedBy.slides[0];
          return {
            id: pickString(s.id, `${fb.id}-${idx}`),
            posterUrl: pickSafeUrl(s.posterUrl, fb.posterUrl, false),
            title: pickString(s.title, fb.title),
            description: pickString(s.description, fb.description),
          };
        })
    : [];

  const eventItems = Array.isArray(selectedEvents.items)
    ? selectedEvents.items
        .filter((item): item is Record<string, unknown> => isRecord(item))
        .map((item, idx) => {
          const fb = d.selectedEvents.items[idx] ?? d.selectedEvents.items[0];
          const primaryImg = pickSafeUrl(item.imageUrl, fb.imageUrl, false);
          const gallery = Array.isArray(item.images)
            ? item.images
                .filter((img): img is string => typeof img === 'string')
                .map((img) => pickSafeUrl(img, primaryImg, false))
                .filter(Boolean)
            : [];
          return {
            id: pickString(item.id, `${fb.id}-${idx}`),
            imageUrl: primaryImg,
            images: gallery.length > 0 ? gallery : [primaryImg],
            category: pickString(item.category, fb.category),
            title: pickString(item.title, fb.title),
            description: pickString(item.description, fb.description),
            imagePosition: typeof item.imagePosition === 'string' && item.imagePosition.trim()
              ? item.imagePosition.trim()
              : fb.imagePosition,
          };
        })
    : [];

  const steps = Array.isArray(howItWorks.steps)
    ? howItWorks.steps
        .filter((step): step is Record<string, unknown> => isRecord(step))
        .map((step, idx) => {
          const fb = d.howItWorks.steps[idx] ?? d.howItWorks.steps[0];
          return {
            step: pickString(step.step, fb.step),
            title: pickString(step.title, fb.title),
            subtitle: pickString(step.subtitle, fb.subtitle),
            description: pickString(step.description, fb.description),
            screenHeader: pickString(step.screenHeader, fb.screenHeader),
            badgeText: pickString(step.badgeText, fb.badgeText),
          };
        })
    : [];

  const faqItems = Array.isArray(faq.items)
    ? faq.items
        .filter((item): item is Record<string, unknown> => isRecord(item))
        .map((item, idx) => {
          const fb = d.faq.items[idx] ?? d.faq.items[0];
          return {
            id: pickString(item.id, `faq-${idx}`),
            question: pickString(item.question, fb.question),
            answer: pickString(item.answer, fb.answer),
          };
        })
    : [];

  return {
    schemaVersion: 1,
    hero: {
      visible: pickBoolean(hero.visible, d.hero.visible),
      backgroundImageUrl: pickSafeUrl(hero.backgroundImageUrl, d.hero.backgroundImageUrl, false),
      backgroundImageAlt: pickString(hero.backgroundImageAlt, d.hero.backgroundImageAlt),
      headingLead: pickString(hero.headingLead, d.hero.headingLead),
      headingHighlight: pickString(hero.headingHighlight, d.hero.headingHighlight),
      description: pickString(hero.description, d.hero.description),
      primaryCta: mergeLink(hero.primaryCta, d.hero.primaryCta),
      sponsorPrompt: pickString(hero.sponsorPrompt, d.hero.sponsorPrompt),
      sponsorCta: mergeLink(hero.sponsorCta, d.hero.sponsorCta),
      exhibitorPrompt: pickString(hero.exhibitorPrompt, d.hero.exhibitorPrompt),
      exhibitorCta: mergeLink(hero.exhibitorCta, d.hero.exhibitorCta),
    },
    trustedBy: {
      visible: pickBoolean(trustedBy.visible, d.trustedBy.visible),
      heading: pickString(trustedBy.heading, d.trustedBy.heading),
      slides: slides.length > 0 ? slides : d.trustedBy.slides,
    },
    selectedEvents: {
      visible: pickBoolean(selectedEvents.visible, d.selectedEvents.visible),
      heading: pickString(selectedEvents.heading, d.selectedEvents.heading),
      subtitle: pickString(selectedEvents.subtitle, d.selectedEvents.subtitle),
      viewPhotoLabel: pickString(selectedEvents.viewPhotoLabel, d.selectedEvents.viewPhotoLabel),
      items: eventItems.length > 0 ? eventItems : d.selectedEvents.items,
    },
    roleSpotlight: {
      visible: pickBoolean(roleSpotlight.visible, d.roleSpotlight.visible),
      badgeText: pickString(roleSpotlight.badgeText, d.roleSpotlight.badgeText),
      heading: pickString(roleSpotlight.heading, d.roleSpotlight.heading),
      subtitle: pickString(roleSpotlight.subtitle, d.roleSpotlight.subtitle),
      roles: {
        attendees: mergeRoleItem(roles.attendees, d.roleSpotlight.roles.attendees),
        organizers: mergeRoleItem(roles.organizers, d.roleSpotlight.roles.organizers),
        sponsors: mergeRoleItem(roles.sponsors, d.roleSpotlight.roles.sponsors),
        exhibitors: mergeRoleItem(roles.exhibitors, d.roleSpotlight.roles.exhibitors),
      },
    },
    howItWorks: {
      visible: pickBoolean(howItWorks.visible, d.howItWorks.visible),
      heading: pickString(howItWorks.heading, d.howItWorks.heading),
      subtitle: pickString(howItWorks.subtitle, d.howItWorks.subtitle),
      steps: steps.length > 0 ? steps : d.howItWorks.steps,
    },
    simulator: {
      visible: pickBoolean(simulator.visible, d.simulator.visible),
      heading: pickString(simulator.heading, d.simulator.heading),
      subtitle: pickString(simulator.subtitle, d.simulator.subtitle),
      namePlaceholder: pickString(simulator.namePlaceholder, d.simulator.namePlaceholder),
      rolePlaceholder: pickString(simulator.rolePlaceholder, d.simulator.rolePlaceholder),
      buttonLabel: pickString(simulator.buttonLabel, d.simulator.buttonLabel),
      simulatingLabel: pickString(simulator.simulatingLabel, d.simulator.simulatingLabel),
      readyTitle: pickString(simulator.readyTitle, d.simulator.readyTitle),
      readyDescription: pickString(simulator.readyDescription, d.simulator.readyDescription),
      sampleEventName: pickString(simulator.sampleEventName, d.simulator.sampleEventName),
      sampleEventDate: pickString(simulator.sampleEventDate, d.simulator.sampleEventDate),
      sampleEventVenue: pickString(simulator.sampleEventVenue, d.simulator.sampleEventVenue),
      badgeImageUrl: pickSafeUrl(simulator.badgeImageUrl, d.simulator.badgeImageUrl, false),
    },
    exploreEvents: {
      visible: pickBoolean(exploreEvents.visible, d.exploreEvents.visible),
      heading: pickString(exploreEvents.heading, d.exploreEvents.heading),
      subtitle: pickString(exploreEvents.subtitle, d.exploreEvents.subtitle),
      searchPlaceholder: pickString(exploreEvents.searchPlaceholder, d.exploreEvents.searchPlaceholder),
      emptyTitle: pickString(exploreEvents.emptyTitle, d.exploreEvents.emptyTitle),
      emptyDescription: pickString(exploreEvents.emptyDescription, d.exploreEvents.emptyDescription),
    },
    contact: {
      visible: pickBoolean(contact.visible, d.contact.visible),
      headingLead: pickString(contact.headingLead, d.contact.headingLead),
      headingHighlight: pickString(contact.headingHighlight, d.contact.headingHighlight),
      subtitle: pickString(contact.subtitle, d.contact.subtitle),
      cardTitle: pickString(contact.cardTitle, d.contact.cardTitle),
      cardDescription: pickString(contact.cardDescription, d.contact.cardDescription),
      emailLabel: pickString(contact.emailLabel, d.contact.emailLabel),
      teamEmail: pickString(contact.teamEmail, d.contact.teamEmail),
      responseTitle: pickString(contact.responseTitle, d.contact.responseTitle),
      responseDescription: pickString(contact.responseDescription, d.contact.responseDescription),
      locationTitle: pickString(contact.locationTitle, d.contact.locationTitle),
      locationDescription: pickString(contact.locationDescription, d.contact.locationDescription),
      submitLabel: pickString(contact.submitLabel, d.contact.submitLabel),
    },
    faq: {
      visible: pickBoolean(faq.visible, d.faq.visible),
      heading: pickString(faq.heading, d.faq.heading),
      subtitle: pickString(faq.subtitle, d.faq.subtitle),
      items: faqItems.length > 0 ? faqItems : d.faq.items,
    },
    footer: {
      visible: pickBoolean(footer.visible, d.footer.visible),
      copyrightText: pickString(footer.copyrightText, d.footer.copyrightText),
      locationText: pickString(footer.locationText, d.footer.locationText),
      contactEmail: pickString(footer.contactEmail, d.footer.contactEmail),
      socialLinks: {
        linkedinUrl: pickSafeUrl(socialLinks.linkedinUrl, d.footer.socialLinks.linkedinUrl, false),
        xUrl: pickSafeUrl(socialLinks.xUrl, d.footer.socialLinks.xUrl, false),
        tiktokUrl: pickSafeUrl(socialLinks.tiktokUrl, d.footer.socialLinks.tiktokUrl, false),
      },
    },
  };
}
