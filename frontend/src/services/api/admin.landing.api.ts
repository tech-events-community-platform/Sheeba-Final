import type {
  LandingAdminState,
  LandingVersionsResponse,
  PublishLandingPayload,
  RestoreLandingVersionPayload,
  RestoreOriginalLandingPayload,
  SaveLandingDraftPayload,
} from '../../types/landing';
import { requestApi } from './client';

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const adminLandingApi = {
  getLandingState: async (): Promise<LandingAdminState> => {
    const res = await requestApi<ApiEnvelope<LandingAdminState>>('/admin/landing', {
      skipCache: true,
    });
    return res.data;
  },

  saveLandingDraft: async (payload: SaveLandingDraftPayload): Promise<LandingAdminState> => {
    const res = await requestApi<ApiEnvelope<LandingAdminState>>('/admin/landing/draft', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
    return res.data;
  },

  publishLanding: async (payload?: PublishLandingPayload): Promise<LandingAdminState> => {
    const res = await requestApi<ApiEnvelope<LandingAdminState>>('/admin/landing/publish', {
      method: 'POST',
      body: JSON.stringify(payload ?? {}),
    });
    return res.data;
  },

  restoreOriginalLanding: async (
    payload?: RestoreOriginalLandingPayload
  ): Promise<LandingAdminState> => {
    const res = await requestApi<ApiEnvelope<LandingAdminState>>('/admin/landing/restore-original', {
      method: 'POST',
      body: JSON.stringify(payload ?? {}),
    });
    return res.data;
  },

  getLandingVersions: async (params?: {
    page?: number;
    limit?: number;
  }): Promise<LandingVersionsResponse> => {
    const query = new URLSearchParams();
    if (params?.page !== undefined) query.set('page', String(params.page));
    if (params?.limit !== undefined) query.set('limit', String(params.limit));
    const queryStr = query.toString() ? `?${query.toString()}` : '';

    const res = await requestApi<ApiEnvelope<LandingVersionsResponse>>(
      `/admin/landing/versions${queryStr}`,
      { skipCache: true }
    );
    return res.data;
  },

  restoreLandingVersion: async (
    versionId: string,
    payload?: RestoreLandingVersionPayload
  ): Promise<LandingAdminState> => {
    const res = await requestApi<ApiEnvelope<LandingAdminState>>(
      `/admin/landing/versions/${encodeURIComponent(versionId)}/restore`,
      {
        method: 'POST',
        body: JSON.stringify(payload ?? {}),
      }
    );
    return res.data;
  },
};
