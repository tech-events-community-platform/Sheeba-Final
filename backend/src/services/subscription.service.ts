import {
  getOrganizerSubscription,
  initializeOrganizerSubscription,
  getAllSubscriptions,
} from './subscription/subscriptionQueries';
import {
  EVENT_LIMIT_REACHED_MESSAGE,
  validateCanCreateEvent,
  syncEventsUsed,
} from './subscription/subscriptionValidation';
import {
  updateAllowance,
  getAllowanceHistory,
} from './subscription/subscriptionAllowance';

export { EVENT_LIMIT_REACHED_MESSAGE };

export class SubscriptionService {
  static getOrganizerSubscription = getOrganizerSubscription;
  static initializeSubscription = initializeOrganizerSubscription;
  static validateCanCreateEvent = validateCanCreateEvent;
  static syncEventsUsed = syncEventsUsed;
  static getAllSubscriptions = getAllSubscriptions;
  static updateAllowance = updateAllowance;
  static getAllowanceHistory = getAllowanceHistory;
}
