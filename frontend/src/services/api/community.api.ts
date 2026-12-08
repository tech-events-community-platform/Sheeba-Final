import type { EventReviewItem, EventReviewsSummary } from '../../types/review';
import type { RecycleBinAuditLog, RecycleBinEntityType, RecycleBinItem, RecycleBinStats } from '../../types/recycleBin';
import { clearApiCache } from './cache';
import { requestApi } from './client';

export interface ContactMessagePayload {
  name: string;
  email: string;
  subject?: string;
  category?: string;
  message: string;
}

export const contactApi = {
  sendMessage: async (payload: ContactMessagePayload) => {
    return requestApi<{ success: boolean; message: string; data?: any }>('/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
};

export async function submitContactMessage(payload: ContactMessagePayload) {
  return contactApi.sendMessage(payload);
}

export const reviewsApi = {
  getEventReviews: async (eventId: string): Promise<EventReviewsSummary> => {
    try {
      const res = await requestApi(`/reviews/event/${eventId}`);
      if (res.data) return res.data;
    } catch (err) {
      console.warn('Failed to load event reviews:', err);
    }
    return {
      averageRating: 0,
      totalReviews: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
      reviews: [],
      myReview: null,
    };
  },

  getMyReview: async (eventId: string): Promise<EventReviewItem | null> => {
    try {
      const res = await requestApi(`/reviews/event/${eventId}/my`);
      return res.data || null;
    } catch {
      return null;
    }
  },

  submitReview: async (eventId: string, data: { rating: number; comment: string; isAnonymous?: boolean }): Promise<EventReviewItem> => {
    const res = await requestApi(`/reviews/event/${eventId}`, { method: 'POST', body: JSON.stringify(data) });
    return res.data;
  },

  updateReview: async (reviewId: string, data: { rating?: number; comment?: string; isAnonymous?: boolean }): Promise<EventReviewItem> => {
    const res = await requestApi(`/reviews/${reviewId}`, { method: 'PATCH', body: JSON.stringify(data) });
    return res.data;
  },

  deleteReview: async (reviewId: string): Promise<boolean> => {
    await requestApi(`/reviews/${reviewId}`, { method: 'DELETE' });
    return true;
  },
};

export const recycleBinApi = {
  getItems: async (entityType?: string, search?: string): Promise<RecycleBinItem[]> => {
    const params = new URLSearchParams();
    if (entityType && entityType !== 'all') params.append('entityType', entityType);
    if (search && search.trim()) params.append('search', search.trim());
    const queryStr = params.toString() ? `?${params.toString()}` : '';
    const res = await requestApi<{ success: boolean; data: RecycleBinItem[] }>(`/recycle-bin${queryStr}`, { skipCache: true });
    return res.data || [];
  },

  getStats: async (): Promise<RecycleBinStats> => {
    const res = await requestApi<{ success: boolean; data: RecycleBinStats }>('/recycle-bin/stats', { skipCache: true });
    return res.data || { totalItems: 0, expiringSoonCount: 0, byType: {} };
  },

  restore: async (entityType: RecycleBinEntityType, id: string): Promise<any> => {
    clearApiCache();
    const res = await requestApi<{ success: boolean; data: any; message: string }>(`/recycle-bin/${entityType}/${id}/restore`, { method: 'POST' });
    return res.data;
  },

  deletePermanent: async (entityType: RecycleBinEntityType, id: string): Promise<boolean> => {
    clearApiCache();
    await requestApi<{ success: boolean; message: string }>(`/recycle-bin/${entityType}/${id}/permanent`, { method: 'DELETE' });
    return true;
  },

  purgeExpired: async (): Promise<{ purgedCount: number; purgedItems: any[] }> => {
    clearApiCache();
    const res = await requestApi<{ success: boolean; data: { purgedCount: number; purgedItems: any[] } }>('/recycle-bin/purge', { method: 'POST' });
    return res.data;
  },

  getAuditLogs: async (limit: number = 50, offset: number = 0): Promise<RecycleBinAuditLog[]> => {
    const res = await requestApi<{ success: boolean; data: RecycleBinAuditLog[] }>(`/recycle-bin/audit?limit=${limit}&offset=${offset}`, {
      skipCache: true,
    });
    return res.data || [];
  },
};
