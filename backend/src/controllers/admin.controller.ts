import { adminUsersHandlers } from './admin/users.controller';
import { adminModerationHandlers } from './admin/moderation.controller';
import { adminSubscriptionHandlers } from './admin/subscription.controller';

export class AdminController {
  static getDashboard = adminUsersHandlers.getDashboard;
  static getUsers = adminUsersHandlers.getUsers;
  static getSponsorDetails = adminUsersHandlers.getSponsorDetails;
  static approveOrganizer = adminUsersHandlers.approveOrganizer;
  static rejectOrganizer = adminUsersHandlers.rejectOrganizer;
  static requestOrganizerInfo = adminUsersHandlers.requestOrganizerInfo;
  static getOrganizerDetails = adminUsersHandlers.getOrganizerDetails;
  static approveSponsor = adminUsersHandlers.approveSponsor;
  static rejectSponsor = adminUsersHandlers.rejectSponsor;
  static toggleUserStatus = adminUsersHandlers.toggleUserStatus;
  static getPayments = adminUsersHandlers.getPayments;
  static getPlatformAttendees = adminUsersHandlers.getPlatformAttendees;
  static getAttendeeRegistrations = adminUsersHandlers.getAttendeeRegistrations;
  static deleteUser = adminUsersHandlers.deleteUser;

  static getSponsorshipApplications = adminModerationHandlers.getSponsorshipApplications;
  static getSponsorshipApplicationDetail = adminModerationHandlers.getSponsorshipApplicationDetail;
  static approveSponsorshipApplication = adminModerationHandlers.approveSponsorshipApplication;
  static rejectSponsorshipApplication = adminModerationHandlers.rejectSponsorshipApplication;
  static getPublicizedEventsForModeration = adminModerationHandlers.getPublicizedEventsForModeration;
  static takedownEventPublicity = adminModerationHandlers.takedownEventPublicity;
  static restoreEventPublicity = adminModerationHandlers.restoreEventPublicity;
  static getOrganizerPitchesForModeration = adminModerationHandlers.getOrganizerPitchesForModeration;
  static takedownOrganizerPitch = adminModerationHandlers.takedownOrganizerPitch;
  static restoreOrganizerPitch = adminModerationHandlers.restoreOrganizerPitch;
  static getContentModerationHistory = adminModerationHandlers.getContentModerationHistory;
  static getAuditLogs = adminModerationHandlers.getAuditLogs;

  static getAllSubscriptions = adminSubscriptionHandlers.getAllSubscriptions;
  static getOrganizerSubscription = adminSubscriptionHandlers.getOrganizerSubscription;
  static updateOrganizerAllowance = adminSubscriptionHandlers.updateOrganizerAllowance;
  static getAllowanceHistory = adminSubscriptionHandlers.getAllowanceHistory;
}
