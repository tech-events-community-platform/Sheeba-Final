import { Router } from 'express';
import { AdminController } from '../controllers/admin.controller';
import { SponsorshipController } from '../controllers/sponsorship.controller';
import { LandingController } from '../controllers/landing.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { authorizeRoles } from '../middlewares/role.middleware';
import { validateParams, validateQuery, validateBody } from '../middlewares/validate.middleware';
import { idParamSchema, adminUsersQuerySchema } from '../schemas/common.schema';
import {
  adminApplicationsQuerySchema,
  adminApproveApplicationSchema,
  adminRejectApplicationSchema,
} from '../schemas/sponsorship.schema';
import {
  landingVersionsQuerySchema,
  publishLandingSchema,
  restoreOriginalLandingSchema,
  restoreVersionBodySchema,
  restoreVersionParamsSchema,
  saveLandingDraftSchema,
} from '../schemas/landing.schema';

const router = Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/dashboard', AdminController.getDashboard);
router.get('/users', validateQuery(adminUsersQuerySchema), AdminController.getUsers);
router.get('/users/:id/sponsor-details', validateParams(idParamSchema), AdminController.getSponsorDetails);
router.get('/users/:id/organizer-details', validateParams(idParamSchema), AdminController.getOrganizerDetails);
router.patch('/users/:id/approve', validateParams(idParamSchema), AdminController.approveOrganizer);
router.patch('/users/:id/reject', validateParams(idParamSchema), AdminController.rejectOrganizer);
router.patch('/users/:id/request-info', validateParams(idParamSchema), AdminController.requestOrganizerInfo);
router.patch('/users/:id/request-additional-info', validateParams(idParamSchema), AdminController.requestOrganizerInfo);
router.patch('/users/:id/approve-sponsor', validateParams(idParamSchema), AdminController.approveSponsor);
router.patch('/users/:id/reject-sponsor', validateParams(idParamSchema), AdminController.rejectSponsor);
router.patch('/users/:id/status', validateParams(idParamSchema), AdminController.toggleUserStatus);
router.delete('/users/:id', validateParams(idParamSchema), AdminController.deleteUser);
router.get('/payments', AdminController.getPayments);

// Organizer Subscriptions & Event Allowance Management
router.get('/subscriptions', AdminController.getAllSubscriptions);
router.get('/subscriptions/:id', validateParams(idParamSchema), AdminController.getOrganizerSubscription);
router.patch('/subscriptions/:id', validateParams(idParamSchema), AdminController.updateOrganizerAllowance);
router.get('/subscriptions/:id/history', validateParams(idParamSchema), AdminController.getAllowanceHistory);

// Platform Attendees Directory
router.get('/attendees', AdminController.getPlatformAttendees);
router.get('/attendees/:id/registrations', validateParams(idParamSchema), AdminController.getAttendeeRegistrations);

// Sponsorship Pitch Moderation & Take-down
router.get('/sponsorship-pitches', SponsorshipController.getApplicationsForAdmin);
router.delete('/sponsorship-pitches/:id', validateParams(idParamSchema), SponsorshipController.deleteApplication);

// Stage 2: Admin Sponsorship Applications Review
router.get(
  '/sponsorship-applications',
  validateQuery(adminApplicationsQuerySchema),
  AdminController.getSponsorshipApplications
);

router.get(
  ['/sponsorship-applications/:id', '/sponsorship-applications'],
  validateParams(idParamSchema),
  AdminController.getSponsorshipApplicationDetail
);

router.patch(
  ['/sponsorship-applications/:id/approve', '/sponsorship-applications/approve'],
  validateParams(idParamSchema),
  validateBody(adminApproveApplicationSchema),
  AdminController.approveSponsorshipApplication
);

router.patch(
  ['/sponsorship-applications/:id/reject', '/sponsorship-applications/reject'],
  validateParams(idParamSchema),
  validateBody(adminRejectApplicationSchema),
  AdminController.rejectSponsorshipApplication
);

// Content Moderation System (Publicized Events & Organizer Sponsorship Pitches)
router.get('/moderation/events', AdminController.getPublicizedEventsForModeration);
router.post(
  '/moderation/events/:id/takedown',
  validateParams(idParamSchema),
  AdminController.takedownEventPublicity
);
router.post(
  '/moderation/events/:id/restore',
  validateParams(idParamSchema),
  AdminController.restoreEventPublicity
);

router.get('/moderation/pitches', AdminController.getOrganizerPitchesForModeration);
router.post(
  '/moderation/pitches/:id/takedown',
  validateParams(idParamSchema),
  AdminController.takedownOrganizerPitch
);
router.post(
  '/moderation/pitches/:id/restore',
  validateParams(idParamSchema),
  AdminController.restoreOrganizerPitch
);

router.get('/moderation/history', AdminController.getContentModerationHistory);

// Central System Audit Logs (Admin Only)
router.get('/audit-logs', AdminController.getAuditLogs);

// Dynamic Landing Page Management (Admin Only)
router.get('/landing', LandingController.getAdminState);
router.put('/landing/draft', validateBody(saveLandingDraftSchema), LandingController.saveDraft);
router.post('/landing/publish', validateBody(publishLandingSchema), LandingController.publishDraft);
router.post('/landing/restore-original', validateBody(restoreOriginalLandingSchema), LandingController.restoreOriginal);
router.get('/landing/versions', validateQuery(landingVersionsQuerySchema), LandingController.getVersions);
router.post(
  '/landing/versions/:versionId/restore',
  validateParams(restoreVersionParamsSchema),
  validateBody(restoreVersionBodySchema),
  LandingController.restoreVersion
);

export default router;
