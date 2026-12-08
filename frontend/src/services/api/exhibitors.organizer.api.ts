import type {
  IBoothReceipt,
  IEventVendor,
  IExhibitorCall,
  IExhibitorCallUpsertPayload,
  IManualVendorPayload,
  IRejectBoothReceiptPayload,
  IVerifyBoothReceiptPayload,
} from '../../types/exhibitor';
import { requestApi } from './client';

export const exhibitorsOrganizerApi = {
  getCall: async (eventId: string) => {
    const res = await requestApi<{
      success: boolean;
      data: IExhibitorCall & { stats: { confirmedCount: number; totalSpaceAllocated: number; totalSpaceRemaining: number } };
    }>(`/exhibitors/events/${eventId}/call`);
    return res.data;
  },

  saveCall: async (eventId: string, payload: IExhibitorCallUpsertPayload) => {
    const res = await requestApi<{ success: boolean; data: IExhibitorCall }>(`/exhibitors/events/${eventId}/call`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  getVendors: async (eventId: string, params?: { search?: string; source?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.append('search', params.search);
    if (params?.source) qs.append('source', params.source);
    if (params?.status) qs.append('status', params.status);
    const queryStr = qs.toString() ? `?${qs.toString()}` : '';
    const res = await requestApi<{
      success: boolean;
      data: { vendors: IEventVendor[]; totalCount: number; confirmedCount: number; pendingCount: number };
    }>(`/exhibitors/events/${eventId}/vendors${queryStr}`);
    return res.data;
  },

  addManualVendor: async (eventId: string, payload: IManualVendorPayload) => {
    const res = await requestApi<{ success: boolean; data: IEventVendor }>(`/exhibitors/events/${eventId}/vendors`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  updateVendor: async (
    eventId: string,
    vendorId: string,
    payload: Partial<IManualVendorPayload & { status: string; rejectionReason: string; pricePerSqm?: number; totalFinalAmount?: number; paymentStatus?: string }>
  ) => {
    const res = await requestApi<{ success: boolean; data: IEventVendor }>(`/exhibitors/events/${eventId}/vendors/${vendorId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  deleteVendor: async (eventId: string, vendorId: string) => {
    return requestApi<{ success: boolean }>(`/exhibitors/events/${eventId}/vendors/${vendorId}`, { method: 'DELETE' });
  },

  getPublicExhibitors: async (eventId: string) => {
    try {
      const res = await requestApi<{
        success: boolean;
        data: Array<{
          id: string;
          businessName: string;
          category: string | null;
          showcaseDescription: string | null;
          spaceSqm: number;
          boothNumber: string | null;
          logoUrl: string | null;
          websiteUrl: string | null;
          source: string;
        }>;
      }>(`/exhibitors/events/${eventId}/public`);
      return res.data || [];
    } catch {
      return [];
    }
  },

  getVendorReceipts: async (eventId: string, vendorId: string): Promise<IBoothReceipt[]> => {
    const res = await requestApi<{ success: boolean; data: IBoothReceipt[] }>(`/exhibitors/events/${eventId}/vendors/${vendorId}/receipts`);
    return res.data || [];
  },

  verifyBoothReceipt: async (
    eventId: string,
    vendorId: string,
    payload: IVerifyBoothReceiptPayload
  ): Promise<{ vendor: IEventVendor; payment: IBoothReceipt }> => {
    const res = await requestApi<{ success: boolean; data: { vendor: IEventVendor; payment: IBoothReceipt }; message: string }>(
      `/exhibitors/events/${eventId}/vendors/${vendorId}/verify-receipt`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
    return res.data;
  },

  rejectBoothReceipt: async (
    eventId: string,
    vendorId: string,
    payload: IRejectBoothReceiptPayload
  ): Promise<{ success: boolean; message: string; payment: IBoothReceipt }> => {
    const res = await requestApi<{ success: boolean; data: { success: boolean; message: string; payment: IBoothReceipt }; message: string }>(
      `/exhibitors/events/${eventId}/vendors/${vendorId}/reject-receipt`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
    return res.data;
  },
};
