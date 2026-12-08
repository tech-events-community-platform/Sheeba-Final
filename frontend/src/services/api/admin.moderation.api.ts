import { requestApi } from './client';

export const adminModerationApi = {
  getPublicizedEventsForModeration: async (params?: { search?: string; status?: string; page?: number; limit?: number }) => {
    const queryParts: string[] = [];
    if (params?.status && params.status !== 'ALL') queryParts.push(`status=${encodeURIComponent(params.status)}`);
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi(`/admin/moderation/events${queryStr}`);
    return res.data || { events: [], total: 0, page: 1, totalPages: 1 };
  },

  takedownEventPublicity: async (eventId: string, reason: string) => {
    const res = await requestApi(`/admin/moderation/events/${eventId}/takedown`, { method: 'POST', body: JSON.stringify({ reason }) });
    return res.data;
  },

  restoreEventPublicity: async (eventId: string, reason?: string) => {
    const res = await requestApi(`/admin/moderation/events/${eventId}/restore`, { method: 'POST', body: JSON.stringify({ reason }) });
    return res.data;
  },

  getOrganizerPitchesForModeration: async (params?: { search?: string; status?: string; page?: number; limit?: number }) => {
    const queryParts: string[] = [];
    if (params?.status && params.status !== 'ALL') queryParts.push(`status=${encodeURIComponent(params.status)}`);
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi(`/admin/moderation/pitches${queryStr}`);
    return res.data || { pitches: [], total: 0, page: 1, totalPages: 1 };
  },

  takedownOrganizerPitch: async (pitchId: string, reason: string) => {
    const res = await requestApi(`/admin/moderation/pitches/${pitchId}/takedown`, { method: 'POST', body: JSON.stringify({ reason }) });
    return res.data;
  },

  restoreOrganizerPitch: async (pitchId: string, reason?: string) => {
    const res = await requestApi(`/admin/moderation/pitches/${pitchId}/restore`, { method: 'POST', body: JSON.stringify({ reason }) });
    return res.data;
  },

  getContentModerationHistory: async (params?: { contentType?: string; contentId?: string; limit?: number }) => {
    const queryParts: string[] = [];
    if (params?.contentType) queryParts.push(`contentType=${encodeURIComponent(params.contentType)}`);
    if (params?.contentId) queryParts.push(`contentId=${encodeURIComponent(params.contentId)}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi(`/admin/moderation/history${queryStr}`);
    return res.data || [];
  },

  getAuditLogs: async (params?: { page?: number; limit?: number; search?: string; category?: string; action?: string }) => {
    const queryParts: string[] = [];
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params?.category && params.category !== 'ALL') queryParts.push(`category=${encodeURIComponent(params.category)}`);
    if (params?.action && params.action !== 'ALL') queryParts.push(`action=${encodeURIComponent(params.action)}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi<{ success: boolean; data: any }>(`/admin/audit-logs${queryStr}`);
    return res.data || { logs: [], pagination: { page: 1, limit: 15, total: 0, totalPages: 1 }, categoryCounts: { ALL: 0 } };
  },

  getSponsorshipPitches: async () => {
    const res = await requestApi('/admin/sponsorship-pitches', { skipCache: true });
    return res.data || [];
  },

  takeDownSponsorshipPitch: async (id: string) => {
    const res = await requestApi(`/admin/sponsorship-pitches/${id}`, { method: 'DELETE' });
    return res.data;
  },

  getSubscriptions: async (params?: { search?: string; status?: string; paymentStatus?: string; page?: number; limit?: number }) => {
    const queryParts: string[] = [];
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params?.status && params.status !== 'All') queryParts.push(`status=${encodeURIComponent(params.status)}`);
    if (params?.paymentStatus && params.paymentStatus !== 'All') queryParts.push(`paymentStatus=${encodeURIComponent(params.paymentStatus)}`);
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi<{ success: boolean; data: { subscriptions: any[]; pagination: any } }>(`/admin/subscriptions${queryStr}`);
    return res.data || { subscriptions: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 1 } };
  },

  getOrganizerSubscription: async (organizerId: string) => {
    const res = await requestApi<{ success: boolean; data: any }>(`/admin/subscriptions/${organizerId}`);
    return res.data;
  },

  updateOrganizerAllowance: async (organizerId: string, data: any) => {
    const res = await requestApi<{ success: boolean; data: any }>(`/admin/subscriptions/${organizerId}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
    return res.data;
  },

  getAllowanceHistory: async (organizerId: string) => {
    const res = await requestApi<{ success: boolean; data: any[] }>(`/admin/subscriptions/${organizerId}/history`);
    return res.data || [];
  },

  getPlatformAttendees: async (params?: { search?: string; page?: number; limit?: number }) => {
    const queryParts: string[] = [];
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi<{ success: boolean; data: { attendees: any[]; pagination: any } }>(`/admin/attendees${queryStr}`);
    return res.data || { attendees: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 1 } };
  },

  getAttendeeRegistrations: async (attendeeId: string) => {
    const res = await requestApi<{ success: boolean; data: any[] }>(`/admin/attendees/${attendeeId}/registrations`);
    return res.data || [];
  },
};
