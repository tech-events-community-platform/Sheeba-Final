import { z } from 'zod';
import {
  normalizeApplicantType,
  validateOrganizerPhone,
  validateOrganizationFields,
} from './organizerFormalization';

export const registerSchema = z
  .object({
    full_name: z.string().trim().min(1, 'Full name is required.').optional(),
    fullName: z.string().trim().min(1, 'Full name is required.').optional(),
    email: z.string().trim().email('Please provide a valid email address.'),
    password: z.string().min(6, 'Password must be at least 6 characters long.'),
    confirm_password: z.string().optional(),
    confirmPassword: z.string().optional(),
    role: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    bio: z.string().trim().optional(),
    industry_category: z.string().trim().optional(),
    industryCategory: z.string().trim().optional(),
    applicant_type: z.string().trim().optional(),
    applicantType: z.string().trim().optional(),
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
    const personalIntro = (data.personal_introduction || data.personalIntroduction || data.bio || '').trim();
    const orgType = (data.organization_type || data.organizationType || '').trim();
    const position = (data.applicant_position || data.applicantPosition || data.position || '').trim();
    const orgDesc = (data.organization_description || data.organizationDescription || data.bio || '').trim();
    const orgWebsite = (data.organization_website || data.organizationWebsite || data.website || '').trim();
    const orgLogo = (
      data.organization_logo ||
      data.organizationLogo ||
      data.company_logo ||
      data.companyLogo ||
      data.logo_url ||
      data.avatar_url ||
      data.avatarUrl ||
      ''
    ).trim();

    return {
      full_name: (data.full_name || data.fullName || '').trim(),
      email: data.email.toLowerCase().trim(),
      password: data.password,
      confirm_password: data.confirm_password || data.confirmPassword,
      role: data.role ? data.role.toUpperCase().trim() : 'ATTENDEE',
      phone: data.phone?.trim(),
      bio: normType === 'Individual Organizer' ? personalIntro : (orgDesc || data.bio?.trim()),
      applicant_type: normType,
      applicantType: normType,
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
      company_logo: orgLogo || undefined,
      companyLogo: orgLogo || undefined,
      avatar_url: orgLogo || undefined,
      avatarUrl: orgLogo || undefined,
      industry_category: (data.industry_category || data.industryCategory || '').trim() || undefined,
      industryCategory: (data.industry_category || data.industryCategory || '').trim() || undefined,
      socials: data.socials || (orgWebsite ? { website: orgWebsite } : {}),
    };
  })
  .superRefine((data, ctx) => {
    if (!data.full_name) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Full name is required.', path: ['full_name'] });
    }
    if (data.confirm_password && data.confirm_password !== data.password) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Passwords do not match.', path: ['confirm_password'] });
    }
    if (data.role) {
      const norm = data.role.toLowerCase();
      if (norm === 'admin') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Administrator accounts cannot be created via public registration.',
          path: ['role'],
        });
      } else if (!['attendee', 'organizer', 'sponsor', 'exhibitor'].includes(norm)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Role must be ATTENDEE, ORGANIZER, SPONSOR, or EXHIBITOR.',
          path: ['role'],
        });
      }

      if (norm === 'organizer') {
        validateOrganizerPhone(data.phone, ctx);
        if (data.applicant_type === 'Individual Organizer') {
          if (!data.personal_introduction || data.personal_introduction.length < 10) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: 'Personal introduction is required (minimum 10 characters).',
              path: ['personal_introduction'],
            });
          }
        } else {
          validateOrganizationFields(data, ctx, true);
        }
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().optional(),
  role: z.enum(['attendee', 'organizer', 'sponsor', 'exhibitor', 'ATTENDEE', 'ORGANIZER', 'SPONSOR', 'EXHIBITOR']).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
});

export const verifyRegistrationOtpSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  otp: z.string().trim().regex(/^\d{6}$/, 'Please provide a valid 6-digit verification code.'),
});

export const resendRegistrationOtpSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
});

export const verifyForgotPasswordOtpSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  otp: z.string().trim().regex(/^\d{6}$/, 'Please provide a valid 6-digit verification code.'),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().optional(),
    email: z.string().trim().email('Please provide a valid email address.').optional(),
    otp: z.string().trim().regex(/^\d{6}$/, 'Please provide a valid 6-digit verification code.').optional(),
    newPassword: z.string().min(6, 'Password must be at least 6 characters long.'),
  })
  .superRefine((data, ctx) => {
    const hasToken = Boolean(data.token && data.token.length > 0);
    const hasOtp = Boolean(data.email && data.otp && data.otp.length > 0);
    if (!hasToken && !hasOtp) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Either reset token or email with OTP verification code is required.',
        path: ['token'],
      });
    }
  });

export const googleAuthSchema = z.object({
  credential: z.string().trim().min(1, 'Google credential token is required.'),
  role: z.preprocess(
    (val) => (typeof val === 'string' ? val.toUpperCase() : val),
    z.enum(['ATTENDEE', 'ORGANIZER']).optional()
  ),
  mode: z.preprocess(
    (val) => (val === 'signup' ? 'register' : val),
    z.enum(['login', 'register']).default('login')
  ),
});
