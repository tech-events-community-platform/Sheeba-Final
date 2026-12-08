import { sponsorshipApplicationHandlers } from './sponsorship/application.controller';
import { sponsorshipDealHandlers } from './sponsorship/deal.controller';
import { sponsorshipEngagementHandlers } from './sponsorship/engagement.controller';

export class SponsorshipController {
  static createApplication = sponsorshipApplicationHandlers.createApplication;
  static getMyApplications = sponsorshipApplicationHandlers.getMyApplications;
  static exploreApplications = sponsorshipApplicationHandlers.exploreApplications;
  static getApplication = sponsorshipApplicationHandlers.getApplication;
  static submitFormalApplication = sponsorshipApplicationHandlers.submitFormalApplication;
  static getApprovedSponsorsForPitch = sponsorshipApplicationHandlers.getApprovedSponsorsForPitch;
  static deleteApplication = sponsorshipApplicationHandlers.deleteApplication;
  static getApplicationsForAdmin = sponsorshipApplicationHandlers.getApplicationsForAdmin;

  static expressInterestOrDecline = sponsorshipDealHandlers.expressInterestOrDecline;
  static getMyDeals = sponsorshipDealHandlers.getMyDeals;
  static updateDeal = sponsorshipDealHandlers.updateDeal;
  static getOrganizerMySponsors = sponsorshipDealHandlers.getOrganizerMySponsors;
  static getSponsorProfile = sponsorshipDealHandlers.getSponsorProfile;
  static acceptDeal = sponsorshipDealHandlers.acceptDeal;
  static rejectDeal = sponsorshipDealHandlers.rejectDeal;
  static withdrawDeal = sponsorshipDealHandlers.withdrawDeal;
  static toggleAttendeeSharing = sponsorshipDealHandlers.toggleAttendeeSharing;
  static getSponsorMyEvents = sponsorshipDealHandlers.getSponsorMyEvents;
  static getSponsorCheckedInAttendees = sponsorshipDealHandlers.getSponsorCheckedInAttendees;

  static getSponsorQuestionnaire = sponsorshipEngagementHandlers.getSponsorQuestionnaire;
  static saveSponsorQuestionnaire = sponsorshipEngagementHandlers.saveSponsorQuestionnaire;
  static recordAttendeeResponse = sponsorshipEngagementHandlers.recordAttendeeResponse;
  static getAttendeeResponse = sponsorshipEngagementHandlers.getAttendeeResponse;
  static getSponsorReportsSummary = sponsorshipEngagementHandlers.getSponsorReportsSummary;
  static getDealResponsesExport = sponsorshipEngagementHandlers.getDealResponsesExport;
  static saveDeliverable = sponsorshipEngagementHandlers.saveDeliverable;
  static getMyDeliverables = sponsorshipEngagementHandlers.getMyDeliverables;
  static getDealDeliverable = sponsorshipEngagementHandlers.getDealDeliverable;
  static deleteDeliverable = sponsorshipEngagementHandlers.deleteDeliverable;
}
