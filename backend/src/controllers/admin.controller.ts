import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../types';
import { AdminService } from '../services/admin.service';
import { SubscriptionService } from '../services/subscription.service';
import { AuditService } from '../services/audit.service';
import { sendSuccess, sendError } from '../utils/apiResponse';

export class AdminController {
  static async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await AdminService.getDashboardMetrics();
      return sendSuccess(res, stats, 'Admin dashboard metrics retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const role = req.query.role as 'organizer' | 'sponsor' | 'attendee' | undefined;
      const status = req.query.status as string | undefined;
      const search = req.query.search as string | undefined;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

      const usersData = await AdminService.getUsersList({
        role,
        status,
        search,
        page,
        limit,
      });
      return sendSuccess(res, usersData, 'Platform users retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async getSponsorDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const details = await AdminService.getSponsorDetails(id);
      return sendSuccess(res, details, 'Sponsor details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async approveOrganizer(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await AdminService.approveOrganizer(id);
      return sendSuccess(res, updated, 'Organizer approved and activated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async rejectOrganizer(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const reason = req.body?.reason || req.body?.rejectionReason;
      const updated = await AdminService.rejectOrganizer(id, reason);
      return sendSuccess(res, updated, 'Organizer registration rejected.');
    } catch (error) {
      next(error);
    }
  }

  static async requestOrganizerInfo(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const notes = req.body?.notes || req.body?.message;
      const updated = await AdminService.requestOrganizerInfo(id, notes);
      return sendSuccess(res, updated, 'Additional information request dispatched to organizer.');
    } catch (error) {
      next(error);
    }
  }

  static async getOrganizerDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const details = await AdminService.getOrganizerDetails(id);
      return sendSuccess(res, details, 'Organizer details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async approveSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await AdminService.approveSponsor(id);
      return sendSuccess(res, updated, 'Sponsor approved and activated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async rejectSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await AdminService.rejectSponsor(id);
      return sendSuccess(res, updated, 'Sponsor registration rejected.');
    } catch (error) {
      next(error);
    }
  }

  static async toggleUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await AdminService.toggleUserStatus(id);
      return sendSuccess(res, updated, 'User status updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getPayments(req: Request, res: Response, next: NextFunction) {
    try {
      const payments = await AdminService.getPaymentIssues();
      return sendSuccess(res, payments, 'Payment issues & split logs retrieved.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Stage 2: Admin queries formal sponsorship applications
   */
  static async getSponsorshipApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = req.query as any;
      const data = await AdminService.getSponsorshipApplications(filters);
      return sendSuccess(res, data, 'Sponsorship applications retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Stage 2: Admin queries single sponsorship application details
   */
  static async getSponsorshipApplicationDetail(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const detail = await AdminService.getSponsorshipApplicationDetail(id);
      return sendSuccess(res, detail, 'Sponsorship application detail retrieved.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Stage 2: Admin approves a sponsorship application
   */
  static async approveSponsorshipApplication(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const notes = req.body?.notes;
      const approved = await AdminService.approveSponsorshipApplication(id, adminId, notes);
      return sendSuccess(res, approved, 'Sponsorship application approved successfully.');
    } catch (error) {
      next(error);
    }
  }

  /**
   * Stage 2: Admin rejects a sponsorship application with mandatory reason
   */
  static async rejectSponsorshipApplication(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const { rejection_reason } = req.body;
      const rejected = await AdminService.rejectSponsorshipApplication(id, adminId, rejection_reason);
      return sendSuccess(res, rejected, 'Sponsorship application rejected.');
    } catch (error) {
      next(error);
    }
  }

  // =========================================================================
  // CONTENT MODERATION CONTROLLERS
  // =========================================================================

  static async getPublicizedEventsForModeration(req: Request, res: Response, next: NextFunction) {
    try {
      const search = req.query.search as string | undefined;
      const status = req.query.status as string | undefined;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

      const result = await AdminService.getPublicizedEventsForModeration({
        search,
        status,
        page,
        limit,
      });

      return sendSuccess(res, result, 'Publicized events retrieved for moderation.');
    } catch (error) {
      next(error);
    }
  }

  static async takedownEventPublicity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const eventId = req.params.id as string;
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const { reason } = req.body;
      if (!reason || typeof reason !== 'string' || reason.trim().length < 5) {
        return sendError(res, 'A clear reason of at least 5 characters is required for event takedown.', 400);
      }

      const updated = await AdminService.takedownEventPublicity({
        eventId,
        adminId,
        reason,
      });

      return sendSuccess(res, updated, 'Event taken down from Public Discovery successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async restoreEventPublicity(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const eventId = req.params.id as string;
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const { reason } = req.body;

      const restored = await AdminService.restoreEventPublicity({
        eventId,
        adminId,
        reason,
      });

      return sendSuccess(res, restored, 'Event restored to Public Discovery successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getOrganizerPitchesForModeration(req: Request, res: Response, next: NextFunction) {
    try {
      const search = req.query.search as string | undefined;
      const status = req.query.status as string | undefined;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

      const result = await AdminService.getOrganizerPitchesForModeration({
        search,
        status,
        page,
        limit,
      });

      return sendSuccess(res, result, 'Organizer sponsorship pitches retrieved for moderation.');
    } catch (error) {
      next(error);
    }
  }

  static async takedownOrganizerPitch(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const pitchId = req.params.id as string;
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const { reason } = req.body;
      if (!reason || typeof reason !== 'string' || reason.trim().length < 5) {
        return sendError(res, 'A clear reason of at least 5 characters is required for pitch takedown.', 400);
      }

      const updated = await AdminService.takedownOrganizerPitch({
        pitchId,
        adminId,
        reason,
      });

      return sendSuccess(res, updated, 'Sponsorship pitch taken down successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async restoreOrganizerPitch(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const pitchId = req.params.id as string;
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const { reason } = req.body;

      const restored = await AdminService.restoreOrganizerPitch({
        pitchId,
        adminId,
        reason,
      });

      return sendSuccess(res, restored, 'Sponsorship pitch reinstated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getContentModerationHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const contentType = req.query.contentType as string | undefined;
      const contentId = req.query.contentId as string | undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

      const history = await AdminService.getContentModerationHistory({
        contentType,
        contentId,
        limit,
      });

      return sendSuccess(res, history, 'Content moderation history retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 15;
      const search = (req.query.search as string) || '';
      const category = (req.query.category as string) || 'ALL';
      const action = (req.query.action as string) || 'ALL';

      const result = await AuditService.getAuditLogs({
        page,
        limit,
        search,
        category,
        action,
      });

      return sendSuccess(res, result, 'System audit logs retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }
  static async getAllSubscriptions(req: Request, res: Response, next: NextFunction) {
    try {
      const { search, status, paymentStatus, page, limit } = req.query as any;
      const data = await SubscriptionService.getAllSubscriptions({
        search,
        subscriptionStatus: status,
        paymentStatus,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 20,
      });
      return sendSuccess(res, data, 'Organizer subscriptions and event limits retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async getOrganizerSubscription(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const sub = await SubscriptionService.getOrganizerSubscription(id);
      return sendSuccess(res, sub, 'Organizer subscription details retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async updateOrganizerAllowance(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const adminId = req.user!.userId;
      const updated = await SubscriptionService.updateAllowance(id, adminId, req.body);
      return sendSuccess(res, updated, 'Organizer event allowance and plan updated successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getAllowanceHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const history = await SubscriptionService.getAllowanceHistory(id);
      return sendSuccess(res, history, 'Organizer allowance change history retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async getPlatformAttendees(req: Request, res: Response, next: NextFunction) {
    try {
      const { search, page, limit } = req.query as any;
      const data = await AdminService.getPlatformAttendees({
        search,
        page: page ? parseInt(page, 10) : 1,
        limit: limit ? parseInt(limit, 10) : 20,
      });
      return sendSuccess(res, data, 'Platform attendees retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getAttendeeRegistrations(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const data = await AdminService.getAttendeeRegistrations(id);
      return sendSuccess(res, data, 'Attendee registration records retrieved.');
    } catch (error) {
      next(error);
    }
  }

  static async deleteUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }

      const permanent =
        req.query.permanent === 'true' ||
        req.body?.permanent === true;
      const reason = typeof req.body?.reason === 'string' ? req.body.reason : undefined;

      const result = await AdminService.deleteUser(id, adminId, { permanent, reason });
      return sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  }
}
