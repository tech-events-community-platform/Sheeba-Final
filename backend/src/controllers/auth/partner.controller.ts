import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../services/auth.service';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthRequest } from '../../types';

export const authPartnerHandlers = {
  async registerSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.registerSponsor(req.body);
      return sendSuccess(res, result, result.message, 201);
    } catch (error) {
      next(error);
    }
  },

  async loginSponsor(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password } = req.body;
      const result = await AuthService.loginUser({ email, password, role: 'sponsor' });
      return sendSuccess(res, result, 'Sponsor login successful.');
    } catch (error) {
      next(error);
    }
  },

  async googleSponsorLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const { credential, mode, company_name, industry_category, company_phone, company_website } = req.body;
      const result = await AuthService.loginSponsorWithGoogle(credential, mode || 'login', {
        company_name,
        industry_category,
        company_phone,
        company_website,
      });
      return sendSuccess(res, result, 'Sponsor Google authentication successful.');
    } catch (error) {
      next(error);
    }
  },

  async sendSponsorOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;
      const result = await AuthService.sendPasswordResetOtp(email);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async verifySponsorOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, otp } = req.body;
      const result = await AuthService.verifySponsorOtp(email, otp);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async resetSponsorPasswordWithOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, otp, newPassword } = req.body;
      const result = await AuthService.verifyOtpAndResetPassword(email, otp, newPassword);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async addExhibitorRole(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { companyName, industryCategory, companyPhone, companyWebsite, exhibitorDescription, password } = req.body;
      const result = await AuthService.addExhibitorRole(userId, {
        companyName,
        industryCategory,
        companyPhone,
        companyWebsite,
        exhibitorDescription,
        password,
      });
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async getOrganizerResponseDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const token =
        (req.query.token as string) ||
        (req.headers.authorization ? req.headers.authorization.replace(/^Bearer\s+/, '') : undefined);
      const authenticatedUserId = (req as AuthRequest).user?.userId;
      const result = await AuthService.getOrganizerResponseDetails(token, authenticatedUserId);
      sendSuccess(res, result, 'Organizer response details retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  async submitOrganizerResponse(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const authenticatedUserId = (req as AuthRequest).user?.userId;
      const result = await AuthService.submitOrganizerResponse({
        ...req.body,
        authenticatedUserId,
      });
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },
};
