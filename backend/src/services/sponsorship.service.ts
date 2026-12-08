import * as applicationMutations from './sponsorship/applicationMutations.service';
import * as applicationQueries from './sponsorship/applicationQueries.service';
import * as dealPipeline from './sponsorship/dealPipeline.service';
import * as dealInteractions from './sponsorship/dealInteractions.service';
import * as dealQueries from './sponsorship/dealQueries.service';
import * as organizerSponsorView from './sponsorship/organizerSponsorView.service';
import * as dealLifecycle from './sponsorship/dealLifecycle.service';
import * as sponsorEvents from './sponsorship/sponsorEvents.service';
import * as sponsorAttendees from './sponsorship/sponsorAttendees.service';
import * as questionnaireDef from './sponsorship/questionnaireDef.service';
import * as questionnaireResponse from './sponsorship/questionnaireResponse.service';
import * as deliverable from './sponsorship/deliverable.service';

export class SponsorshipService {
  static createApplication = applicationMutations.createApplication;
  static deleteApplication = applicationMutations.deleteApplication;

  static getOrganizerApplications = applicationQueries.getOrganizerApplications;
  static getAllApplicationsForAdmin = applicationQueries.getAllApplicationsForAdmin;
  static getAllOpenApplications = applicationQueries.getAllOpenApplications;
  static getApplicationById = applicationQueries.getApplicationById;

  static submitFormalApplication = dealPipeline.submitFormalApplication;
  static expressInterestOrDecline = dealInteractions.expressInterestOrDecline;
  static updateDealStatus = dealInteractions.updateDealStatus;
  static getSponsorDeals = dealQueries.getSponsorDeals;
  static getApprovedSponsorsForPitch = dealQueries.getApprovedSponsorsForPitch;

  static getOrganizerMySponsors = organizerSponsorView.getOrganizerMySponsors;
  static getSponsorProfile = organizerSponsorView.getSponsorProfile;
  static acceptDeal = dealLifecycle.acceptDeal;
  static rejectDeal = dealLifecycle.rejectDeal;
  static withdrawDeal = dealLifecycle.withdrawDeal;
  static toggleAttendeeSharing = dealLifecycle.toggleAttendeeSharing;

  static getSponsorMyEvents = sponsorEvents.getSponsorMyEvents;
  static getSponsorReportsSummary = sponsorEvents.getSponsorReportsSummary;
  static getSponsorCheckedInAttendees = sponsorAttendees.getSponsorCheckedInAttendees;

  static getSponsorQuestionnaire = questionnaireDef.getSponsorQuestionnaire;
  static saveSponsorQuestionnaire = questionnaireDef.saveSponsorQuestionnaire;
  static recordAttendeeResponse = questionnaireResponse.recordAttendeeResponse;
  static getAttendeeResponse = questionnaireResponse.getAttendeeResponse;
  static getDealResponsesForExport = questionnaireResponse.getDealResponsesForExport;

  static saveDeliverable = deliverable.saveDeliverable;
  static getDeliverablesForSponsor = deliverable.getDeliverablesForSponsor;
  static getDeliverableForDeal = deliverable.getDeliverableForDeal;
  static deleteDeliverable = deliverable.deleteDeliverable;
}
