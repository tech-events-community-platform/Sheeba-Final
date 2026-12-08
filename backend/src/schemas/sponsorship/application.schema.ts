import { z } from 'zod';

export const dealStatusEnum = z.enum(
  ['INTERESTED', 'DECLINED', 'DEAL_ACCEPTED', 'REJECTED', 'WITHDRAWN', 'PENDING', 'APPROVED'],
  {
    message: "Status must be 'INTERESTED', 'DECLINED', 'DEAL_ACCEPTED', 'REJECTED', 'WITHDRAWN', 'PENDING', or 'APPROVED'.",
  }
);

export const sponsorshipPackageSchema = z.object({
  name: z.string().trim().min(1, { message: 'Package name is required.' }),
  amount: z.coerce
    .number({ message: 'Package amount must be a number.' })
    .positive({ message: 'Package amount must be greater than 0.' }),
  perks: z.string().trim().min(1, { message: 'Package perks are required.' }),
});

export const socialsItemSchema = z.object({
  platform: z.string().trim().min(1, { message: 'Social platform name cannot be empty.' }),
  url: z.string({ message: 'Social link must be a string.' }),
});

export const socialsRecordSchema = z.record(
  z.string().trim().min(1, { message: 'Social platform name cannot be empty.' }),
  z.string({ message: 'Social link must be a string.' })
);

export const socialsSchema = z
  .union([
    socialsRecordSchema,
    z.array(socialsItemSchema).transform((arr) => {
      const rec: Record<string, string> = {};
      arr.forEach((item) => {
        if (item.platform && item.url) {
          rec[item.platform] = item.url;
        }
      });
      return rec;
    }),
  ])
  .optional();

export const createApplicationSchema = z.object({
  event_title: z.string().trim().min(1, { message: 'Event title is required.' }),
  event_type: z.string().trim().optional(),
  category: z.string().trim().optional(),
  expected_date: z.string().trim().min(1, { message: 'Expected date is required.' }),
  location: z.string().trim().min(1, { message: 'Location is required.' }),
  expected_attendees: z.coerce
    .number({ message: 'Expected attendees must be a number.' })
    .int({ message: 'Expected attendees must be an integer.' })
    .positive({ message: 'Expected attendees must be a positive integer.' })
    .optional(),
  target_audience: z.string().trim().optional(),
  funding_goal: z.coerce
    .number({ message: 'Funding goal must be a number.' })
    .positive({ message: 'Funding goal must be greater than 0.' }),
  currency: z.string().trim().optional(),
  description: z.string().trim().optional(),
  contact_name: z.string().trim().min(1, { message: 'Contact name is required.' }),
  contact_phone: z.string().trim().min(1, { message: 'Contact phone is required.' }),
  contact_email: z.string().trim().email({ message: 'Please provide a valid contact email address.' }),
  contact_telegram: z.string().trim().optional().nullable(),
  pitch_deck_url: z
    .string()
    .trim()
    .url({ message: 'Pitch deck URL must be a valid URL.' })
    .or(z.literal(''))
    .optional()
    .nullable(),
  packages: z.array(sponsorshipPackageSchema).optional(),
  socials: socialsSchema,
});

export const exploreApplicationsQuerySchema = z.object({
  category: z.string().trim().optional(),
  search: z.string().trim().optional(),
  minBudget: z.coerce
    .number({ message: 'minBudget must be a valid number.' })
    .min(0, { message: 'minBudget must be greater than or equal to 0.' })
    .optional(),
  maxBudget: z.coerce
    .number({ message: 'maxBudget must be a valid number.' })
    .min(0, { message: 'maxBudget must be greater than or equal to 0.' })
    .optional(),
});
