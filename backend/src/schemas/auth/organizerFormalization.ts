import { z } from 'zod';

export const ORGANIZER_APPLICANT_TYPES = [
  'Individual Organizer',
  'Organization / Institution',
] as const;

export const ORGANIZATION_TYPES = [
  'University / Educational Institution',
  'Company / Business',
  'Community / Student Club',
  'NGO',
  'Other',
] as const;

export function normalizeApplicantType(
  rawTypeInput?: string,
  hasOrgName?: string
): 'Individual Organizer' | 'Organization / Institution' {
  const rawType = (rawTypeInput || '').trim();
  const lower = rawType.toLowerCase();
  if (lower === 'individual' || lower === 'individual organizer') {
    return 'Individual Organizer';
  }
  if (
    lower === 'organization' ||
    lower === 'organization / institution' ||
    lower === 'institution'
  ) {
    return 'Organization / Institution';
  }
  if (!rawType && hasOrgName) {
    return 'Organization / Institution';
  }
  return 'Individual Organizer';
}

export function validateOrganizerPhone(phone: string | undefined, ctx: z.RefinementCtx) {
  if (!phone) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Phone number is required.',
      path: ['phone'],
    });
  } else if (!/^0\d{9}$/.test(phone.replace(/[\s-]/g, ''))) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Phone number must be exactly 10 digits starting with 0 (e.g., 0912345678).',
      path: ['phone'],
    });
  }
}

export function validateOrganizationFields(
  data: {
    organization?: string;
    organization_type?: string;
    applicant_position?: string;
    organization_description?: string;
  },
  ctx: z.RefinementCtx,
  requireMinLength: boolean
) {
  if (!data.organization || (requireMinLength && data.organization.length < 2)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Organization name is required.',
      path: ['organization'],
    });
  }
  if (!data.organization_type) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Organization type is required.',
      path: ['organization_type'],
    });
  } else if (!ORGANIZATION_TYPES.includes(data.organization_type as any)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: `Organization type must be one of: ${ORGANIZATION_TYPES.join(', ')}.`,
      path: ['organization_type'],
    });
  }
  if (!data.applicant_position || (requireMinLength && data.applicant_position.length < 2)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Applicant's position or role in the organization is required.",
      path: ['applicant_position'],
    });
  }
  if (!data.organization_description) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: requireMinLength
        ? 'Organization description is required (minimum 10 characters).'
        : 'Organization description is required.',
      path: ['organization_description'],
    });
  } else if (requireMinLength && data.organization_description.length < 10) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Organization description is required (minimum 10 characters).',
      path: ['organization_description'],
    });
  }
}
