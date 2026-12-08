import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../types';
import { SponsorshipService } from '../../services/sponsorship.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const sponsorshipEngagementHandlers = {
  async getSponsorQuestionnaire(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      const dealId = String(req.params.dealId || req.params.id);

      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const questionnaire = await SponsorshipService.getSponsorQuestionnaire(dealId, sponsorId);
      sendSuccess(res, questionnaire, 'Sponsor questionnaire retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async saveSponsorQuestionnaire(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      const dealId = String(req.params.dealId || req.params.id);
      const { title, questions } = req.body;

      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const saved = await SponsorshipService.saveSponsorQuestionnaire(dealId, sponsorId, title, questions);
      sendSuccess(res, saved, 'Sponsor questionnaire saved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async recordAttendeeResponse(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      const dealId = String(req.params.dealId || req.params.id);
      const attendeeId = String(req.params.attendeeId);
      const { answers, status } = req.body;

      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const recorded = await SponsorshipService.recordAttendeeResponse(
        dealId,
        sponsorId,
        attendeeId,
        answers,
        sponsorId,
        status || 'COMPLETED'
      );
      sendSuccess(res, recorded, 'Attendee response recorded successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getAttendeeResponse(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      const dealId = String(req.params.dealId || req.params.id);
      const attendeeId = String(req.params.attendeeId);

      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const response = await SponsorshipService.getAttendeeResponse(dealId, sponsorId, attendeeId);
      sendSuccess(res, response, 'Attendee response retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getSponsorReportsSummary(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const summary = await SponsorshipService.getSponsorReportsSummary(sponsorId);
      sendSuccess(res, summary, 'Sponsor reports summary retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getDealResponsesExport(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      const dealId = req.params.dealId as string;

      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const data = await SponsorshipService.getDealResponsesForExport(dealId, sponsorId);
      sendSuccess(res, data, 'Deal responses retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async saveDeliverable(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const data = await SponsorshipService.saveDeliverable(sponsorId, req.body);
      sendSuccess(res, data, 'Deliverable saved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getMyDeliverables(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const data = await SponsorshipService.getDeliverablesForSponsor(sponsorId);
      sendSuccess(res, data, 'Sponsor deliverables retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getDealDeliverable(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      const userRole = req.user?.role || '';
      if (!userId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const dealId = (req.params.dealId || req.params.id) as string;
      const data = await SponsorshipService.getDeliverableForDeal(dealId, userId, userRole);
      sendSuccess(res, data, 'Deal deliverable retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async deleteDeliverable(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const id = req.params.id as string;
      await SponsorshipService.deleteDeliverable(id, sponsorId);
      sendSuccess(res, { id }, 'Deliverable deleted successfully.');
    } catch (error) {
      next(error);
    }
  },
};
