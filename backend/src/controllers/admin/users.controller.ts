import { Request, Response, NextFunction } from 'express';
import { AuthRequest } from '../../types';
import { AdminService } from '../../services/admin.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const adminUsersHandlers = {
  async getDashboard(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await AdminService.getDashboardMetrics();
      return sendSuccess(res, stats, 'Admin dashboard metrics retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async getUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const role = req.query.role as 'organizer' | 'sponsor' | 'attendee' | undefined;
      const status = req.query.status as string | undefined;
      const search = req.query.search as string | undefined;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined;

      const usersData = await AdminService.getUsersList({ role, status, search, page, limit });
      return sendSuccess(res, usersData, 'Platform users retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async getSponsorDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const details = await AdminService.getSponsorDetails(id);
      return sendSuccess(res, details, 'Sponsor details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async approveOrganizer(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await AdminService.approveOrganizer(id);
      return sendSuccess(res, updated, 'Organizer approved and activated successfully.');
    } catch (error) {
      next(error);
    }
  },

  async rejectOrganizer(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const reason = req.body?.reason || req.body?.rejectionReason;
      const updated = await AdminService.rejectOrganizer(id, reason);
      return sendSuccess(res, updated, 'Organizer registration rejected.');
    } catch (error) {
      next(error);
    }
  },

  async requestOrganizerInfo(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const notes = req.body?.notes || req.body?.message;
      const updated = await AdminService.requestOrganizerInfo(id, notes);
      return sendSuccess(res, updated, 'Additional information request dispatched to organizer.');
    } catch (error) {
      next(error);
    }
  },

  async getOrganizerDetails(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const details = await AdminService.getOrganizerDetails(id);
      return sendSuccess(res, details, 'Organizer details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async approveSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await AdminService.approveSponsor(id);
      return sendSuccess(res, updated, 'Sponsor approved and activated successfully.');
    } catch (error) {
      next(error);
    }
  },

  async rejectSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await AdminService.rejectSponsor(id);
      return sendSuccess(res, updated, 'Sponsor registration rejected.');
    } catch (error) {
      next(error);
    }
  },

  async toggleUserStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const updated = await AdminService.toggleUserStatus(id);
      return sendSuccess(res, updated, 'User status updated successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getPayments(req: Request, res: Response, next: NextFunction) {
    try {
      const payments = await AdminService.getPaymentIssues();
      return sendSuccess(res, payments, 'Payment issues & split logs retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async getPlatformAttendees(req: Request, res: Response, next: NextFunction) {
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
  },

  async getAttendeeRegistrations(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const data = await AdminService.getAttendeeRegistrations(id);
      return sendSuccess(res, data, 'Attendee registration records retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async deleteUser(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }

      const permanent = req.query.permanent === 'true' || req.body?.permanent === true;
      const reason = typeof req.body?.reason === 'string' ? req.body.reason : undefined;

      const result = await AdminService.deleteUser(id, adminId, { permanent, reason });
      return sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },
};
