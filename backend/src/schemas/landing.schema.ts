import { z } from 'zod';
import { emailSchema, paginationQuerySchema, uuidSchema } from './common.schema';

const safeText = (maxLength: number, label = 'Field') =>
  z.string().trim().min(1, `${label} is required.`).max(maxLength, `${label} must be at most ${maxLength} characters.`);

function hasSafeCharacters(value: string): boolean {
  return !/[\s\\\x00-\x1f\x7f]/.test(value);
}

function hasUniqueIds<T extends { id: string }>(items: T[]): boolean {
  const seen = new Set<string>();
  for (const item of items) {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
  }
  return true;
}

/**
 * Allows single-slash relative paths (/register), fragment anchors (#contact),
 * and HTTPS URLs. Explicitly rejects backslashes, ASCII control characters,
 * unsafe protocols (e.g. javascript:, data:, vbscript:), and protocol-relative URLs (//evil.com).
 */
export function isSafeDestinationUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || !hasSafeCharacters(value)) return false;
  if (value.startsWith('//')) return false;
  if (value.startsWith('/')) return true;
  if (value.startsWith('#')) return /^#[A-Za-z0-9_-]+$/.test(value);

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Allows single-slash local asset paths (/hero-bg.webp) or HTTPS image URLs.
 * Explicitly rejects backslashes and ASCII control characters.
 */
export function isSafeImageUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || !hasSafeCharacters(value)) return false;
  if (value.startsWith('//')) return false;
  if (value.startsWith('/')) return true;

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const safeDestinationUrlSchema = z
  .string()
  .trim()
  .min(1, 'Destination URL is required.')
  .max(500, 'Destination URL must be at most 500 characters.')
  .refine(isSafeDestinationUrl, {
    message: 'URL must be a relative path (/...), an anchor (#section), or an HTTPS URL.',
  });

const safeImageUrlSchema = z
  .string()
  .trim()
  .min(1, 'Image URL is required.')
  .max(1000, 'Image URL must be at most 1000 characters.')
  .refine(isSafeImageUrl, {
    message: 'Image URL must be a relative asset path (/...) or an HTTPS URL.',
  });

const landingLinkSchema = z.object({
  label: safeText(100, 'Button label'),
  url: safeDestinationUrlSchema,
});

const roleSpotlightItemSchema = z.object({
  visible: z.boolean(),
  badgeLabel: safeText(80, 'Role badge label'),
  title: safeText(160, 'Role title'),
  description: safeText(1500, 'Role description'),
  imageUrl: safeImageUrlSchema,
  imageAlt: safeText(200, 'Role image alt text'),
  ctas: z.array(landingLinkSchema).min(1, 'At least one CTA is required.').max(4),
});

export const landingPageContentSchema = z.object({
  schemaVersion: z.literal(1),
  hero: z.object({
    visible: z.boolean(),
    backgroundImageUrl: safeImageUrlSchema,
    backgroundImageAlt: safeText(200, 'Hero background alt text'),
    headingLead: safeText(200, 'Hero heading lead'),
    headingHighlight: safeText(200, 'Hero heading highlight'),
    description: safeText(1200, 'Hero description'),
    primaryCta: landingLinkSchema,
    sponsorPrompt: safeText(200, 'Sponsor prompt'),
    sponsorCta: landingLinkSchema,
    exhibitorPrompt: safeText(200, 'Exhibitor prompt'),
    exhibitorCta: landingLinkSchema,
  }),
  trustedBy: z.object({
    visible: z.boolean(),
    heading: safeText(120, 'Trusted By heading'),
    slides: z
      .array(
        z.object({
          id: safeText(80, 'Slide ID'),
          posterUrl: safeImageUrlSchema,
          title: safeText(200, 'Slide title'),
          description: safeText(600, 'Slide description'),
        })
      )
      .min(1, 'At least one Trusted By slide is required.')
      .max(12)
      .refine(hasUniqueIds, { message: 'Trusted By slide IDs must be unique.' }),
  }),
  selectedEvents: z.object({
    visible: z.boolean(),
    heading: safeText(160, 'Selected Events heading'),
    subtitle: safeText(500, 'Selected Events subtitle'),
    viewPhotoLabel: safeText(60, 'View Photo label'),
    items: z
      .array(
        z.object({
          id: safeText(80, 'Selected event ID'),
          imageUrl: safeImageUrlSchema,
          images: z.array(safeImageUrlSchema).min(1).max(10),
          category: safeText(100, 'Event category'),
          title: safeText(140, 'Event title'),
          description: safeText(500, 'Event description'),
          imagePosition: z
            .string()
            .trim()
            .max(60)
            .regex(/^[a-zA-Z0-9_\-[\]/:% ]*$/, 'Invalid image position class.')
            .optional(),
        })
      )
      .min(1, 'At least one selected event is required.')
      .max(12)
      .refine(hasUniqueIds, { message: 'Selected event IDs must be unique.' }),
  }),
  roleSpotlight: z.object({
    visible: z.boolean(),
    badgeText: safeText(80, 'Role spotlight badge'),
    heading: safeText(160, 'Role spotlight heading'),
    subtitle: safeText(500, 'Role spotlight subtitle'),
    roles: z.object({
      attendees: roleSpotlightItemSchema,
      organizers: roleSpotlightItemSchema,
      sponsors: roleSpotlightItemSchema,
      exhibitors: roleSpotlightItemSchema,
    }),
  }),
  howItWorks: z.object({
    visible: z.boolean(),
    heading: safeText(160, 'How It Works heading'),
    subtitle: safeText(500, 'How It Works subtitle'),
    steps: z
      .array(
        z.object({
          step: safeText(10, 'Step number'),
          title: safeText(100, 'Step title'),
          subtitle: safeText(120, 'Step subtitle'),
          description: safeText(500, 'Step description'),
          screenHeader: safeText(120, 'Screen header'),
          badgeText: safeText(80, 'Step badge text'),
        })
      )
      .min(1)
      .max(6),
  }),
  simulator: z.object({
    visible: z.boolean(),
    heading: safeText(160, 'Simulator heading'),
    subtitle: safeText(400, 'Simulator subtitle'),
    namePlaceholder: safeText(100, 'Name placeholder'),
    rolePlaceholder: safeText(100, 'Role placeholder'),
    buttonLabel: safeText(60, 'Simulate button label'),
    simulatingLabel: safeText(60, 'Simulating label'),
    readyTitle: safeText(120, 'Simulator ready title'),
    readyDescription: safeText(400, 'Simulator ready description'),
    sampleEventName: safeText(160, 'Sample event name'),
    sampleEventDate: safeText(120, 'Sample event date'),
    sampleEventVenue: safeText(160, 'Sample event venue'),
    badgeImageUrl: safeImageUrlSchema,
  }),
  exploreEvents: z.object({
    visible: z.boolean(),
    heading: safeText(160, 'Explore Events heading'),
    subtitle: safeText(500, 'Explore Events subtitle'),
    searchPlaceholder: safeText(120, 'Search placeholder'),
    emptyTitle: safeText(160, 'Empty state title'),
    emptyDescription: safeText(500, 'Empty state description'),
  }),
  contact: z.object({
    visible: z.boolean(),
    headingLead: safeText(140, 'Contact heading lead'),
    headingHighlight: safeText(140, 'Contact heading highlight'),
    subtitle: safeText(500, 'Contact subtitle'),
    cardTitle: safeText(120, 'Contact card title'),
    cardDescription: safeText(400, 'Contact card description'),
    emailLabel: safeText(100, 'Email label'),
    teamEmail: emailSchema,
    responseTitle: safeText(100, 'Response title'),
    responseDescription: safeText(250, 'Response description'),
    locationTitle: safeText(120, 'Location title'),
    locationDescription: safeText(250, 'Location description'),
    submitLabel: safeText(60, 'Submit button label'),
  }),
  faq: z.object({
    visible: z.boolean(),
    heading: safeText(160, 'FAQ heading'),
    subtitle: safeText(400, 'FAQ subtitle'),
    items: z
      .array(
        z.object({
          id: safeText(80, 'FAQ ID'),
          question: safeText(300, 'FAQ question'),
          answer: safeText(2000, 'FAQ answer'),
        })
      )
      .min(1, 'At least one FAQ item is required.')
      .max(30)
      .refine(hasUniqueIds, { message: 'FAQ item IDs must be unique.' }),
  }),
  footer: z.object({
    visible: z.boolean(),
    copyrightText: safeText(120, 'Copyright text'),
    locationText: safeText(200, 'Footer location text'),
    contactEmail: emailSchema,
    socialLinks: z.object({
      linkedinUrl: safeDestinationUrlSchema,
      xUrl: safeDestinationUrlSchema,
      tiktokUrl: safeDestinationUrlSchema,
    }),
  }),
});

const optionalExpectedUpdatedAt = z
  .string()
  .datetime({ offset: true, message: 'expectedUpdatedAt must be a valid ISO-8601 timestamp.' })
  .optional();

export const saveLandingDraftSchema = z.object({
  content: landingPageContentSchema,
  expectedUpdatedAt: optionalExpectedUpdatedAt,
});

export const publishLandingSchema = z
  .object({
    changeSummary: z.string().trim().max(500, 'Change summary must be at most 500 characters.').optional(),
    expectedUpdatedAt: optionalExpectedUpdatedAt,
  })
  .optional()
  .default({});

export const restoreOriginalLandingSchema = z
  .object({
    changeSummary: z.string().trim().max(500, 'Change summary must be at most 500 characters.').optional(),
    expectedUpdatedAt: optionalExpectedUpdatedAt,
  })
  .optional()
  .default({});

export const restoreVersionParamsSchema = z.object({
  versionId: uuidSchema,
});

export const restoreVersionBodySchema = z
  .object({
    expectedUpdatedAt: optionalExpectedUpdatedAt,
  })
  .optional()
  .default({});

export const landingVersionsQuerySchema = paginationQuerySchema;
