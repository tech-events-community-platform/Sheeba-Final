import type { SponsorProfileAndPreferences, SponsorRecommendationsResponse } from '../../types/matching';
import { requestApi } from './client';

export const sponsorshipExtrasApi = {
  getSponsorQuestionnaire: async (dealId: string): Promise<any> => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/questionnaire`);
    return res.data;
  },

  saveSponsorQuestionnaire: async (dealId: string, data: { title?: string; questions: any[] }): Promise<any> => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/questionnaire`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  getAttendeeResponse: async (dealId: string, attendeeId: string): Promise<any> => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/attendees/${attendeeId}/response`);
    return res.data;
  },

  recordAttendeeResponse: async (
    dealId: string,
    attendeeId: string,
    data: { answers: Record<string, any>; status?: 'COMPLETED' | 'DRAFT' }
  ): Promise<any> => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/attendees/${attendeeId}/record`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  getReportsSummary: async (): Promise<{
    total_granted_events: number;
    total_responses_recorded: number;
    events: Array<{
      deal_id: string;
      event_title: string;
      expected_date: string;
      location: string;
      checked_in_count: number;
      responses_count: number;
      status: string;
    }>;
  }> => {
    const res = await requestApi('/sponsorships/sponsor/reports/summary');
    return res.data || { total_granted_events: 0, total_responses_recorded: 0, events: [] };
  },

  getRecommendations: async (params?: {
    limit?: number;
    objective?: string;
    category?: string;
    location?: string;
  }): Promise<SponsorRecommendationsResponse> => {
    const queryParts: string[] = [];
    if (params?.limit) queryParts.push(`limit=${encodeURIComponent(params.limit)}`);
    if (params?.objective) queryParts.push(`objective=${encodeURIComponent(params.objective)}`);
    if (params?.category) queryParts.push(`category=${encodeURIComponent(params.category)}`);
    if (params?.location) queryParts.push(`location=${encodeURIComponent(params.location)}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi(`/sponsorships/recommendations${queryStr}`);
    return res.data;
  },

  getPreferences: async (): Promise<SponsorProfileAndPreferences> => {
    const res = await requestApi('/sponsorships/preferences');
    return res.data;
  },

  updatePreferences: async (payload: any): Promise<SponsorProfileAndPreferences> => {
    const res = await requestApi('/sponsorships/preferences', { method: 'PUT', body: JSON.stringify(payload) });
    return res.data;
  },

  getMyDeliverables: async () => {
    const res = await requestApi('/sponsorships/sponsor/deliverables');
    return res.data || [];
  },

  saveDeliverable: async (payload: any) => {
    const res = await requestApi('/sponsorships/sponsor/deliverables', { method: 'POST', body: JSON.stringify(payload) });
    return res.data;
  },

  getDealDeliverable: async (dealId: string) => {
    const res = await requestApi(`/sponsorships/deals/${dealId}/deliverables`);
    return res.data;
  },

  deleteDeliverable: async (id: string) => {
    const res = await requestApi(`/sponsorships/sponsor/deliverables/${id}`, { method: 'DELETE' });
    return res.data;
  },
};
