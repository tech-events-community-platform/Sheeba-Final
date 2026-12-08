import { z } from 'zod';
import {
  questionTypeEnum,
  registrationQuestionSchema,
  paymentDestinationSchema,
} from './event/common.schema';
import { createEventSchema, updateEventSchema } from './event/crud.schema';
import {
  eventQuerySchema,
  registerEventSchema,
  lookupAttendeeQuerySchema,
  bulkApproveRegistrationsSchema,
} from './event/registration.schema';

export {
  questionTypeEnum,
  registrationQuestionSchema,
  paymentDestinationSchema,
  createEventSchema,
  updateEventSchema,
  eventQuerySchema,
  registerEventSchema,
  lookupAttendeeQuerySchema,
  bulkApproveRegistrationsSchema,
};

export type RegistrationQuestionInput = z.infer<typeof registrationQuestionSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
export type EventQueryInput = z.infer<typeof eventQuerySchema>;
export type RegisterEventInput = z.infer<typeof registerEventSchema>;
export type LookupAttendeeQueryInput = z.infer<typeof lookupAttendeeQuerySchema>;
export type BulkApproveRegistrationsInput = z.infer<typeof bulkApproveRegistrationsSchema>;
