import { Router } from 'express';
import { MatchingController } from '../../controllers/matching.controller';
import { authenticate } from '../../middlewares/auth.middleware';
import { authorizeRoles } from '../../middlewares/role.middleware';
import { validateBody, validateQuery } from '../../middlewares/validate.middleware';
import {
  updateSponsorPreferencesSchema,
  sponsorRecommendationsQuerySchema,
} from '../../schemas/matching.schema';

const router = Router();

// AI-Powered Sponsor-Event Matching & Recommendations
router.get(
  ['/recommendations', '/matching/recommendations'],
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateQuery(sponsorRecommendationsQuerySchema),
  MatchingController.getRecommendations
);

router.get(
  ['/preferences', '/matching/preferences'],
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  MatchingController.getPreferences
);

router.put(
  ['/preferences', '/matching/preferences'],
  authenticate,
  authorizeRoles('sponsor', 'admin'),
  validateBody(updateSponsorPreferencesSchema),
  MatchingController.updatePreferences
);

export default router;
