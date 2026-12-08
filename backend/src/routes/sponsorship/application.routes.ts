import { Router } from 'express';
import { SponsorshipController } from '../../controllers/sponsorship.controller';
import { authenticate, optionalAuthenticate } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { validateBody, validateQuery, validateParams } from '../../middlewares/validate.middleware';
import { idParamSchema } from '../../schemas/common.schema';
import {
  createApplicationSchema,
  exploreApplicationsQuerySchema,
  submitSponsorshipApplicationSchema,
} from '../../schemas/sponsorship.schema';

const router = Router();

// Organizer Routes
router.post(
  '/applications',
  authenticate,
  authorizeRoles('organizer', 'admin'),
  validateBody(createApplicationSchema),
  SponsorshipController.createApplication
);

router.get(
  '/organizer/my-applications',
  authenticate,
  authorizeRoles('organizer', 'admin'),
  SponsorshipController.getMyApplications
);

// Phase 1: Organizer My Sponsors Management
router.get(
  '/organizer/my-sponsors',
  authenticate,
  authorizeRoles('organizer', 'admin'),
  SponsorshipController.getOrganizerMySponsors
);

// Phase 1: Sponsor Profile Lookup
router.get(
  '/sponsor-profile/:sponsorId',
  authenticate,
  SponsorshipController.getSponsorProfile
);

// Stage 2: Organizer retrieves approved sponsors for their pitch
router.get(
  ['/organizer/pitches/:id/approved-sponsors', '/organizer/pitches/approved-sponsors'],
  authenticate,
  authorizeRoles('organizer', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.getApprovedSponsorsForPitch
);

router.delete(
  ['/applications/:id', '/applications'],
  authenticate,
  authorizeRoles('organizer', 'admin'),
  validateParams(idParamSchema),
  SponsorshipController.deleteApplication
);

// Sponsor Marketplace Routes
router.get(
  '/explore',
  optionalAuthenticate,
  validateQuery(exploreApplicationsQuerySchema),
  SponsorshipController.exploreApplications
);

router.get(
  ['/applications/:id', '/applications'],
  optionalAuthenticate,
  validateParams(idParamSchema),
  SponsorshipController.getApplication
);

// Stage 2: Sponsor submits formal application
router.post(
  '/applications/submit',
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateBody(submitSponsorshipApplicationSchema),
  SponsorshipController.submitFormalApplication
);

export default router;
