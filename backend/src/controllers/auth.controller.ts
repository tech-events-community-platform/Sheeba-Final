import { authCoreHandlers } from './auth/core.controller';
import { authPartnerHandlers } from './auth/partner.controller';

export class AuthController {
  static register = authCoreHandlers.register;
  static verifyRegistrationOtp = authCoreHandlers.verifyRegistrationOtp;
  static resendRegistrationOtp = authCoreHandlers.resendRegistrationOtp;
  static login = authCoreHandlers.login;
  static applyForOrganizer = authCoreHandlers.applyForOrganizer;
  static switchRole = authCoreHandlers.switchRole;
  static getMe = authCoreHandlers.getMe;
  static logout = authCoreHandlers.logout;
  static changePassword = authCoreHandlers.changePassword;
  static forgotPassword = authCoreHandlers.forgotPassword;
  static verifyForgotPasswordOtp = authCoreHandlers.verifyForgotPasswordOtp;
  static resetPassword = authCoreHandlers.resetPassword;
  static googleLogin = authCoreHandlers.googleLogin;

  static registerSponsor = authPartnerHandlers.registerSponsor;
  static loginSponsor = authPartnerHandlers.loginSponsor;
  static googleSponsorLogin = authPartnerHandlers.googleSponsorLogin;
  static sendSponsorOtp = authPartnerHandlers.sendSponsorOtp;
  static verifySponsorOtp = authPartnerHandlers.verifySponsorOtp;
  static resetSponsorPasswordWithOtp = authPartnerHandlers.resetSponsorPasswordWithOtp;
  static addExhibitorRole = authPartnerHandlers.addExhibitorRole;
  static getOrganizerResponseDetails = authPartnerHandlers.getOrganizerResponseDetails;
  static submitOrganizerResponse = authPartnerHandlers.submitOrganizerResponse;
}
