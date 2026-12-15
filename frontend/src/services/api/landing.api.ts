import type { LandingPageContent } from '../../types/landing';
import { requestApi } from './client';

export interface PublishedLandingResponse {
  pageKey: string;
  content: LandingPageContent;
  versionNumber: number;
  publishedAt: string;
}

export const landingApi = {
  getPublished: async (): Promise<PublishedLandingResponse | null> => {
    const res = await requestApi<{ success: boolean; data?: PublishedLandingResponse }>('/landing', {
      ttlSeconds: 30,
    });
    return res?.data ?? null;
  },
};
