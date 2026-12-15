export {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  clearApiCache,
  getClientApiCacheStats,
  getDefaultTtlForEndpoint,
  invalidateClientCacheForMutation,
} from './api/cache';
export { requestApi } from './api/client';
export type { RequestApiOptions } from './api/client';
export { submitContactMessage } from './api/community.api';
export type { ContactMessagePayload } from './api/community.api';

import { authCoreApi } from './api/auth.core.api';
import { sponsorshipDealsApi } from './api/sponsorship.deals.api';
import { sponsorshipExtrasApi } from './api/sponsorship.extras.api';
import { eventsApi, getEventTimeStatus } from './api/events.api';
import { registrationApi } from './api/registration.api';
import { checkInApi } from './api/checkIn.api';
import { badgesApi } from './api/badges.api';
import { rosterApi, scannersApi } from './api/scannersRoster.api';
import { reportsApi } from './api/reports.api';
import { searchApi, userAccountApi, usersApi } from './api/account.api';
import { adminUsersApi } from './api/admin.users.api';
import { adminModerationApi } from './api/admin.moderation.api';
import { adminLandingApi } from './api/admin.landing.api';
import { exhibitorsOrganizerApi } from './api/exhibitors.organizer.api';
import { exhibitorsPortalApi } from './api/exhibitors.portal.api';
import { contactApi, recycleBinApi, reviewsApi } from './api/community.api';
import { landingApi } from './api/landing.api';

export const api = {
  auth: authCoreApi,
  sponsorship: {
    ...sponsorshipDealsApi,
    ...sponsorshipExtrasApi,
  },
  events: eventsApi,
  registration: registrationApi,
  getEventTimeStatus,
  checkIn: checkInApi,
  get checkin() {
    return this.checkIn;
  },
  scanners: scannersApi,
  badges: badgesApi,
  roster: rosterApi,
  reports: reportsApi,
  search: searchApi,
  userAccount: userAccountApi,
  get account() {
    return this.userAccount;
  },
  admin: {
    ...adminUsersApi,
    ...adminModerationApi,
    ...adminLandingApi,
  },
  exhibitors: {
    ...exhibitorsOrganizerApi,
    ...exhibitorsPortalApi,
  },
  contact: contactApi,
  reviews: reviewsApi,
  users: usersApi,
  recycleBin: recycleBinApi,
  landing: landingApi,
};
