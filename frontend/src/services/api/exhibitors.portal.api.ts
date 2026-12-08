import type {
  IBoothReceipt,
  IBoothVisitorPayload,
  IEventVendor,
  IExhibitorApplicationPayload,
  IExhibitorBooth,
  IExhibitorBoothVisitor,
  ISubmitBoothReceiptPayload,
} from '../../types/exhibitor';
import { requestApi } from './client';

export const exhibitorsPortalApi = {
  exploreOpenCalls: async (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category) qs.append('category', params.category);
    if (params?.search) qs.append('search', params.search);
    const queryStr = qs.toString() ? `?${qs.toString()}` : '';
    const res = await requestApi<{ success: boolean; data: any[] }>(`/exhibitors/explore${queryStr}`);
    return res.data || [];
  },

  apply: async (eventId: string, payload: IExhibitorApplicationPayload) => {
    const res = await requestApi<{ success: boolean; data: IEventVendor; message: string }>(`/exhibitors/events/${eventId}/apply`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  getMyBooths: async (): Promise<IExhibitorBooth[]> => {
    const res = await requestApi<{ success: boolean; data: IExhibitorBooth[] }>('/exhibitors/my-booths');
    return res.data || [];
  },

  payForBooth: async (
    vendorId: string,
    payload?: {
      paymentMethod?: string;
      paymentReference?: string;
      screenshotUrl?: string | null;
      screenshotBase64?: string | null;
      transactionId?: string;
    }
  ): Promise<IEventVendor> => {
    const res = await requestApi<{ success: boolean; data: IEventVendor; message: string }>(`/exhibitors/booths/${vendorId}/pay`, {
      method: 'POST',
      body: JSON.stringify(payload || {}),
    });
    return res.data;
  },

  getBoothVisitors: async (vendorId: string): Promise<IExhibitorBoothVisitor[]> => {
    const res = await requestApi<{ success: boolean; data: IExhibitorBoothVisitor[] }>(`/exhibitors/booths/${vendorId}/visitors`);
    return res.data || [];
  },

  addBoothVisitor: async (vendorId: string, payload: IBoothVisitorPayload): Promise<IExhibitorBoothVisitor> => {
    const res = await requestApi<{ success: boolean; data: IExhibitorBoothVisitor; message: string }>(
      `/exhibitors/booths/${vendorId}/visitors`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
    return res.data;
  },

  deleteBoothVisitor: async (vendorId: string, visitorId: string): Promise<void> => {
    await requestApi<{ success: boolean; message: string }>(`/exhibitors/booths/${vendorId}/visitors/${visitorId}`, {
      method: 'DELETE',
    });
  },

  submitBoothReceipt: async (
    vendorId: string,
    payload: ISubmitBoothReceiptPayload
  ): Promise<{ message: string; payment: IBoothReceipt }> => {
    const res = await requestApi<{ success: boolean; data: { message: string; payment: IBoothReceipt }; message: string }>(
      `/exhibitors/booths/${vendorId}/receipt`,
      { method: 'POST', body: JSON.stringify(payload) }
    );
    return res.data;
  },

  getBoothReceipts: async (vendorId: string): Promise<IBoothReceipt[]> => {
    const res = await requestApi<{ success: boolean; data: IBoothReceipt[] }>(`/exhibitors/booths/${vendorId}/receipts`);
    return res.data || [];
  },
};
