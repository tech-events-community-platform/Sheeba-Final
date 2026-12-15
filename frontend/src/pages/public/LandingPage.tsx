import React from 'react';
import { LandingPageView } from '../../components/landing/LandingPageView';
import { useLandingContent } from '../../context/LandingContentContext';

export const LandingPage: React.FC = () => {
  const content = useLandingContent();
  return <LandingPageView content={content} />;
};
