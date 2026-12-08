import { z } from 'zod';
import { dealStatusEnum } from './application.schema';

export const createDealSchema = z.object({
  applicationId: z.string().trim().min(1, { message: 'Application ID is required.' }),
  status: dealStatusEnum.optional().default('PENDING'),
  package_name: z.string().trim().optional().nullable(),
  pledged_amount: z.coerce
    .number({ message: 'Pledged amount must be a number.' })
    .min(0, { message: 'Pledged amount must be greater than or equal to 0.' })
    .optional()
    .nullable(),
  proposal_message: z.string().trim().optional().nullable(),
  sponsor_notes: z.string({ message: 'Sponsor notes must be a string.' }).optional().nullable(),
});

export const submitSponsorshipApplicationSchema = z.object({
  applicationId: z.string().trim().min(1, { message: 'Sponsorship pitch ID is required.' }),
  package_name: z.string().trim().min(1, { message: 'Sponsorship package name is required.' }),
  pledged_amount: z.coerce
    .number({ message: 'Proposed amount must be a number.' })
    .positive({ message: 'Proposed amount must be greater than 0.' }),
  proposal_message: z
    .string()
    .trim()
    .min(10, { message: 'Proposal message must be at least 10 characters long explaining your interest.' })
    .max(2000, { message: 'Proposal message cannot exceed 2000 characters.' }),
  sponsor_notes: z.string().trim().optional().nullable(),
});

export const adminRejectApplicationSchema = z.object({
  rejection_reason: z
    .string()
    .trim()
    .min(5, { message: 'A rejection reason of at least 5 characters is required.' })
    .max(1000, { message: 'Rejection reason cannot exceed 1000 characters.' }),
});

export const adminApproveApplicationSchema = z.object({
  notes: z.string().trim().optional().nullable(),
});

export const adminApplicationsQuerySchema = z.object({
  status: dealStatusEnum.optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export const sponsorDealsQuerySchema = z.object({
  status: dealStatusEnum.optional(),
});

export const sponsorUpdatableDealStatusEnum = z.enum(['INTERESTED', 'DECLINED'], {
  message: "Sponsors may only set status to 'INTERESTED' or 'DECLINED'. 'PENDING', 'APPROVED', and 'REJECTED' are forbidden.",
});

export const updateDealSchema = z.object({
  status: sponsorUpdatableDealStatusEnum.optional(),
  sponsor_notes: z.string({ message: 'Sponsor notes must be a string.' }).optional().nullable(),
  proposal_message: z.string().trim().optional().nullable(),
});
