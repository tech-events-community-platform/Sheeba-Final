import type {
  IApplicationAffiliations,
  ISponsorCheckedInAttendeeItem,
  ISponsorEventItem,
  ISponsorPublicProfile,
  ISponsorRelationshipItem,
  SponsorshipDealStatus,
} from '../../types/sponsorship';
import { requestApi } from './client';

export const sponsorshipDealsApi = {
  createApplication: async (data: {
    event_title: string;
    event_type?: string;
    category?: string;
    expected_date: string;
    location: string;
    expected_attendees: number;
    target_audience: string;
    funding_goal: number;
    currency?: string;
    description: string;
    packages?: Array<{ name: string; amount: number; perks: string }>;
    contact_name: string;
    contact_phone: string;
    contact_email: string;
    contact_telegram?: string;
    pitch_deck_url?: string;
    socials?: Record<string, string>;
    affiliations?: IApplicationAffiliations;
  }) => {
    const res = await requestApi('/sponsorships/applications', { method: 'POST', body: JSON.stringify(data) });
    return res.data;
  },

  getMyApplications: async () => {
    const res = await requestApi('/sponsorships/organizer/my-applications');
    return res.data || [];
  },

  deleteApplication: async (id: string) => {
    const res = await requestApi(`/sponsorships/applications/${id}`, { method: 'DELETE' });
    return res.data;
  },

  exploreApplications: async (params?: {
    category?: string;
    search?: string;
    minBudget?: number;
    maxBudget?: number;
    refresh?: boolean;
    skipCache?: boolean;
  }) => {
    const queryParts: string[] = [];
    if (params?.category && params.category !== 'All') queryParts.push(`category=${encodeURIComponent(params.category)}`);
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params?.minBudget) queryParts.push(`minBudget=${encodeURIComponent(params.minBudget)}`);
    if (params?.maxBudget) queryParts.push(`maxBudget=${encodeURIComponent(params.maxBudget)}`);
    if (params?.refresh) queryParts.push('refresh=true');
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi(`/sponsorships/explore${queryStr}`, {
      skipCache: params?.skipCache || params?.refresh,
    });
    return res.data || [];
  },

  getApplication: async (id: string) => {
    const res = await requestApi(`/sponsorships/applications/${id}`);
    return res.data;
  },

  saveDeal: async (data: {
    applicationId: string;
    status: 'INTERESTED' | 'DECLINED';
    package_name?: string;
    pledged_amount?: number;
    sponsor_notes?: string;
  }) => {
    const res = await requestApi('/sponsorships/deals', { method: 'POST', body: JSON.stringify(data) });
    return res.data;
  },

  expressInterestOrDecline: async (data: {
    applicationId: string;
    status: 'INTERESTED' | 'DECLINED';
    package_name?: string;
    pledged_amount?: number;
    sponsor_notes?: string;
  }) => {
    const res = await requestApi('/sponsorships/deals', { method: 'POST', body: JSON.stringify(data) });
    return res.data;
  },

  submitApplication: async (data: {
    applicationId: string;
    package_name: string;
    pledged_amount: number;
    proposal_message: string;
    sponsor_notes?: string;
  }) => {
    const res = await requestApi('/sponsorships/applications/submit', { method: 'POST', body: JSON.stringify(data) });
    return res.data;
  },

  getApprovedSponsorsForPitch: async (pitchId: string) => {
    const res = await requestApi(`/sponsorships/organizer/pitches/${pitchId}/approved-sponsors`);
    return res.data?.approvedSponsors || [];
  },

  getMyDeals: async (status?: string) => {
    const queryStr = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await requestApi(`/sponsorships/sponsor/my-deals${queryStr}`);
    return res.data || [];
  },

  updateDeal: async (dealId: string, data: { status?: SponsorshipDealStatus; sponsor_notes?: string }) => {
    const res = await requestApi(`/sponsorships/deals/${dealId}`, { method: 'PATCH', body: JSON.stringify(data) });
    return res.data;
  },

  getOrganizerMySponsors: async (): Promise<ISponsorRelationshipItem[]> => {
    try {
      const res = await requestApi('/sponsorships/organizer/my-sponsors');
      return res.data || [];
    } catch (err) {
      console.warn('Backend getOrganizerMySponsors fallback:', err);
      return [];
    }
  },

  getSponsorProfile: async (sponsorId: string): Promise<ISponsorPublicProfile> => {
    const res = await requestApi(`/sponsorships/sponsor-profile/${sponsorId}`);
    return res.data;
  },

  acceptDeal: async (dealId: string): Promise<any> => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/accept`, { method: 'PATCH' });
    return res.data;
  },

  rejectDeal: async (dealId: string, reason?: string): Promise<any> => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    });
    return res.data;
  },

  withdrawDeal: async (dealId: string): Promise<any> => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/withdraw`, { method: 'PATCH' });
    return res.data;
  },

  toggleAttendeeSharing: async (dealId: string, allowSharing: boolean): Promise<any> => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/sharing`, {
      method: 'PATCH',
      body: JSON.stringify({ allow_sharing: allowSharing }),
    });
    return res.data;
  },

  getSponsorMyEvents: async (refresh = false): Promise<ISponsorEventItem[]> => {
    try {
      const res = await requestApi('/sponsorships/sponsor/my-events' + (refresh ? '?refresh=true' : ''), {
        skipCache: refresh,
      });
      return res.data || [];
    } catch (err) {
      console.warn('Backend getSponsorMyEvents fallback:', err);
      return [];
    }
  },

  getSponsorCheckedInAttendees: async (
    dealId: string
  ): Promise<{ event_title: string; attendees: ISponsorCheckedInAttendeeItem[] }> => {
    const res = await requestApi(`/sponsorships/sponsor/events/${dealId}/attendees`);
    return res.data || { event_title: '', attendees: [] };
  },
};
