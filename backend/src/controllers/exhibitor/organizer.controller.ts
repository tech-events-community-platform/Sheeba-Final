import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../types';
import { ExhibitorService } from '../../services/exhibitor.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const exhibitorOrganizerHandlers = {
  async getExhibitorCall(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const eventId = String(req.params.eventId);
      const call = await ExhibitorService.getExhibitorCall(eventId);
      sendSuccess(res, call, 'Exhibitor call settings retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async upsertExhibitorCall(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const eventId = String(req.params.eventId);
      const isAdmin = req.user?.role?.toLowerCase() === 'admin';

      const call = await ExhibitorService.upsertExhibitorCall(organizerId, eventId, req.body, isAdmin);
      sendSuccess(res, call, 'Exhibitor call settings updated successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getEventVendors(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const eventId = String(req.params.eventId);
      const { search, source, status } = req.query as { search?: string; source?: string; status?: string };
      const isAdmin = req.user?.role?.toLowerCase() === 'admin';

      const result = await ExhibitorService.getEventVendors(organizerId, eventId, { search, source, status }, isAdmin);
      sendSuccess(res, result, 'Event vendors retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async addManualVendor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const eventId = String(req.params.eventId);
      const isAdmin = req.user?.role?.toLowerCase() === 'admin';

      const vendor = await ExhibitorService.addManualVendor(organizerId, eventId, req.body, isAdmin);
      sendSuccess(res, vendor, 'Vendor added to event roster successfully.', 201);
    } catch (error) {
      next(error);
    }
  },

  async updateVendor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const eventId = String(req.params.eventId);
      const vendorId = String(req.params.vendorId);
      const isAdmin = req.user?.role?.toLowerCase() === 'admin';

      const vendor = await ExhibitorService.updateVendor(organizerId, eventId, vendorId, req.body, isAdmin);
      sendSuccess(res, vendor, 'Vendor details updated successfully.');
    } catch (error) {
      next(error);
    }
  },

  async deleteVendor(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const eventId = String(req.params.eventId);
      const vendorId = String(req.params.vendorId);
      const isAdmin = req.user?.role?.toLowerCase() === 'admin';

      await ExhibitorService.deleteVendor(organizerId, eventId, vendorId, isAdmin);
      sendSuccess(res, null, 'Vendor removed from event successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getVendorReceiptHistory(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const eventId = String(req.params.eventId);
      const vendorId = String(req.params.vendorId);
      const isAdmin = req.user?.role?.toLowerCase() === 'admin';

      const history = await ExhibitorService.getVendorReceiptHistory(organizerId, eventId, vendorId, isAdmin);
      sendSuccess(res, history, 'Vendor receipt history retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async verifyBoothReceipt(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const eventId = String(req.params.eventId);
      const vendorId = String(req.params.vendorId);
      const isAdmin = req.user?.role?.toLowerCase() === 'admin';

      const result = await ExhibitorService.verifyBoothReceipt(organizerId, eventId, vendorId, req.body, isAdmin);
      sendSuccess(res, result, 'Booth payment receipt verified and booth confirmed successfully.');
    } catch (error) {
      next(error);
    }
  },

  async rejectBoothReceipt(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }
      const eventId = String(req.params.eventId);
      const vendorId = String(req.params.vendorId);
      const isAdmin = req.user?.role?.toLowerCase() === 'admin';

      const result = await ExhibitorService.rejectBoothReceipt(organizerId, eventId, vendorId, req.body, isAdmin);
      sendSuccess(res, result, 'Booth payment receipt rejected successfully.');
    } catch (error) {
      next(error);
    }
  },
};
