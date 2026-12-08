import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../../services/auth.service';
import { sendSuccess } from '../../utils/apiResponse';
import { AuthRequest } from '../../types';

export const authCoreHandlers = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.registerUser(req.body);
      const statusCode = result.requireOtp ? 200 : 201;
      return sendSuccess(res, result, result.message || 'User registered successfully.', statusCode);
    } catch (error) {
      next(error);
    }
  },

  async verifyRegistrationOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, otp } = req.body;
      const result = await AuthService.verifyRegistrationOtp({ email, otp });
      sendSuccess(res, result, result.message, 201);
    } catch (error) {
      next(error);
    }
  },

  async resendRegistrationOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;
      const result = await AuthService.resendRegistrationOtp(email);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, password, role } = req.body;
      const result = await AuthService.loginUser({ email, password, role });
      return sendSuccess(res, result, 'Login successful.');
    } catch (error) {
      next(error);
    }
  },

  async applyForOrganizer(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const result = await AuthService.applyForOrganizer(userId, req.body);
      return sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async switchRole(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const { targetRole, password } = req.body;
      const result = await AuthService.switchRole(userId, { targetRole, password });
      return sendSuccess(res, result, 'Role switched successfully.');
    } catch (error) {
      next(error);
    }
  },

  async getMe(req: AuthRequest, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.userId;
      const user = await AuthService.getCurrentUser(userId);
      return sendSuccess(res, user, 'Current user profile retrieved.');
    } catch (error) {
      next(error);
    }
  },

  async logout(req: Request, res: Response) {
    return sendSuccess(
      res,
      null,
      'Logged out successfully. Please clear the session token from client storage.'
    );
  },

  async changePassword(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.userId;
      const { currentPassword, newPassword } = req.body;
      const result = await AuthService.changePassword(userId, currentPassword, newPassword);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email } = req.body;
      const result = await AuthService.forgotPassword(email);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async verifyForgotPasswordOtp(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, otp } = req.body;
      const result = await AuthService.verifyForgotPasswordOtp(email, otp);
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { token, email, otp, newPassword } = req.body;
      const result = await AuthService.resetPassword({ token, email, otp, newPassword });
      sendSuccess(res, result, result.message);
    } catch (error) {
      next(error);
    }
  },

  async googleLogin(req: Request, res: Response, next: NextFunction) {
    try {
      const { credential, role, mode } = req.body;
      const result = await AuthService.loginWithGoogle(credential, role, mode || 'login');
      return sendSuccess(res, result, 'Google authentication successful.');
    } catch (error) {
      next(error);
    }
  },
};
