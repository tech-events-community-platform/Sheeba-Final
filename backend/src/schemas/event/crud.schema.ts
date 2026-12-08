import { z } from 'zod';
import {
  isValidDateString,
  paymentDestinationSchema,
  registrationQuestionSchema,
  validateUniquePaymentMethods,
} from './common.schema';

export const createEventSchema = z
  .object({
    title: z.string().trim().min(1, 'Event title is required.').max(255, 'Title exceeds 255 characters.'),
    description: z.string().trim().min(1, 'Event description is required.'),
    type: z.string().trim().min(1, 'Event type is required.').default('workshop'),
    date: z.string().trim().optional(),
    event_date: z.string().trim().optional(),
    startTime: z.string().trim().optional().default('09:00 AM'),
    endTime: z.string().trim().optional().default('05:00 PM'),
    time: z.string().trim().optional(),
    time_str: z.string().trim().optional(),
    location: z.string().trim().min(1, 'Location or venue is required.'),
    venueName: z.string().trim().optional(),
    venue_name: z.string().trim().optional(),
    capacity: z.coerce.number().int('Capacity must be an integer.').positive('Capacity must be at least 1.'),
    isPaid: z.boolean().optional().default(false),
    is_paid: z.boolean().optional(),
    isPublicized: z.boolean().optional().default(false),
    is_publicized: z.boolean().optional(),
    ticketPrice: z.coerce.number().min(0, 'Ticket price cannot be negative.').max(1000000, 'Ticket price exceeds safe limit of 1,000,000 ETB.').optional().default(0),
    ticket_price: z.coerce.number().optional(),
    currency: z.string().trim().optional().default('ETB'),
    paymentMethods: z.array(paymentDestinationSchema).optional().default([]),
    payment_methods: z.array(paymentDestinationSchema).optional(),
    requiresApproval: z.boolean().optional().default(false),
    requires_approval: z.boolean().optional(),
    requiresScanners: z.boolean().optional().default(false),
    requires_scanners: z.boolean().optional(),
    scannerEmails: z.array(z.string().trim().email('Invalid scanner email address.')).optional().default([]),
    scanner_emails: z.array(z.string().trim().email('Invalid scanner email address.')).optional(),
    customQuestions: z.array(registrationQuestionSchema).optional().default([]),
    custom_questions: z.array(registrationQuestionSchema).optional(),
    includeDefaultQuestions: z.boolean().optional().default(true),
    bannerUrl: z.string().trim().optional(),
    posterImageUrl: z.string().trim().optional(),
    poster_image_url: z.string().trim().optional(),
    banner_url: z.string().trim().optional(),
  })
  .transform((data) => {
    const rawDate = data.date || data.event_date || '';
    const isPaid = data.isPaid ?? data.is_paid ?? false;
    const isPublicized = data.isPublicized ?? data.is_publicized ?? false;
    const ticketPrice = data.ticketPrice ?? data.ticket_price ?? 0;
    const requiresApproval = data.requiresApproval ?? data.requires_approval ?? false;
    const requiresScanners = data.requiresScanners ?? data.requires_scanners ?? false;
    const scannerEmails = data.scannerEmails.length > 0 ? data.scannerEmails : (data.scanner_emails || []);
    const banner = data.posterImageUrl || data.poster_image_url || data.bannerUrl || data.banner_url || '';
    const venue = data.venueName || data.venue_name || data.location;
    const questions = data.customQuestions.length > 0 ? data.customQuestions : (data.custom_questions || []);
    const paymentDestinations = data.paymentMethods.length > 0 ? data.paymentMethods : (data.payment_methods || []);

    return {
      ...data,
      date: rawDate,
      event_date: rawDate,
      isPaid,
      isPublicized,
      ticketPrice: isPaid ? ticketPrice : 0,
      paymentMethods: isPaid ? paymentDestinations : [],
      requiresApproval,
      requires_approval: requiresApproval,
      requiresScanners,
      requires_scanners: requiresScanners,
      scannerEmails,
      scanner_emails: scannerEmails,
      bannerUrl: banner || undefined,
      posterImageUrl: banner || undefined,
      venueName: venue,
      customQuestions: questions,
    };
  })
  .superRefine((data, ctx) => {
    if (!data.date || !isValidDateString(data.date)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid date format. Use YYYY-MM-DD or ISO 8601 string.',
        path: ['date'],
      });
    }

    if (data.isPaid) {
      if (!data.ticketPrice || data.ticketPrice <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Paid events must specify a ticket price greater than 0 ETB.',
          path: ['ticketPrice'],
        });
      }
      validateUniquePaymentMethods(data.paymentMethods, ctx);
    }
  });

export const updateEventSchema = z
  .object({
    title: z.string().trim().min(1, 'Event title cannot be empty.').max(255).optional(),
    description: z.string().trim().min(1, 'Event description cannot be empty.').optional(),
    type: z.string().trim().min(1, 'Event type cannot be empty.').optional(),
    event_type: z.string().trim().min(1).optional(),
    date: z.string().trim().min(1).optional(),
    event_date: z.string().trim().min(1).optional(),
    startTime: z.string().trim().optional(),
    start_time: z.string().trim().optional(),
    endTime: z.string().trim().optional(),
    end_time: z.string().trim().optional(),
    time: z.string().trim().optional(),
    time_str: z.string().trim().optional(),
    location: z.string().trim().min(1, 'Location cannot be empty.').optional(),
    venueName: z.string().trim().optional(),
    venue_name: z.string().trim().optional(),
    capacity: z.coerce.number().int('Capacity must be an integer.').positive('Capacity must be at least 1.').optional(),
    status: z.enum(['open', 'closed', 'completed', 'canceled', 'postponed', 'draft', 'published']).optional(),
    isPaid: z.boolean().optional(),
    is_paid: z.boolean().optional(),
    isPublicized: z.boolean().optional(),
    is_publicized: z.boolean().optional(),
    ticketPrice: z.coerce.number().min(0, 'Ticket price cannot be negative.').optional(),
    ticket_price: z.coerce.number().optional(),
    requiresApproval: z.boolean().optional(),
    requires_approval: z.boolean().optional(),
    requiresScanners: z.boolean().optional(),
    requires_scanners: z.boolean().optional(),
    currency: z.string().trim().optional(),
    paymentMethods: z.array(paymentDestinationSchema).optional(),
    payment_methods: z.array(paymentDestinationSchema).optional(),
    customQuestions: z.array(registrationQuestionSchema).optional(),
    custom_questions: z.array(registrationQuestionSchema).optional(),
    bannerUrl: z.string().trim().optional(),
    banner_url: z.string().trim().optional(),
    posterImageUrl: z.string().trim().optional(),
    poster_image_url: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    const targetDate = data.date || data.event_date;
    if (targetDate && !isValidDateString(targetDate)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Invalid date format. Use YYYY-MM-DD or ISO 8601 string.',
        path: ['date'],
      });
    }

    const isPaid = data.isPaid ?? data.is_paid;
    const ticketPrice = data.ticketPrice ?? data.ticket_price;
    if (isPaid === true && ticketPrice !== undefined && ticketPrice <= 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Paid events must specify a ticket price greater than 0 ETB.',
        path: ['ticketPrice'],
      });
    }

    const pMethods = data.paymentMethods ?? data.payment_methods;
    if (isPaid === true && pMethods !== undefined) {
      validateUniquePaymentMethods(pMethods, ctx);
    }
  });
