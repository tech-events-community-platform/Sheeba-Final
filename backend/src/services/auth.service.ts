import { formatUserResponse, computeUserStats } from './auth/userFormatter';
import { registerUser } from './auth/registration.service';
import { verifyRegistrationOtp, resendRegistrationOtp } from './auth/otpHelper';
import { loginUser, getCurrentUser } from './auth/login.service';
import {
  applyForOrganizer,
  getOrganizerResponseDetails,
  submitOrganizerResponse,
} from './auth/organizerApplication.service';
import { switchRole, addExhibitorRole } from './auth/roleSwitch.service';
import {
  forgotPassword,
  verifyForgotPasswordOtp,
  resetPassword,
  changePassword,
} from './auth/password.service';
import { loginWithGoogle, loginSponsorWithGoogle } from './auth/googleAuth.service';
import {
  registerSponsor,
  sendPasswordResetOtp,
  verifySponsorOtp,
  verifyOtpAndResetPassword,
} from './auth/sponsorAuth.service';

export class AuthService {
  static formatUserResponse = formatUserResponse;
  static computeUserStats = computeUserStats;
  static registerUser = registerUser;
  static verifyRegistrationOtp = verifyRegistrationOtp;
  static resendRegistrationOtp = resendRegistrationOtp;
  static loginUser = loginUser;
  static getCurrentUser = getCurrentUser;
  static applyForOrganizer = applyForOrganizer;
  static switchRole = switchRole;
  static addExhibitorRole = addExhibitorRole;
  static forgotPassword = forgotPassword;
  static verifyForgotPasswordOtp = verifyForgotPasswordOtp;
  static resetPassword = resetPassword;
  static loginWithGoogle = loginWithGoogle;
  static registerSponsor = registerSponsor;
  static loginSponsorWithGoogle = loginSponsorWithGoogle;
  static sendPasswordResetOtp = sendPasswordResetOtp;
  static verifySponsorOtp = verifySponsorOtp;
  static verifyOtpAndResetPassword = verifyOtpAndResetPassword;
  static changePassword = changePassword;
  static getOrganizerResponseDetails = getOrganizerResponseDetails;
  static submitOrganizerResponse = submitOrganizerResponse;
}
