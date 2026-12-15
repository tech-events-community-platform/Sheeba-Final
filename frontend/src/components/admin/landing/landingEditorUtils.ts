import type { LandingPageContent, SelectedEventItem } from '../../../types/landing';

export type LandingEditorSectionKey =
  | 'hero'
  | 'trustedBy'
  | 'selectedEvents'
  | 'roleSpotlight'
  | 'howItWorks'
  | 'simulator'
  | 'exploreEvents'
  | 'contact'
  | 'faq'
  | 'footer'
  | 'history';

export interface LandingSectionMeta {
  key: Exclude<LandingEditorSectionKey, 'history'>;
  label: string;
  description: string;
}

export const LANDING_SECTION_LIST: LandingSectionMeta[] = [
  { key: 'hero', label: 'Hero Banner', description: 'Main headline, background banner, and role entry CTAs' },
  { key: 'trustedBy', label: 'Trusted By', description: 'Institutional & summit milestone carousel slides' },
  { key: 'selectedEvents', label: 'Selected Events', description: 'Portfolio event cards, photos, and descriptions' },
  { key: 'roleSpotlight', label: 'Role Spotlight', description: 'Attendees, organizers, sponsors, and exhibitors panels' },
  { key: 'howItWorks', label: 'How It Works', description: 'Step-by-step platform workflow monitor cards' },
  { key: 'simulator', label: 'Ticket Simulator', description: 'Interactive pass & badge simulator labels and sample card' },
  { key: 'exploreEvents', label: 'Explore Events', description: 'Publicized community events section heading and empty state' },
  { key: 'contact', label: 'Contact Us', description: 'Contact card copy, team email, and support details' },
  { key: 'faq', label: 'FAQ', description: 'Frequently asked questions accordion items' },
  { key: 'footer', label: 'Footer', description: 'Copyright, location, contact email, and social links' },
];

export const LANDING_UPLOAD_ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const LANDING_UPLOAD_MAX_BYTES = 5 * 1024 * 1024;

export interface LandingImageUploaderFn {
  (file: File, options?: { allowPdf?: boolean; folder?: string }): Promise<string>;
}

function hasSafeUrlCharacters(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f || code === 0x5c || /\s/.test(value[i])) {
      return false;
    }
  }
  return true;
}

export async function processLandingImageFileUpload(
  file: File,
  uploader: LandingImageUploaderFn
): Promise<string> {
  const mime = file.type.toLowerCase();
  if (!(LANDING_UPLOAD_ALLOWED_MIME_TYPES as readonly string[]).includes(mime)) {
    throw new Error('Unsupported format. Allowed landing image formats are JPG, JPEG, PNG, and WebP.');
  }

  if (file.size > LANDING_UPLOAD_MAX_BYTES) {
    throw new Error('Image exceeds maximum 5MB file size limit for landing assets.');
  }

  const returnedUrl = await uploader(file, {
    allowPdf: false,
    folder: 'sheeba_landing_assets',
  });

  if (!returnedUrl || returnedUrl.trim().toLowerCase().startsWith('data:')) {
    throw new Error(
      'Upload rejected: Cloudinary did not return a hosted HTTPS URL. Local data URLs cannot be saved.'
    );
  }

  if (!isSafeLandingImageUrl(returnedUrl)) {
    throw new Error('Upload rejected: Returned URL failed landing image security validation.');
  }

  return returnedUrl.trim();
}

/**
 * Matches backend isSafeDestinationUrl: relative (/path), fragment (#anchor), or HTTPS URL.
 */
export function isSafeDestinationUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.length > 500 || !hasSafeUrlCharacters(value)) return false;
  if (value.startsWith('//')) return false;
  if (value.startsWith('/')) return true;
  if (value.startsWith('#')) return /^#[A-Za-z0-9_-]+$/.test(value);

  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Matches backend isSafeImageUrl: relative asset path (/img.webp) or HTTPS URL.
 * Rejects data:image URLs, backslashes, control characters, and protocol-relative URLs.
 */
export function isSafeLandingImageUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.length > 1000 || !hasSafeUrlCharacters(value)) return false;
  if (value.startsWith('//') || value.toLowerCase().startsWith('data:')) return false;
  if (value.startsWith('/')) return true;

  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidEmailAddress(raw: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
}

export function moveArrayItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const nextIndex = index + direction;
  if (index < 0 || index >= items.length || nextIndex < 0 || nextIndex >= items.length) {
    return items;
  }
  const copy = [...items];
  const [moved] = copy.splice(index, 1);
  copy.splice(nextIndex, 0, moved);
  return copy;
}

export function createUniqueId(prefix: string, existingIds: string[]): string {
  const used = new Set(existingIds.map((id) => id.trim()));
  let counter = existingIds.length + 1;
  let candidate = `${prefix}-${counter}`;
  while (used.has(candidate)) {
    counter += 1;
    candidate = `${prefix}-${counter}`;
  }
  return candidate;
}

function checkText(errors: string[], value: string, max: number, label: string) {
  const trimmed = value.trim();
  if (!trimmed) {
    errors.push(`${label} is required.`);
  } else if (trimmed.length > max) {
    errors.push(`${label} must be at most ${max} characters.`);
  }
}

function checkDestinationUrl(errors: string[], url: string, label: string) {
  if (!isSafeDestinationUrl(url)) {
    errors.push(`${label} must be a valid /relative path, #anchor, or HTTPS URL without spaces or backslashes.`);
  }
}

function checkImageUrl(errors: string[], url: string, label: string) {
  if (!isSafeLandingImageUrl(url)) {
    errors.push(`${label} must be a valid /asset path or HTTPS URL (data: URLs are not allowed).`);
  }
}

function checkUniqueIds(errors: string[], items: Array<{ id: string }>, groupLabel: string) {
  const seen = new Set<string>();
  for (const item of items) {
    const id = item.id.trim();
    if (!id) {
      errors.push(`${groupLabel} items must each have a non-empty ID.`);
      return;
    }
    if (seen.has(id)) {
      errors.push(`${groupLabel} IDs must be unique (duplicate "${id}").`);
      return;
    }
    seen.add(id);
  }
}

/**
 * Validates a single SelectedEventItem in isolation (e.g. inside the Add/Edit modal),
 * enforcing field limits, safe image URLs, and ID uniqueness against sibling items.
 */
export function validateSelectedEventItem(
  item: SelectedEventItem,
  existingItems: SelectedEventItem[],
  editingIndex: number | null = null
): string[] {
  const errors: string[] = [];
  const trimmedId = item.id.trim();

  checkText(errors, item.id, 80, 'Unique ID');
  const duplicateFound = existingItems.some(
    (other, idx) => idx !== editingIndex && other.id.trim() === trimmedId
  );
  if (trimmedId && duplicateFound) {
    errors.push(`Selected event IDs must be unique (duplicate "${trimmedId}").`);
  }

  checkText(errors, item.category, 100, 'Category label');
  checkText(errors, item.title, 140, 'Event title');
  checkText(errors, item.description, 500, 'Description');
  checkImageUrl(errors, item.imageUrl, 'Main cover image');

  if (item.imagePosition && item.imagePosition.trim().length > 60) {
    errors.push('Image position class must be at most 60 characters.');
  } else if (
    item.imagePosition &&
    !/^[a-zA-Z0-9_\-[\]/:% ]*$/.test(item.imagePosition.trim())
  ) {
    errors.push('Image position contains invalid characters.');
  }

  if (item.images.length < 1 || item.images.length > 10) {
    errors.push('Gallery must contain between 1 and 10 images.');
  }
  item.images.forEach((img, idx) => {
    checkImageUrl(errors, img, `Gallery image ${idx + 1}`);
  });

  return errors;
}

/**
 * Mirrors backend landingPageContentSchema rules for immediate client feedback.
 */
export function validateLandingContentDraft(content: LandingPageContent): string[] {
  const errors: string[] = [];

  // Hero
  checkImageUrl(errors, content.hero.backgroundImageUrl, 'Hero background image');
  checkText(errors, content.hero.backgroundImageAlt, 200, 'Hero background alt text');
  checkText(errors, content.hero.headingLead, 200, 'Hero heading lead');
  checkText(errors, content.hero.headingHighlight, 200, 'Hero heading highlight');
  checkText(errors, content.hero.description, 1200, 'Hero description');
  checkText(errors, content.hero.primaryCta.label, 100, 'Hero primary button label');
  checkDestinationUrl(errors, content.hero.primaryCta.url, 'Hero primary button URL');
  checkText(errors, content.hero.sponsorPrompt, 200, 'Hero sponsor prompt');
  checkText(errors, content.hero.sponsorCta.label, 100, 'Hero sponsor CTA label');
  checkDestinationUrl(errors, content.hero.sponsorCta.url, 'Hero sponsor CTA URL');
  checkText(errors, content.hero.exhibitorPrompt, 200, 'Hero exhibitor prompt');
  checkText(errors, content.hero.exhibitorCta.label, 100, 'Hero exhibitor CTA label');
  checkDestinationUrl(errors, content.hero.exhibitorCta.url, 'Hero exhibitor CTA URL');

  // Trusted By
  checkText(errors, content.trustedBy.heading, 120, 'Trusted By heading');
  if (content.trustedBy.slides.length < 1 || content.trustedBy.slides.length > 12) {
    errors.push('Trusted By must have between 1 and 12 slides.');
  }
  checkUniqueIds(errors, content.trustedBy.slides, 'Trusted By slide');
  content.trustedBy.slides.forEach((slide, i) => {
    checkText(errors, slide.id, 80, `Trusted By slide ${i + 1} ID`);
    checkImageUrl(errors, slide.posterUrl, `Trusted By slide ${i + 1} poster`);
    checkText(errors, slide.title, 200, `Trusted By slide ${i + 1} title`);
    checkText(errors, slide.description, 600, `Trusted By slide ${i + 1} description`);
  });

  // Selected Events
  checkText(errors, content.selectedEvents.heading, 160, 'Selected Events heading');
  checkText(errors, content.selectedEvents.subtitle, 500, 'Selected Events subtitle');
  checkText(errors, content.selectedEvents.viewPhotoLabel, 60, 'View photo label');
  if (content.selectedEvents.items.length < 1 || content.selectedEvents.items.length > 12) {
    errors.push('Selected Events must have between 1 and 12 items.');
  }
  checkUniqueIds(errors, content.selectedEvents.items, 'Selected event');
  content.selectedEvents.items.forEach((item, i) => {
    checkText(errors, item.id, 80, `Selected event ${i + 1} ID`);
    checkImageUrl(errors, item.imageUrl, `Selected event ${i + 1} cover image`);
    if (item.images.length < 1 || item.images.length > 10) {
      errors.push(`Selected event ${i + 1} must have between 1 and 10 gallery images.`);
    }
    item.images.forEach((img, j) => {
      checkImageUrl(errors, img, `Selected event ${i + 1} gallery image ${j + 1}`);
    });
    checkText(errors, item.category, 100, `Selected event ${i + 1} category`);
    checkText(errors, item.title, 140, `Selected event ${i + 1} title`);
    checkText(errors, item.description, 500, `Selected event ${i + 1} description`);
    if (item.imagePosition && !/^[a-zA-Z0-9_\-[\]/:% ]*$/.test(item.imagePosition.trim())) {
      errors.push(`Selected event ${i + 1} image position contains invalid characters.`);
    }
  });

  // Role Spotlight
  checkText(errors, content.roleSpotlight.badgeText, 80, 'Role Spotlight badge');
  checkText(errors, content.roleSpotlight.heading, 160, 'Role Spotlight heading');
  checkText(errors, content.roleSpotlight.subtitle, 500, 'Role Spotlight subtitle');
  (['attendees', 'organizers', 'sponsors', 'exhibitors'] as const).forEach((roleKey) => {
    const role = content.roleSpotlight.roles[roleKey];
    checkText(errors, role.badgeLabel, 80, `${roleKey} badge label`);
    checkText(errors, role.title, 160, `${roleKey} title`);
    checkText(errors, role.description, 1500, `${roleKey} description`);
    checkImageUrl(errors, role.imageUrl, `${roleKey} image`);
    checkText(errors, role.imageAlt, 200, `${roleKey} image alt text`);
    if (role.ctas.length < 1 || role.ctas.length > 4) {
      errors.push(`${roleKey} must have between 1 and 4 CTAs.`);
    }
    role.ctas.forEach((cta, idx) => {
      checkText(errors, cta.label, 100, `${roleKey} CTA ${idx + 1} label`);
      checkDestinationUrl(errors, cta.url, `${roleKey} CTA ${idx + 1} URL`);
    });
  });

  // How It Works
  checkText(errors, content.howItWorks.heading, 160, 'How It Works heading');
  checkText(errors, content.howItWorks.subtitle, 500, 'How It Works subtitle');
  if (content.howItWorks.steps.length < 1 || content.howItWorks.steps.length > 6) {
    errors.push('How It Works must have between 1 and 6 steps.');
  }
  content.howItWorks.steps.forEach((step, i) => {
    checkText(errors, step.step, 10, `Step ${i + 1} number`);
    checkText(errors, step.title, 100, `Step ${i + 1} title`);
    checkText(errors, step.subtitle, 120, `Step ${i + 1} subtitle`);
    checkText(errors, step.description, 500, `Step ${i + 1} description`);
    checkText(errors, step.screenHeader, 120, `Step ${i + 1} screen header`);
    checkText(errors, step.badgeText, 80, `Step ${i + 1} badge text`);
  });

  // Simulator
  checkText(errors, content.simulator.heading, 160, 'Simulator heading');
  checkText(errors, content.simulator.subtitle, 400, 'Simulator subtitle');
  checkText(errors, content.simulator.namePlaceholder, 100, 'Simulator name placeholder');
  checkText(errors, content.simulator.rolePlaceholder, 100, 'Simulator role placeholder');
  checkText(errors, content.simulator.buttonLabel, 60, 'Simulator button label');
  checkText(errors, content.simulator.simulatingLabel, 60, 'Simulator simulating label');
  checkText(errors, content.simulator.readyTitle, 120, 'Simulator ready title');
  checkText(errors, content.simulator.readyDescription, 400, 'Simulator ready description');
  checkText(errors, content.simulator.sampleEventName, 160, 'Simulator sample event name');
  checkText(errors, content.simulator.sampleEventDate, 120, 'Simulator sample event date');
  checkText(errors, content.simulator.sampleEventVenue, 160, 'Simulator sample event venue');
  checkImageUrl(errors, content.simulator.badgeImageUrl, 'Simulator badge image');

  // Explore Events
  checkText(errors, content.exploreEvents.heading, 160, 'Explore Events heading');
  checkText(errors, content.exploreEvents.subtitle, 500, 'Explore Events subtitle');
  checkText(errors, content.exploreEvents.searchPlaceholder, 120, 'Explore Events search placeholder');
  checkText(errors, content.exploreEvents.emptyTitle, 160, 'Explore Events empty title');
  checkText(errors, content.exploreEvents.emptyDescription, 500, 'Explore Events empty description');

  // Contact
  checkText(errors, content.contact.headingLead, 140, 'Contact heading lead');
  checkText(errors, content.contact.headingHighlight, 140, 'Contact heading highlight');
  checkText(errors, content.contact.subtitle, 500, 'Contact subtitle');
  checkText(errors, content.contact.cardTitle, 120, 'Contact card title');
  checkText(errors, content.contact.cardDescription, 400, 'Contact card description');
  checkText(errors, content.contact.emailLabel, 100, 'Contact email label');
  if (!isValidEmailAddress(content.contact.teamEmail)) {
    errors.push('Contact team email must be a valid email address.');
  }
  checkText(errors, content.contact.responseTitle, 100, 'Contact response title');
  checkText(errors, content.contact.responseDescription, 250, 'Contact response description');
  checkText(errors, content.contact.locationTitle, 120, 'Contact location title');
  checkText(errors, content.contact.locationDescription, 250, 'Contact location description');
  checkText(errors, content.contact.submitLabel, 60, 'Contact submit button label');

  // FAQ
  checkText(errors, content.faq.heading, 160, 'FAQ heading');
  checkText(errors, content.faq.subtitle, 400, 'FAQ subtitle');
  if (content.faq.items.length < 1 || content.faq.items.length > 30) {
    errors.push('FAQ must have between 1 and 30 items.');
  }
  checkUniqueIds(errors, content.faq.items, 'FAQ');
  content.faq.items.forEach((item, i) => {
    checkText(errors, item.id, 80, `FAQ ${i + 1} ID`);
    checkText(errors, item.question, 300, `FAQ ${i + 1} question`);
    checkText(errors, item.answer, 2000, `FAQ ${i + 1} answer`);
  });

  // Footer
  checkText(errors, content.footer.copyrightText, 120, 'Footer copyright text');
  checkText(errors, content.footer.locationText, 200, 'Footer location text');
  if (!isValidEmailAddress(content.footer.contactEmail)) {
    errors.push('Footer contact email must be a valid email address.');
  }
  checkDestinationUrl(errors, content.footer.socialLinks.linkedinUrl, 'Footer LinkedIn URL');
  checkDestinationUrl(errors, content.footer.socialLinks.xUrl, 'Footer X URL');
  checkDestinationUrl(errors, content.footer.socialLinks.tiktokUrl, 'Footer TikTok URL');

  return errors;
}

export function extractApiErrorMessage(err: unknown, fallback = 'Operation failed.'): string {
  if (!err || typeof err !== 'object') return fallback;
  const record = err as {
    message?: string;
    data?: { error?: string; message?: string; details?: Array<{ message?: string }> };
  };
  const detailMsg = record.data?.details?.[0]?.message;
  if (detailMsg) return `${record.message || fallback} (${detailMsg})`;
  return record.message || record.data?.message || record.data?.error || fallback;
}

export function isStaleDraftConflictError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const record = err as { status?: number; code?: string; data?: { code?: string } };
  return (
    record.status === 409 ||
    record.code === 'CONFLICT_STALE_DRAFT' ||
    record.data?.code === 'CONFLICT_STALE_DRAFT'
  );
}
