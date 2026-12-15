import React, { createContext, useContext, useEffect, useState } from 'react';
import { DEFAULT_LANDING_CONTENT } from '../config/landingDefaults';
import { mergeLandingContent } from '../config/landingMerge';
import { api } from '../services/api';
import type { LandingPageContent } from '../types/landing';

const LandingContentContext = createContext<LandingPageContent>(DEFAULT_LANDING_CONTENT);

interface LandingContentProviderProps {
  enabled: boolean;
  children: React.ReactNode;
}

export const LandingContentProvider: React.FC<LandingContentProviderProps> = ({ enabled, children }) => {
  const [content, setContent] = useState<LandingPageContent>(DEFAULT_LANDING_CONTENT);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let isCancelled = false;

    const loadPublishedLanding = async () => {
      try {
        const res = await api.landing.getPublished();
        if (!isCancelled && res?.content) {
          setContent(mergeLandingContent(res.content));
        }
      } catch (err) {
        // Keep rendering DEFAULT_LANDING_CONTENT silently on API outage or invalid response
        console.warn('Using static landing page fallback:', err);
      }
    };

    loadPublishedLanding();

    return () => {
      isCancelled = true;
    };
  }, [enabled]);

  return (
    <LandingContentContext.Provider value={enabled ? content : DEFAULT_LANDING_CONTENT}>
      {children}
    </LandingContentContext.Provider>
  );
};

export const useLandingContent = (): LandingPageContent => {
  return useContext(LandingContentContext);
};
