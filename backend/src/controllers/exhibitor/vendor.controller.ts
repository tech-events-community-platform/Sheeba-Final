import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../types';
import { ExhibitorService } from '../../services/exhibitor.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const exhibitorVendorHandlers = {
  async getPublicEventExhibitors(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const eventId = String(req.params.eventId);
      const exhibitors = await ExhibitorService.getPublicEventExhibitors(eventId);
      sendSuccess(res, exhibitors, 'Public exhibitors retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async exploreOpenCalls(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { category, search } = req.query as { category?: string; search?: string };
      const calls = await ExhibitorService.exploreOpenCalls({ category, search });
      sendSuccess(res, calls, 'Open exhibitor calls retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async applyForBooth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const eventId = String(req.params.eventId);
      const userId = req.user?.userId;

      if (!userId) {
        sendError(res, 'Authentication required. Please log in as an exhibitor to apply.', 401);
        return;
      }

      const application = await ExhibitorService.applyForBooth(userId, eventId, req.body);
      sendSuccess(res, application, 'Exhibitor application submitted successfully. Status: Under Review.', 201);
    } catch (error) {
      next(error);
    }
  },

  async getMyBooths(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const booths = await ExhibitorService.getMyBooths(userId);
      sendSuccess(res, booths, 'Exhibitor booths retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async payForBooth(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const vendorId = String(req.params.vendorId);
      const paidVendor = await ExhibitorService.payForBooth(userId, vendorId, req.body);
      sendSuccess(res, paidVendor, 'Booth payment processed and confirmed successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getBoothVisitors(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const vendorId = String(req.params.vendorId);
      const visitors = await ExhibitorService.getBoothVisitors(userId, vendorId);
      sendSuccess(res, visitors, 'Booth visitors retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async addBoothVisitor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const vendorId = String(req.params.vendorId);
      const visitor = await ExhibitorService.addBoothVisitor(userId, vendorId, req.body);
      sendSuccess(res, visitor, 'Booth visitor logged successfully.', 201);
    } catch (error) {
      next(error);
    }
  },

  async deleteBoothVisitor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const vendorId = String(req.params.vendorId);
      const visitorId = String(req.params.visitorId);
      await ExhibitorService.deleteBoothVisitor(userId, vendorId, visitorId);
      sendSuccess(res, null, 'Booth visitor deleted successfully.');
    } catch (error) {
      next(error);
    }
  },

  async submitBoothReceipt(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const vendorId = String(req.params.vendorId);
      const result = await ExhibitorService.submitBoothReceipt(userId, vendorId, req.body);
      sendSuccess(res, result, 'Payment receipt submitted successfully.', 201);
    } catch (error) {
      next(error);
    }
  },

  async getBoothReceiptHistory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const vendorId = String(req.params.vendorId);
      const history = await ExhibitorService.getBoothReceiptHistory(userId, vendorId);
      sendSuccess(res, history, 'Booth receipt history retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },
};
