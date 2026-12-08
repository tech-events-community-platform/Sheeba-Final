import { z } from 'zod';

export const SPONSORSHIP_OBJECTIVES = [
  'Brand awareness',
  'Talent recruitment',
  'Startup discovery',
  'Community impact',
  'Product promotion',
  'Networking and partnerships',
] as const;

export const TARGET_AUDIENCES = [
  'University students',
  'Software developers',
  'Entrepreneurs and startup founders',
  'Researchers',
  'Technology professionals',
  'Business owners',
] as const;

export const PREFERRED_EVENT_CATEGORIES = [
  'Hackathons',
  'Workshops',
  'Tech conferences',
  'Career fairs',
  'Startup competitions',
  'Training programs',
  'Innovation events',
] as const;

export const PREDEFINED_SKILLS_INTERESTS = [
  'AI',
  'Software engineering',
  'Python',
  'Cloud computing',
  'Cybersecurity',
  'Data science',
  'Entrepreneurship',
] as const;

export const sponsorRegisterSchema = z
  .object({
    full_name: z.string().trim().min(1, 'Full name is required.').optional(),
    fullName: z.string().trim().min(1, 'Full name is required.').optional(),
    email: z.string().trim().email('Please provide a valid corporate email address.'),
    password: z.string().min(6, 'Password must be at least 6 characters long.'),
    company_name: z.string().trim().min(1, 'Company name is required.').optional(),
    companyName: z.string().trim().min(1, 'Company name is required.').optional(),
    industry_category: z.string().trim().min(1, 'Industry category is required.').optional(),
    industryCategory: z.string().trim().min(1, 'Industry category is required.').optional(),
    company_phone: z.string().trim().min(1, 'Company phone is required.').optional(),
    companyPhone: z.string().trim().min(1, 'Company phone is required.').optional(),
    company_website: z
      .string()
      .trim()
      .url('Please provide a valid company website URL.')
      .or(z.literal(''))
      .optional(),
    companyWebsite: z
      .string()
      .trim()
      .url('Please provide a valid company website URL.')
      .or(z.literal(''))
      .optional(),
    company_description: z.string().trim().min(1, 'Company description is required.').optional(),
    companyDescription: z.string().trim().min(1, 'Company description is required.').optional(),
    company_logo: z.string().trim().url('Please provide a valid company logo URL.').or(z.literal('')).optional(),
    companyLogo: z.string().trim().url('Please provide a valid company logo URL.').or(z.literal('')).optional(),
    sponsorship_objectives: z.array(z.string().trim().min(1)).optional(),
    sponsorshipObjectives: z.array(z.string().trim().min(1)).optional(),
    target_audience: z.array(z.string().trim().min(1)).optional(),
    targetAudience: z.array(z.string().trim().min(1)).optional(),
    preferred_event_categories: z.array(z.string().trim().min(1)).optional(),
    preferredEventCategories: z.array(z.string().trim().min(1)).optional(),
    skills_and_interests: z.array(z.string().trim().min(1).max(50, 'Skill/interest tag cannot exceed 50 characters.')).optional(),
    skillsAndInterests: z.array(z.string().trim().min(1).max(50, 'Skill/interest tag cannot exceed 50 characters.')).optional(),
    preferred_locations: z.array(z.string().trim().min(1).max(100)).optional(),
    preferredLocations: z.array(z.string().trim().min(1).max(100)).optional(),
    budget_range: z.coerce.number().positive('Budget range must be greater than 0.').optional().nullable(),
    budgetRange: z.coerce.number().positive('Budget range must be greater than 0.').optional().nullable(),
    preferred_benefits: z.array(z.string().trim().min(1).max(100)).optional(),
    preferredBenefits: z.array(z.string().trim().min(1).max(100)).optional(),
    additional_preferences: z.record(z.string(), z.any()).optional(),
    additionalPreferences: z.record(z.string(), z.any()).optional(),
  })
  .transform((data) => {
    const clean = (a?: string[], b?: string[]) => (a || b || []).map((v) => v.trim()).filter(Boolean);
    const budget = data.budget_range !== undefined ? data.budget_range : data.budgetRange;

    return {
      full_name: (data.full_name || data.fullName || '').trim(),
      email: data.email.toLowerCase().trim(),
      password: data.password,
      company_name: (data.company_name || data.companyName || '').trim(),
      industry_category: (data.industry_category || data.industryCategory || '').trim(),
      company_phone: (data.company_phone || data.companyPhone || '').trim(),
      company_website: (data.company_website || data.companyWebsite || '').trim() || undefined,
      company_description: (data.company_description || data.companyDescription || '').trim(),
      company_logo: (data.company_logo || data.companyLogo || '').trim() || undefined,
      sponsorship_objectives: clean(data.sponsorship_objectives, data.sponsorshipObjectives),
      target_audience: clean(data.target_audience, data.targetAudience),
      preferred_event_categories: clean(data.preferred_event_categories, data.preferredEventCategories),
      skills_and_interests: clean(data.skills_and_interests, data.skillsAndInterests),
      preferred_locations: clean(data.preferred_locations, data.preferredLocations),
      budget_range: budget !== undefined && budget !== null && !isNaN(Number(budget)) ? Number(budget) : undefined,
      preferred_benefits: clean(data.preferred_benefits, data.preferredBenefits),
      additional_preferences: data.additional_preferences || data.additionalPreferences || undefined,
    };
  })
  .superRefine((data, ctx) => {
    if (!data.full_name) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Full name is required.', path: ['full_name'] });
    }
    if (!data.company_name) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Company name is required.', path: ['company_name'] });
    }
    if (!data.industry_category) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Industry category is required.', path: ['industry_category'] });
    }
    if (!data.company_phone) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Company phone is required.', path: ['company_phone'] });
    } else if (!/^0\d{9}$/.test(data.company_phone.replace(/[\s-]/g, ''))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Company phone must be exactly 10 digits starting with 0 (e.g., 0912345678).',
        path: ['company_phone'],
      });
    }
    if (!data.company_description) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Company description is required.', path: ['company_description'] });
    }
    if (!data.sponsorship_objectives || data.sponsorship_objectives.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Please select at least one sponsorship objective.', path: ['sponsorship_objectives'] });
    }
    if (!data.target_audience || data.target_audience.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Please select at least one target audience.', path: ['target_audience'] });
    }
    if (!data.preferred_event_categories || data.preferred_event_categories.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Please select at least one preferred event category.', path: ['preferred_event_categories'] });
    }
    if (!data.skills_and_interests || data.skills_and_interests.length === 0) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Please select or enter at least one skill or interest.', path: ['skills_and_interests'] });
    }
  });

export const sponsorGoogleAuthSchema = z.object({
  credential: z.string().trim().min(1, 'Google credential token is required.'),
  mode: z.preprocess(
    (val) => (val === 'signup' ? 'register' : val),
    z.enum(['login', 'register']).default('login')
  ),
  company_name: z.string().trim().optional(),
  industry_category: z.string().trim().optional(),
  company_phone: z.string().trim().optional(),
  company_website: z.string().trim().url('Please provide a valid company website URL.').or(z.literal('')).optional(),
});

export const sponsorOtpRequestSchema = z.object({
  email: z.string().trim().email('Please provide a valid corporate email address.'),
});

export const sponsorVerifyOtpSchema = z.object({
  email: z.string().trim().email('Please provide a valid corporate email address.'),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be exactly 6 digits.'),
});

export const sponsorResetPasswordOtpSchema = z.object({
  email: z.string().trim().email('Please provide a valid corporate email address.'),
  otp: z.string().trim().regex(/^\d{6}$/, 'OTP must be exactly 6 digits.'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters long.'),
});
