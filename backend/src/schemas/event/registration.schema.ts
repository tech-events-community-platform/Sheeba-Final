import { z } from 'zod';

export const eventQuerySchema = z.object({
  search: z.string().trim().optional(),
  type: z.string().trim().optional(),
  status: z.string().trim().optional(),
  organizerId: z.string().trim().optional(),
  isPublicized: z
    .preprocess((val) => {
      if (val === 'true' || val === true) return true;
      if (val === 'false' || val === false) return false;
      return undefined;
    }, z.boolean().optional())
    .optional(),
});

export const registerEventSchema = z.object({
  answers: z.record(z.string(), z.any()).optional().default({}),
  paymentReference: z.string().trim().optional(),
  paymentMethod: z.string().trim().optional(),
  screenshotUrl: z.string().trim().optional(),
  screenshotBase64: z.string().optional(),
  attendee: z
    .object({
      id: z.string().optional(),
      email: z.string().optional(),
      name: z.string().optional(),
    })
    .optional(),
});

export const lookupAttendeeQuerySchema = z.object({
  q: z.string().trim().optional(),
  query: z.string().trim().optional(),
});

export const bulkApproveRegistrationsSchema = z.object({
  registrationIds: z.array(z.string().trim().min(1)).min(1, 'Please select at least one registration to approve.'),
});
