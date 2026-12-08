import { Router } from 'express';
import { SponsorshipController } from '../../controllers/sponsorship.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { validateBody, validateQuery, validateParams } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../schemas/common.schema';
import {
  createDealSchema,
  sponsorDealsQuerySchema,
  updateDealSchema,
  saveSponsorQuestionnaireSchema,
  recordAttendeeResponseSchema,
  saveDeliverableSchema,
} from '../../schemas/sponsorship.schema';

const router = Router();

// Sponsor Deals Pipeline
router.post(
  '/deals',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateBody(createDealSchema),
  SponsorshipController.expressInterestOrDecline
);

router.get(
  '/sponsor/my-deals',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateQuery(sponsorDealsQuerySchema),
  SponsorshipController.getMyDeals
);

router.patch(
  ['/deals/:id', '/deals'],
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateParams(idParamSchema),
  validateBody(updateDealSchema),
  SponsorshipController.updateDeal
);

// Phase 1: Organizer Deal Actions (Accept and Reject)
router.patch(
  '/deals/:id/accept',
  authenticate,
  authorizeRoles('organizer', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.acceptDeal
);

router.patch(
  '/deals/:id/reject',
  authenticate,
  authorizeRoles('organizer', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.rejectDeal
);

// Phase 1: Sponsor Withdraw Action
router.patch(
  '/deals/:id/withdraw',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.withdrawDeal
);

// Phase 2: Organizer Controls Attendee-Information Sharing (Enable or Revoke)
router.patch(
  '/deals/:id/sharing',
  authenticate,
  authorizeRoles('organizer', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.toggleAttendeeSharing
);

// Phase 2: Sponsor My Events Pipeline
router.get(
  '/sponsor/my-events',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  SponsorshipController.getSponsorMyEvents
);

// Phase 2: Sponsor Checked-In Attendees (Strictly Gated by Accepted Deal + Active Sharing)
router.get(
  '/sponsor/events/:id/attendees',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.getSponsorCheckedInAttendees
);

// Phase 3: Sponsor Questionnaire Management
router.get(
  '/deals/:id/questionnaire',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.getSponsorQuestionnaire
);

router.put(
  '/deals/:id/questionnaire',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateParams(idParamSchema),
  validateBody(saveSponsorQuestionnaireSchema),
  SponsorshipController.saveSponsorQuestionnaire
);

// Phase 3: In-Person Attendee Response Recording
router.get(
  '/deals/:id/attendees/:attendeeId/response',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.getAttendeeResponse
);

router.post(
  '/deals/:id/attendees/:attendeeId/record',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateParams(idParamSchema),
  validateBody(recordAttendeeResponseSchema),
  SponsorshipController.recordAttendeeResponse
);

// Phase 4: Sponsor Reports Summary Shell
router.get(
  '/sponsor/reports/summary',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  SponsorshipController.getSponsorReportsSummary
);

// Deliverables Routes (Stage 4)
router.get(
  '/sponsor/deliverables',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  SponsorshipController.getMyDeliverables
);

router.post(
  '/sponsor/deliverables',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateBody(saveDeliverableSchema),
  SponsorshipController.saveDeliverable
);

router.get(
  ['/deals/:dealId/deliverables', '/deals/:id/deliverables'],
  authenticate,
  authorizeRoles('sponsor', 'organizer', 'admin'),
  SponsorshipController.getDealDeliverable
);

router.delete(
  ['/sponsor/deliverables/:id', '/sponsor/deliverables'],
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  SponsorshipController.deleteDeliverable
);

export default router;
