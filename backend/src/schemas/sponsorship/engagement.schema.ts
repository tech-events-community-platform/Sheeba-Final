import { z } from 'zod';

export const sponsorQuestionTypeEnum = z.enum([
  'SHORT_TEXT',
  'LONG_TEXT',
  'SINGLE_CHOICE',
  'MULTIPLE_CHOICE',
  'RATING',
]);

export const sponsorQuestionSchema = z.object({
  id: z.string().trim().min(1).default(() => `q_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`),
  question: z.string().trim().min(1, { message: 'Question prompt cannot be empty.' }),
  type: sponsorQuestionTypeEnum,
  options: z.array(z.string().trim()).optional().default([]),
  required: z.boolean().default(false),
});

export const saveSponsorQuestionnaireSchema = z.object({
  title: z.string().trim().min(1).optional().default('Attendee Engagement Questionnaire'),
  questions: z.array(sponsorQuestionSchema).min(1, { message: 'At least one question is required.' }),
});

export const recordAttendeeResponseSchema = z.object({
  answers: z.record(z.string(), z.any()),
  status: z.enum(['COMPLETED', 'DRAFT']).optional().default('COMPLETED'),
});

export const deliverableStatusEnum = z.enum(['DRAFT', 'SUBMITTED', 'IN_PROGRESS', 'FULFILLED']);

export const saveDeliverableSchema = z.object({
  deal_id: z.string().uuid().optional().nullable(),
  dealId: z.string().uuid().optional().nullable(),
  company_name: z.string().trim().min(1, { message: 'Company name is required.' }).optional(),
  companyName: z.string().trim().min(1, { message: 'Company name is required.' }).optional(),
  website: z.string().trim().url({ message: 'Website must be a valid URL.' }).optional().or(z.literal('')).nullable(),
  tagline: z.string().trim().max(255).optional().nullable(),
  primary_color: z.string().trim().max(50).optional().nullable(),
  primaryColor: z.string().trim().max(50).optional().nullable(),
  secondary_color: z.string().trim().max(50).optional().nullable(),
  secondaryColor: z.string().trim().max(50).optional().nullable(),
  media_kit_url: z.string().trim().url({ message: 'Media kit URL must be a valid URL.' }).optional().or(z.literal('')).nullable(),
  mediaKitUrl: z.string().trim().url({ message: 'Media kit URL must be a valid URL.' }).optional().or(z.literal('')).nullable(),
  bio: z.string().trim().optional().nullable(),
  booth_preference: z.string().trim().optional().nullable(),
  boothPreference: z.string().trim().optional().nullable(),
  av_requirements: z.string().trim().optional().nullable(),
  avRequirements: z.string().trim().optional().nullable(),
  ticket_vouchers_needed: z.string().trim().optional().nullable(),
  ticketVouchersNeeded: z.string().trim().optional().nullable(),
  rep_name: z.string().trim().min(1, { message: 'Representative name is required.' }).optional(),
  repName: z.string().trim().min(1, { message: 'Representative name is required.' }).optional(),
  rep_title: z.string().trim().min(1, { message: 'Representative title is required.' }).optional(),
  repTitle: z.string().trim().min(1, { message: 'Representative title is required.' }).optional(),
  rep_phone: z.string().trim().min(1, { message: 'Representative phone is required.' }).optional(),
  repPhone: z.string().trim().min(1, { message: 'Representative phone is required.' }).optional(),
  rep_email: z.string().trim().email({ message: 'Representative email must be valid.' }).optional(),
  repEmail: z.string().trim().email({ message: 'Representative email must be valid.' }).optional(),
  status: deliverableStatusEnum.optional().default('SUBMITTED'),
});
