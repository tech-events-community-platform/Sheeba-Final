import { NextFunction, Request, Response } from 'express';
import { AuthRequest } from '../types';
import { LandingPageService } from '../services/landing.service';
import { sendError, sendSuccess } from '../utils/apiResponse';

export class LandingController {
  static async getPublished(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await LandingPageService.getPublished();
      return sendSuccess(res, data, 'Published landing page content retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async getAdminState(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const data = await LandingPageService.getAdminState();
      return sendSuccess(res, data, 'Landing page admin state retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async saveDraft(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const { content, expectedUpdatedAt } = req.body;
      const updated = await LandingPageService.saveDraft({
        content,
        adminId,
        expectedUpdatedAt,
      });
      return sendSuccess(res, updated, 'Landing page draft saved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async publishDraft(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const { changeSummary, expectedUpdatedAt } = req.body || {};
      const published = await LandingPageService.publishDraft({
        adminId,
        changeSummary,
        expectedUpdatedAt,
      });
      return sendSuccess(res, published, 'Landing page content published successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async restoreOriginal(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const { changeSummary, expectedUpdatedAt } = req.body || {};
      const restored = await LandingPageService.restoreBaselineToDraft({
        adminId,
        changeSummary,
        expectedUpdatedAt,
      });
      return sendSuccess(
        res,
        restored,
        'Original baseline restored into draft. Publish when ready to make it live.'
      );
    } catch (error) {
      next(error);
    }
  }

  static async getVersions(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? Number(req.query.page) : 1;
      const limit = req.query.limit ? Number(req.query.limit) : 20;
      const data = await LandingPageService.getVersions({ page, limit });
      return sendSuccess(res, data, 'Landing page version history retrieved successfully.');
    } catch (error) {
      next(error);
    }
  }

  static async restoreVersion(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const adminId = req.user?.userId;
      if (!adminId) {
        return sendError(res, 'Authentication required.', 401);
      }
      const versionId = req.params.versionId as string;
      const { expectedUpdatedAt } = req.body || {};
      const { state, restoredFromVersion } = await LandingPageService.restoreVersionToDraft({
        versionId,
        adminId,
        expectedUpdatedAt,
      });
      return sendSuccess(
        res,
        state,
        `Version ${restoredFromVersion} restored into draft. Publish when ready to make it live.`
      );
    } catch (error) {
      next(error);
    }
  }
}
