import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../types';
import { SponsorshipService } from '../../services/sponsorship.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';
import { CacheService } from '../../services/cache.service';

export const sponsorshipApplicationHandlers = {
  async createApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const application = await SponsorshipService.createApplication(organizerId, req.body);
      sendSuccess(res, application, 'Sponsorship application published successfully to the marketplace.', 201);
    } catch (error) {
      next(error);
    }
  },

  async getMyApplications(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const applications = await SponsorshipService.getOrganizerApplications(organizerId);
      sendSuccess(res, applications, 'Organizer applications retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async exploreApplications(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, search, minBudget, maxBudget, refresh } = req.query;

      if (refresh === 'true') {
        try {
          await CacheService.delPattern('sponsorship:explore:*');
        } catch {}
      }

      const applications = await SponsorshipService.getAllOpenApplications({
        category: category as string,
        search: search as string,
        minBudget: minBudget ? Number(minBudget) : undefined,
        maxBudget: maxBudget ? Number(maxBudget) : undefined,
      });

      sendSuccess(res, applications, 'Open applications retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async getApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const userId = req.user?.userId;
      const application = await SponsorshipService.getApplicationById(id, userId);
      sendSuccess(res, application, 'Application details retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async submitFormalApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const deal = await SponsorshipService.submitFormalApplication(sponsorId, req.body);
      sendSuccess(res, deal, 'Sponsorship application submitted successfully. It is now pending administrator review.', 201);
    } catch (error) {
      next(error);
    }
  },

  async getApprovedSponsorsForPitch(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const pitchId = req.params.id as string;
      const userRole = req.user?.role;
      const data = await SponsorshipService.getApprovedSponsorsForPitch(pitchId, organizerId, userRole);
      sendSuccess(res, data, 'Approved sponsors for pitch retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async deleteApplication(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const id = String(req.params.id || req.body?.id || '').trim();
      const isAdmin = req.user?.role === 'admin';
      const deleted = await SponsorshipService.deleteApplication(id, organizerId, isAdmin);
      if (!deleted) {
        sendError(res, 'Application not found or you do not have permission to delete it.', 404);
        return;
      }

      sendSuccess(res, { id, deleted: true }, 'Sponsorship application deleted successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getApplicationsForAdmin(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const applications = await SponsorshipService.getAllApplicationsForAdmin();
      sendSuccess(res, applications, 'Admin applications retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },
};
