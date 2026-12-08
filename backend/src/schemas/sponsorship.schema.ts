import { z } from 'zod';
import {
  dealStatusEnum,
  sponsorshipPackageSchema,
  socialsItemSchema,
  socialsRecordSchema,
  socialsSchema,
  createApplicationSchema,
  exploreApplicationsQuerySchema,
} from './sponsorship/application.schema';
import {
  createDealSchema,
  submitSponsorshipApplicationSchema,
  adminRejectApplicationSchema,
  adminApproveApplicationSchema,
  adminApplicationsQuerySchema,
  sponsorDealsQuerySchema,
  sponsorUpdatableDealStatusEnum,
  updateDealSchema,
} from './sponsorship/deal.schema';
import {
  sponsorQuestionTypeEnum,
  sponsorQuestionSchema,
  saveSponsorQuestionnaireSchema,
  recordAttendeeResponseSchema,
  deliverableStatusEnum,
  saveDeliverableSchema,
} from './sponsorship/engagement.schema';

export {
  dealStatusEnum,
  sponsorshipPackageSchema,
  socialsItemSchema,
  socialsRecordSchema,
  socialsSchema,
  createApplicationSchema,
  exploreApplicationsQuerySchema,
  createDealSchema,
  submitSponsorshipApplicationSchema,
  adminRejectApplicationSchema,
  adminApproveApplicationSchema,
  adminApplicationsQuerySchema,
  sponsorDealsQuerySchema,
  sponsorUpdatableDealStatusEnum,
  updateDealSchema,
  sponsorQuestionTypeEnum,
  sponsorQuestionSchema,
  saveSponsorQuestionnaireSchema,
  recordAttendeeResponseSchema,
  deliverableStatusEnum,
  saveDeliverableSchema,
};

export type DealStatusInput = z.infer<typeof dealStatusEnum>;
export type SponsorshipPackageInput = z.infer<typeof sponsorshipPackageSchema>;
export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type ExploreApplicationsQueryInput = z.infer<typeof exploreApplicationsQuerySchema>;
export type CreateDealInput = z.infer<typeof createDealSchema>;
export type SubmitSponsorshipApplicationInput = z.infer<typeof submitSponsorshipApplicationSchema>;
export type AdminRejectApplicationInput = z.infer<typeof adminRejectApplicationSchema>;
export type AdminApproveApplicationInput = z.infer<typeof adminApproveApplicationSchema>;
export type AdminApplicationsQueryInput = z.infer<typeof adminApplicationsQuerySchema>;
export type SponsorDealsQueryInput = z.infer<typeof sponsorDealsQuerySchema>;
export type SponsorUpdatableDealStatusInput = z.infer<typeof sponsorUpdatableDealStatusEnum>;
export type UpdateDealInput = z.infer<typeof updateDealSchema>;
export type SaveSponsorQuestionnaireInput = z.infer<typeof saveSponsorQuestionnaireSchema>;
export type RecordAttendeeResponseInput = z.infer<typeof recordAttendeeResponseSchema>;
export type SaveDeliverableInput = z.infer<typeof saveDeliverableSchema>;
