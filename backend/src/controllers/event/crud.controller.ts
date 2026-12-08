import { Request, Response, NextFunction } from 'express';
import { EventService } from '../../services/event.service';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthRequest } from '../../types';

export const eventCrudHandlers = {
  async createEvent(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const organizerId = req.user!.userId;
      const {
        title,
        description,
        type,
        date,
        startTime,
        endTime,
        location,
        venueName,
        capacity,
        isPaid,
        isPublicized,
        ticketPrice,
        requiresApproval,
        requires_approval,
        customQuestions,
        bannerUrl,
        posterImageUrl,
      } = req.body;

      const event = await EventService.createEvent(organizerId, {
        title,
        description,
        type,
        date,
        startTime,
        endTime,
        location,
        venueName,
        capacity,
        isPaid,
        isPublicized,
        ticketPrice,
        requiresApproval: requiresApproval ?? requires_approval ?? false,
        customQuestions,
        bannerUrl: bannerUrl || posterImageUrl,
        posterImageUrl: posterImageUrl || bannerUrl,
      });

      return sendSuccess(res, event, 'Event created successfully.', 201);
    } catch (error) {
      next(error);
    }
  },

  async getEvents(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const { search, type, status, organizerId, isPublicized } = req.query;

      const isPublicizedQuery = String(isPublicized).toLowerCase() === 'true';
      const isPrivilegedUser = Boolean(req.user && ['admin', 'organizer'].includes(req.user.role?.toLowerCase() || ''));

      let filterPublicized: boolean | undefined = undefined;
      if (!organizerId && !isPrivilegedUser) {
        filterPublicized = true;
      } else if (isPublicizedQuery) {
        filterPublicized = true;
      }

      let effectiveOrganizerId = organizerId as string | undefined;
      if (req.user && req.user.role?.toLowerCase() === 'organizer' && !isPublicizedQuery) {
        effectiveOrganizerId = req.user.userId;
      }

      const events = await EventService.getEvents({
        search: search as string,
        type: type as string,
        status: status as string,
        organizerId: effectiveOrganizerId,
        isPublicized: filterPublicized,
      });

      return sendSuccess(res, events, 'Events retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getEventById(req: Request, res: Response, next: NextFunction) {
    try {
      const identifier = (req.params.id || req.params.token) as string;
      const event = await EventService.getEventById(identifier);

      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }

      return sendSuccess(res, event, 'Event details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getEventByShareToken(req: Request, res: Response, next: NextFunction) {
    try {
      const token = req.params.token as string;
      const event = await EventService.getEventById(token);

      if (!event) {
        return res.status(404).json({ success: false, message: 'Event not found.' });
      }

      return sendSuccess(res, event, 'Event retrieved by share link.');
    } catch (error) {
      next(error);
    }
  },

  async updateEvent(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const eventId = req.params.id as string;
      const userId = req.user!.userId;
      const userRole = req.user!.role;

      const updatedEvent = await EventService.updateEvent(eventId, userId, userRole, req.body);
      return sendSuccess(res, updatedEvent, 'Event updated successfully.');
    } catch (error) {
      next(error);
    }
  },

  async deleteEvent(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const eventId = req.params.id as string;
      const userId = req.user!.userId;
      const userRole = req.user!.role;

      await EventService.deleteEvent(eventId, userId, userRole);
      return sendSuccess(res, null, 'Event deleted successfully.');
    } catch (error) {
      next(error);
    }
  },
};
