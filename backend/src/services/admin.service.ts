import { getDashboardMetrics, getPaymentIssues } from './admin/dashboard.service';
import { getUsersList } from './admin/usersList.service';
import {
  approveOrganizer,
  rejectOrganizer,
  requestOrganizerInfo,
  getOrganizerDetails,
} from './admin/organizerReview.service';
import { approveSponsor, rejectSponsor, getSponsorDetails } from './admin/sponsorReview.service';
import { toggleUserStatus, deleteUser } from './admin/userLifecycle.service';
import {
  getSponsorshipApplications,
  getSponsorshipApplicationDetail,
} from './admin/sponsorshipApp.service';
import {
  approveSponsorshipApplication,
  rejectSponsorshipApplication,
} from './admin/sponsorshipDecision.service';
import {
  getPublicizedEventsForModeration,
  takedownEventPublicity,
  restoreEventPublicity,
} from './admin/eventModeration.service';
import {
  getOrganizerPitchesForModeration,
  takedownOrganizerPitch,
  restoreOrganizerPitch,
  getContentModerationHistory,
} from './admin/pitchModeration.service';
import { getPlatformAttendees, getAttendeeRegistrations } from './admin/attendees.service';

export class AdminService {
  static getDashboardMetrics = getDashboardMetrics;
  static getPaymentIssues = getPaymentIssues;
  static getUsersList = getUsersList;
  static approveOrganizer = approveOrganizer;
  static rejectOrganizer = rejectOrganizer;
  static requestOrganizerInfo = requestOrganizerInfo;
  static getOrganizerDetails = getOrganizerDetails;
  static approveSponsor = approveSponsor;
  static rejectSponsor = rejectSponsor;
  static getSponsorDetails = getSponsorDetails;
  static toggleUserStatus = toggleUserStatus;
  static deleteUser = deleteUser;
  static getSponsorshipApplications = getSponsorshipApplications;
  static getSponsorshipApplicationDetail = getSponsorshipApplicationDetail;
  static approveSponsorshipApplication = approveSponsorshipApplication;
  static rejectSponsorshipApplication = rejectSponsorshipApplication;
  static getPublicizedEventsForModeration = getPublicizedEventsForModeration;
  static takedownEventPublicity = takedownEventPublicity;
  static restoreEventPublicity = restoreEventPublicity;
  static getOrganizerPitchesForModeration = getOrganizerPitchesForModeration;
  static takedownOrganizerPitch = takedownOrganizerPitch;
  static restoreOrganizerPitch = restoreOrganizerPitch;
  static getContentModerationHistory = getContentModerationHistory;
  static getPlatformAttendees = getPlatformAttendees;
  static getAttendeeRegistrations = getAttendeeRegistrations;
}
