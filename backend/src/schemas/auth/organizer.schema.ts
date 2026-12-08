import { z } from 'zod';
import {
  normalizeApplicantType,
  validateOrganizerPhone,
  validateOrganizationFields,
} from './organizerFormalization';

export const applyOrganizerSchema = z
  .object({
    applicant_type: z.string().trim().optional(),
    applicantType: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    password: z.string().optional(),
    applyPassword: z.string().optional(),
    bio: z.string().trim().optional(),
    personal_introduction: z.string().trim().optional(),
    personalIntroduction: z.string().trim().optional(),
    organization: z.string().trim().optional(),
    organization_name: z.string().trim().optional(),
    organizationName: z.string().trim().optional(),
    organization_type: z.string().trim().optional(),
    organizationType: z.string().trim().optional(),
    applicant_position: z.string().trim().optional(),
    applicantPosition: z.string().trim().optional(),
    position: z.string().trim().optional(),
    organization_description: z.string().trim().optional(),
    organizationDescription: z.string().trim().optional(),
    organization_website: z.string().trim().optional(),
    organizationWebsite: z.string().trim().optional(),
    website: z.string().trim().optional(),
    organization_logo: z.string().trim().optional(),
    organizationLogo: z.string().trim().optional(),
    company_logo: z.string().trim().optional(),
    companyLogo: z.string().trim().optional(),
    logo_url: z.string().trim().optional(),
    avatar_url: z.string().trim().optional(),
    avatarUrl: z.string().trim().optional(),
    socials: z.record(z.string(), z.string()).optional(),
  })
  .transform((data) => {
    const orgName = (data.organization || data.organization_name || data.organizationName || '').trim();
    const normType = normalizeApplicantType(data.applicant_type || data.applicantType, orgName);
    const phone = (data.phone || '').trim();
    const password = data.password || data.applyPassword;
    const personalIntro = (data.personal_introduction || data.personalIntroduction || data.bio || '').trim();
    const orgType = (data.organization_type || data.organizationType || '').trim();
    const position = (data.applicant_position || data.applicantPosition || data.position || '').trim();
    const orgDesc = (data.organization_description || data.organizationDescription || data.bio || '').trim();
    const orgWebsite = (data.organization_website || data.organizationWebsite || data.website || '').trim();
    const orgLogo = (data.organization_logo || data.organizationLogo || '').trim();

    return {
      applicant_type: normType,
      applicantType: normType,
      phone,
      password,
      personal_introduction: personalIntro,
      personalIntroduction: personalIntro,
      organization: orgName,
      organizationName: orgName,
      organization_type: orgType,
      organizationType: orgType,
      applicant_position: position,
      applicantPosition: position,
      organization_description: orgDesc,
      organizationDescription: orgDesc,
      organization_website: orgWebsite || undefined,
      organizationWebsite: orgWebsite || undefined,
      organization_logo: orgLogo || undefined,
      organizationLogo: orgLogo || undefined,
      bio: normType === 'Individual Organizer' ? personalIntro : orgDesc,
      socials: data.socials || (orgWebsite ? { website: orgWebsite } : {}),
    };
  })
  .superRefine((data, ctx) => {
    validateOrganizerPhone(data.phone, ctx);
    if (data.applicant_type === 'Individual Organizer') {
      if (!data.personal_introduction) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Personal introduction is required for individual applicants.',
          path: ['personal_introduction'],
        });
      }
    } else {
      validateOrganizationFields(data, ctx, false);
    }
  });

export const adminRejectOrganizerSchema = z.object({
  reason: z.string().trim().min(1, 'Please provide a reason for rejecting the application.').optional(),
});

export const adminRequestOrganizerInfoSchema = z.object({
  notes: z.string().trim().min(1, 'Please specify the additional information requested from the applicant.'),
});

export const switchRoleSchema = z.object({
  targetRole: z.preprocess(
    (val) => (typeof val === 'string' ? val.toUpperCase() : val),
    z.enum(['ATTENDEE', 'ORGANIZER', 'EXHIBITOR'], {
      message: 'Target role must be ATTENDEE, ORGANIZER, or EXHIBITOR.',
    })
  ),
  password: z.string().optional(),
});

export const addExhibitorRoleSchema = z.object({
  companyName: z.string().trim().min(1, 'Company / Organization name is required.'),
  industryCategory: z.string().trim().min(1, 'Industry category is required.'),
  companyPhone: z.string().trim().optional(),
  companyWebsite: z
    .string()
    .trim()
    .url('Please provide a valid company website URL.')
    .or(z.literal(''))
    .optional(),
  exhibitorDescription: z.string().trim().optional(),
  password: z.string().optional(),
  companyLogo: z.string().trim().optional(),
  logoUrl: z.string().trim().optional(),
  avatar_url: z.string().trim().optional(),
});
