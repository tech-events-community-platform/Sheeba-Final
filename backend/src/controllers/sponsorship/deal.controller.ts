import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../types';
import { SponsorshipService } from '../../services/sponsorship.service';
import { sendSuccess, sendError } from '../../utils/apiResponse';

export const sponsorshipDealHandlers = {
  async expressInterestOrDecline(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const { applicationId, status = 'INTERESTED', package_name, pledged_amount, sponsor_notes, proposal_message } = req.body;

      if (proposal_message && proposal_message.trim()) {
        const deal = await SponsorshipService.submitFormalApplication(sponsorId, {
          applicationId,
          package_name: package_name || 'Standard',
          pledged_amount: pledged_amount ? Number(pledged_amount) : 0,
          proposal_message: proposal_message.trim(),
          sponsor_notes,
        });
        sendSuccess(res, deal, 'Formal sponsorship application submitted and pending review.', 201);
        return;
      }

      const deal = await SponsorshipService.expressInterestOrDecline(sponsorId, applicationId, status, {
        package_name,
        pledged_amount,
        sponsor_notes,
        proposal_message,
      });

      const message =
        status === 'INTERESTED'
          ? 'Application marked as Interested.'
          : status === 'DECLINED'
          ? 'Application marked as Declined.'
          : 'Deal status updated.';

      sendSuccess(res, deal, message);
    } catch (error) {
      next(error);
    }
  },

  async getMyDeals(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const status = req.query.status as any;
      const deals = await SponsorshipService.getSponsorDeals(sponsorId, status);
      sendSuccess(res, deals, 'Sponsor deals retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async updateDeal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const dealId = req.params.id as string;
      const { status, sponsor_notes, proposal_message } = req.body;

      const deal = await SponsorshipService.updateDealStatus(dealId, sponsorId, status, sponsor_notes, proposal_message);
      sendSuccess(res, deal, `Deal status updated to ${status}.`);
    } catch (error) {
      next(error);
    }
  },

  async getOrganizerMySponsors(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const sponsors = await SponsorshipService.getOrganizerMySponsors(organizerId);
      sendSuccess(res, sponsors, 'Organizer sponsors and deals retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getSponsorProfile(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.params.sponsorId as string;
      if (!sponsorId) {
        sendError(res, 'Sponsor ID is required.', 400);
        return;
      }

      const profile = await SponsorshipService.getSponsorProfile(sponsorId);
      sendSuccess(res, profile, 'Sponsor profile retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async acceptDeal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      const dealId = req.params.id as string;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const deal = await SponsorshipService.acceptDeal(dealId, organizerId);
      sendSuccess(res, deal, 'Sponsorship deal accepted successfully.');
    } catch (error) {
      next(error);
    }
  },

  async rejectDeal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      const dealId = req.params.id as string;
      const reason = req.body?.reason;
      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const deal = await SponsorshipService.rejectDeal(dealId, organizerId, reason);
      sendSuccess(res, deal, 'Sponsorship interest rejected.');
    } catch (error) {
      next(error);
    }
  },

  async withdrawDeal(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      const dealId = req.params.id as string;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const deal = await SponsorshipService.withdrawDeal(dealId, sponsorId);
      sendSuccess(res, deal, 'Sponsorship interest withdrawn successfully.');
    } catch (error) {
      next(error);
    }
  },

  async toggleAttendeeSharing(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const organizerId = req.user?.userId;
      const dealId = req.params.id as string;
      const allowSharing = Boolean(req.body?.allow_sharing);

      if (!organizerId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const result = await SponsorshipService.toggleAttendeeSharing(dealId, organizerId, allowSharing);
      const msg = allowSharing
        ? 'Attendee-information sharing successfully enabled for this sponsor.'
        : 'Attendee-information sharing revoked for this sponsor.';
      sendSuccess(res, result, msg);
    } catch (error) {
      next(error);
    }
  },

  async getSponsorMyEvents(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const events = await SponsorshipService.getSponsorMyEvents(sponsorId);
      sendSuccess(res, events, 'Sponsor events retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getSponsorCheckedInAttendees(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const sponsorId = req.user?.userId;
      const dealId = req.params.id as string;

      if (!sponsorId) {
        sendError(res, 'Authentication required.', 401);
        return;
      }

      const result = await SponsorshipService.getSponsorCheckedInAttendees(dealId, sponsorId);
      sendSuccess(res, result, 'Checked-in attendees retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },
};
