import { z } from 'zod';
import { ORGANIZATION_TYPES } from './constants';

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(1, 'Please enter your full name.').optional(),
    full_name: z.string().trim().min(1, 'Please enter your full name.').optional(),
    email: z.string().trim().email('Please enter a valid email address.'),
    password: z.string().min(6, 'Password must be at least 6 characters long.'),
    confirmPassword: z.string().optional(),
    confirm_password: z.string().optional(),
    role: z.enum(['ATTENDEE', 'ORGANIZER', 'SPONSOR', 'attendee', 'organizer', 'sponsor']).default('ATTENDEE'),
    phone: z.string().trim().optional(),
    bio: z.string().trim().optional(),
    applicantType: z.enum(['Individual Organizer', 'Organization / Institution']).default('Individual Organizer'),
    applicant_type: z.string().trim().optional(),
    personalIntroduction: z.string().trim().optional(),
    personal_introduction: z.string().trim().optional(),
    organization: z.string().trim().optional(),
    organization_name: z.string().trim().optional(),
    organizationType: z.string().trim().optional(),
    organization_type: z.string().trim().optional(),
    applicantPosition: z.string().trim().optional(),
    applicant_position: z.string().trim().optional(),
    position: z.string().trim().optional(),
    organizationDescription: z.string().trim().optional(),
    organization_description: z.string().trim().optional(),
    organizationWebsite: z.string().trim().optional(),
    organization_website: z.string().trim().optional(),
    website: z.string().trim().optional(),
    organizationLogo: z.string().trim().optional(),
    organization_logo: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    const name = data.fullName || data.full_name;
    if (!name || name.trim().length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Please enter your full name.', path: ['fullName'] });
    }

    const confirm = data.confirmPassword || data.confirm_password;
    if (confirm && confirm !== data.password) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Passwords do not match. Please re-enter.', path: ['confirmPassword'] });
    }

    if ((data.role || '').toUpperCase() === 'ORGANIZER') {
      if (!data.phone || data.phone.trim().length === 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Phone number is required.', path: ['phone'] });
      } else if (!/^0\d{9}$/.test(data.phone.replace(/[\s-]/g, ''))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Phone number must be exactly 10 digits starting with 0 (e.g., 0912345678).',
          path: ['phone'],
        });
      }

      if (data.role !== 'ORGANIZER' && data.phone && data.phone.trim().length > 0 && !/^0\d{9}$/.test(data.phone.replace(/[\s-]/g, ''))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Phone number must be exactly 10 digits starting with 0 (e.g., 0912345678).',
          path: ['phone'],
        });
      }

      const applicantType = data.applicantType || data.applicant_type || 'Individual Organizer';
      if (applicantType === 'Individual Organizer') {
        const intro = data.personalIntroduction || data.personal_introduction || data.bio;
        if (!intro || intro.trim().length === 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Short personal introduction is required.', path: ['personalIntroduction'] });
        }
      } else {
        const orgName = data.organization || data.organization_name;
        if (!orgName || orgName.trim().length === 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Organization name is required.', path: ['organization'] });
        }
        const orgType = data.organizationType || data.organization_type;
        if (!orgType || orgType.trim().length === 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Organization type is required.', path: ['organizationType'] });
        } else if (!ORGANIZATION_TYPES.includes(orgType as any)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Organization type must be one of: ${ORGANIZATION_TYPES.join(', ')}.`, path: ['organizationType'] });
        }
        const position = data.applicantPosition || data.applicant_position || data.position;
        if (!position || position.trim().length === 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Applicant's position or role is required.", path: ['applicantPosition'] });
        }
        const desc = data.organizationDescription || data.organization_description;
        if (!desc || desc.trim().length === 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Short organization description is required.', path: ['organizationDescription'] });
        }
      }
    }
  });

export const applyOrganizerSchema = z
  .object({
    applicantType: z.enum(['Individual Organizer', 'Organization / Institution']).default('Individual Organizer'),
    phone: z
      .string()
      .trim()
      .min(1, 'Phone number is required.')
      .regex(/^0\d{9}$/, 'Phone number must be exactly 10 digits starting with 0 (e.g., 0912345678).'),
    applyPassword: z.string().optional(),
    personalIntroduction: z.string().trim().optional(),
    organization: z.string().trim().optional(),
    organizationType: z.string().trim().optional(),
    applicantPosition: z.string().trim().optional(),
    organizationDescription: z.string().trim().optional(),
    organizationWebsite: z.string().trim().optional(),
    organizationLogo: z.string().trim().optional(),
    telegram: z.string().trim().optional(),
    xHandle: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.applicantType === 'Individual Organizer') {
      if (!data.personalIntroduction || data.personalIntroduction.trim().length === 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Short personal introduction is required.', path: ['personalIntroduction'] });
      }
      return;
    }
    if (!data.organization || data.organization.trim().length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Organization name is required.', path: ['organization'] });
    }
    if (!data.organizationType || data.organizationType.trim().length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Organization type is required.', path: ['organizationType'] });
    } else if (!ORGANIZATION_TYPES.includes(data.organizationType as any)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: `Organization type must be one of: ${ORGANIZATION_TYPES.join(', ')}.`, path: ['organizationType'] });
    }
    if (!data.applicantPosition || data.applicantPosition.trim().length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Applicant's position or role is required.", path: ['applicantPosition'] });
    }
    if (!data.organizationDescription || data.organizationDescription.trim().length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Short organization description is required.', path: ['organizationDescription'] });
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;
export type ApplyOrganizerInput = z.infer<typeof applyOrganizerSchema>;
