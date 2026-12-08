import { clearApiCache } from './cache';
import { requestApi } from './client';

export const adminUsersApi = {
  getDashboard: async () => {
    const res = await requestApi('/admin/dashboard');
    return res.data;
  },

  getUsers: async (params?: {
    role?: 'organizer' | 'sponsor' | 'attendee';
    status?: 'pending' | 'approved' | 'rejected' | 'all';
    search?: string;
    page?: number;
    limit?: number;
  }) => {
    const queryParts: string[] = [];
    if (params?.role) queryParts.push(`role=${encodeURIComponent(params.role)}`);
    if (params?.status && params.status !== 'all') queryParts.push(`status=${encodeURIComponent(params.status)}`);
    if (params?.search && params.search.trim()) queryParts.push(`search=${encodeURIComponent(params.search.trim())}`);
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi(`/admin/users${queryStr}`);
    return res.data;
  },

  approveOrganizer: async (userId: string) => {
    const res = await requestApi(`/admin/users/${userId}/approve`, { method: 'PATCH' });
    return res.data;
  },

  rejectOrganizer: async (userId: string, reason?: string) => {
    const res = await requestApi(`/admin/users/${userId}/reject`, { method: 'PATCH', body: JSON.stringify({ reason }) });
    return res.data;
  },

  requestOrganizerInfo: async (userId: string, notes: string) => {
    const res = await requestApi(`/admin/users/${userId}/request-info`, { method: 'PATCH', body: JSON.stringify({ notes }) });
    return res.data;
  },

  getOrganizerDetails: async (userId: string) => {
    const res = await requestApi(`/admin/users/${userId}/organizer-details`, { method: 'GET' });
    return res.data;
  },

  approveSponsor: async (userId: string) => {
    const res = await requestApi(`/admin/users/${userId}/approve-sponsor`, { method: 'PATCH' });
    return res.data;
  },

  rejectSponsor: async (userId: string) => {
    const res = await requestApi(`/admin/users/${userId}/reject-sponsor`, { method: 'PATCH' });
    return res.data;
  },

  getSponsorDetails: async (userId: string) => {
    const res = await requestApi(`/admin/users/${userId}/sponsor-details`);
    return res.data;
  },

  toggleUserStatus: async (userId: string) => {
    const res = await requestApi(`/admin/users/${userId}/status`, { method: 'PATCH' });
    return res.data;
  },

  deleteUser: async (userId: string, options?: { permanent?: boolean; reason?: string }) => {
    const queryStr = options?.permanent ? '?permanent=true' : '';
    const res = await requestApi(`/admin/users/${userId}${queryStr}`, {
      method: 'DELETE',
      body: JSON.stringify({
        permanent: Boolean(options?.permanent),
        reason: options?.reason?.trim() || undefined,
      }),
    });
    clearApiCache();
    return res.data;
  },

  getSponsorshipApplications: async (params?: { status?: string; search?: string; page?: number; limit?: number }) => {
    const queryParts: string[] = [];
    if (params?.status && params.status !== 'ALL') queryParts.push(`status=${encodeURIComponent(params.status)}`);
    if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
    if (params?.page) queryParts.push(`page=${params.page}`);
    if (params?.limit) queryParts.push(`limit=${params.limit}`);
    const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
    const res = await requestApi(`/admin/sponsorship-applications${queryStr}`);
    return res.data || { applications: [], total: 0, page: 1, totalPages: 1 };
  },

  getSponsorshipApplicationDetail: async (id: string) => {
    const res = await requestApi(`/admin/sponsorship-applications/${id}`);
    return res.data;
  },

  approveSponsorshipApplication: async (id: string, notes?: string) => {
    const res = await requestApi(`/admin/sponsorship-applications/${id}/approve`, { method: 'PATCH', body: JSON.stringify({ notes }) });
    return res.data;
  },

  rejectSponsorshipApplication: async (id: string, rejection_reason: string) => {
    const res = await requestApi(`/admin/sponsorship-applications/${id}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ rejection_reason }),
    });
    return res.data;
  },

  getPaymentIssues: async () => {
    try {
      const res = await requestApi('/admin/payments');
      return res.data;
    } catch {
      return [];
    }
  },
};
