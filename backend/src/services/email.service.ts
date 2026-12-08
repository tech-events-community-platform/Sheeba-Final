import { clearMockDispatchedEmails, EmailAttachment, emailTestState } from './email/emailClient';
import * as authEmails from './email/authEmails';
import * as registrationEmails from './email/registrationEmails';
import * as manualNewUserEmail from './email/manualNewUserEmail';
import * as sponsorEmails from './email/sponsorEmails';
import * as sponsorshipDealEmails from './email/sponsorshipDealEmails';
import * as organizerAdminEmails from './email/organizerAdminEmails';
import * as contactAndScannerEmails from './email/contactAndScannerEmails';
import * as eventApplicationEmails from './email/eventApplicationEmails';
import * as moderationEmails from './email/moderationEmails';

export type { EmailAttachment };

export class EmailService {
  public static get mockDispatchedEmails() {
    return emailTestState.mockDispatchedEmails;
  }
  public static set mockDispatchedEmails(val) {
    emailTestState.mockDispatchedEmails = val;
  }

  public static clearMockDispatchedEmails = clearMockDispatchedEmails;

  static sendAttendeeRegistrationOtpEmail = authEmails.sendAttendeeRegistrationOtpEmail;
  static sendForgotPasswordOtpEmail = authEmails.sendForgotPasswordOtpEmail;
  static sendPasswordChangedNotificationEmail = authEmails.sendPasswordChangedNotificationEmail;
  static sendWelcomeEmail = authEmails.sendWelcomeEmail;
  static sendPasswordResetEmail = authEmails.sendPasswordResetEmail;

  static sendRegistrationConfirmationEmail = registrationEmails.sendRegistrationConfirmationEmail;
  static sendManualRegistrationTicketEmail = registrationEmails.sendManualRegistrationTicketEmail;
  static sendManualRegistrationExistingUserEmail = registrationEmails.sendManualRegistrationExistingUserEmail;
  static sendManualRegistrationNewUserEmail = manualNewUserEmail.sendManualRegistrationNewUserEmail;

  static sendSponsorOtpEmail = sponsorEmails.sendSponsorOtpEmail;
  static sendSponsorApplicationReceivedEmail = sponsorEmails.sendSponsorApplicationReceivedEmail;
  static sendSponsorApprovalEmail = sponsorEmails.sendSponsorApprovalEmail;
  static sendSponsorRejectionEmail = sponsorEmails.sendSponsorRejectionEmail;
  static sendSponsorshipApplicationSubmittedEmail = sponsorEmails.sendSponsorshipApplicationSubmittedEmail;

  static sendSponsorshipApplicationApprovedEmail = sponsorshipDealEmails.sendSponsorshipApplicationApprovedEmail;
  static sendOrganizerSponsorApprovedNotificationEmail = sponsorshipDealEmails.sendOrganizerSponsorApprovedNotificationEmail;
  static sendSponsorshipApplicationRejectedEmail = sponsorshipDealEmails.sendSponsorshipApplicationRejectedEmail;

  static sendOrganizerApprovalEmail = organizerAdminEmails.sendOrganizerApprovalEmail;
  static sendOrganizerRejectionEmail = organizerAdminEmails.sendOrganizerRejectionEmail;
  static sendOrganizerInfoRequestedEmail = organizerAdminEmails.sendOrganizerInfoRequestedEmail;

  static sendContactUsNotification = contactAndScannerEmails.sendContactUsNotification;
  static sendContactAcknowledgmentEmail = contactAndScannerEmails.sendContactAcknowledgmentEmail;
  static sendScannerAssignmentExistingUserEmail = contactAndScannerEmails.sendScannerAssignmentExistingUserEmail;
  static sendScannerAssignmentNewUserEmail = contactAndScannerEmails.sendScannerAssignmentNewUserEmail;

  static sendApplicationSubmittedPendingEmail = eventApplicationEmails.sendApplicationSubmittedPendingEmail;
  static sendApplicationApprovedEmail = eventApplicationEmails.sendApplicationApprovedEmail;
  static sendApplicationRejectedEmail = eventApplicationEmails.sendApplicationRejectedEmail;

  static sendEventPublicityTakedownNotificationEmail = moderationEmails.sendEventPublicityTakedownNotificationEmail;
  static sendPitchTakedownNotificationEmail = moderationEmails.sendPitchTakedownNotificationEmail;
}
