import { ReportOrganizationSectors } from '../../types';

const PLACEHOLDER_VALUES = new Set([
  '', 'n/a', 'na', 'none', 'nil', '-', '—', '--', '.', '..', 'unknown',
  'not applicable', 'not sure', 'no', 'nothing', 'null', 'undefined',
]);

const NON_ORGANIZATION_LABELS = new Set([
  'student', 'students', 'developer', 'software developer', 'software engineer',
  'web developer', 'full stack developer', 'frontend developer', 'backend developer',
  'engineer', 'programmer', 'coder', 'freelancer', 'freelance', 'self-employed',
  'self employed', 'independent', 'individual', 'personal', 'myself', 'me',
  'entrepreneur', 'founder', 'co-founder', 'cofounder', 'designer', 'ui/ux designer',
  'product designer', 'consultant', 'researcher', 'intern', 'graduate', 'unemployed',
  'job seeker', 'looking for job', 'looking for opportunities', 'private', 'other', 'test',
]);

export const MONTH_DAY_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: '2-digit',
  timeZone: 'Africa/Addis_Ababa',
});

export const DAY_KEY_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  timeZone: 'Africa/Addis_Ababa',
});

export function cleanValue(raw: unknown): string {
  if (raw === null || raw === undefined) return '';
  const trimmed = String(raw).trim();
  if (PLACEHOLDER_VALUES.has(trimmed.toLowerCase())) return '';
  return trimmed;
}

export function redactPII(text: string): string {
  if (!text) return '';
  return text
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[redacted-email]')
    .replace(/(?:\+?\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{3,4}/g, (m) =>
      m.replace(/\D/g, '').length >= 7 ? '[redacted-phone]' : m
    )
    .trim();
}

export function sanitizeReviewerLabel(name: string, isAnonymous: boolean, isVerifiedAttendee: boolean): string {
  if (isAnonymous) {
    return isVerifiedAttendee ? 'Verified Attendee (Anonymous)' : 'Registered Participant (Anonymous)';
  }
  const clean = (name || '').trim();
  if (!clean) {
    return isVerifiedAttendee ? 'Verified Attendee' : 'Registered Participant';
  }
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1][0].toUpperCase()}.`;
}

export function normalizeOrganizationKey(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[.,/]+/g, ' ')
    .replace(/\b(plc|inc|ltd|llc|corp|co)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isLikelyValidOrganization(raw: string): boolean {
  const cleaned = cleanValue(raw);
  if (!cleaned || cleaned.length <= 1) return false;
  const low = cleaned.toLowerCase().replace(/\s+/g, ' ').trim();
  if (NON_ORGANIZATION_LABELS.has(low)) return false;
  if (/^\d+$/.test(low)) return false;
  if (/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(low)) return false;
  return true;
}

export function categorizeOrganizationSector(name: string): keyof ReportOrganizationSectors {
  const low = name.toLowerCase();

  if (
    /\b(ministry|government|authority|commission|agency|bureau|municipality|office|administration|institute of public|parliament|council|embassy|public sector)\b/.test(low) ||
    /\.gov\b/.test(low)
  ) {
    return 'governmentAndPublic';
  }

  if (
    /\b(university|college|school|academy|polytechnic|institute of technology|research center|research institute|campus|faculty|department of|aau|astu|aastu|hilcoe)\b/.test(low) ||
    /\.edu\b/.test(low)
  ) {
    return 'academicAndResearch';
  }

  if (
    /\b(un|undp|unicef|unesco|usaid|giz|jica|ngo|foundation|society|association|nonprofit|non-profit|civil society|red cross|oxfam|mercy corps|chamber of commerce|network|alliance|community)\b/.test(low) ||
    /\.org\b/.test(low)
  ) {
    return 'developmentAndCivilSociety';
  }

  if (
    /\b(inc|ltd|llc|plc|s\.c|corp|company|technologies|tech|solutions|systems|software|labs|ventures|studio|studios|group|bank|telecom|ethio telecom|safaricom|fintech|consulting|enterprise|digital|media|holdings|hub|ai)\b/.test(low)
  ) {
    return 'privateSector';
  }

  return 'otherOrUnclassified';
}

export function formatAddisDateKey(rawDate?: string | Date): string {
  if (!rawDate) return '';
  const d = rawDate instanceof Date ? rawDate : new Date(rawDate);
  if (isNaN(d.getTime())) return '';
  return DAY_KEY_FORMATTER.format(d);
}

export function totalCheckInScanRecordsNote(scanCount: number, uniqueAttendees: number): string {
  const scans = Number(scanCount || 0);
  return scans === uniqueAttendees
    ? `${scans} scan record(s)`
    : `${scans} scan record(s) across ${uniqueAttendees} unique verified attendee(s)`;
}
