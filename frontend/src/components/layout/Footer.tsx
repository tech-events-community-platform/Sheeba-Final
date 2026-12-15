import React from 'react';
import { useLocation } from 'react-router-dom';
import { DEFAULT_LANDING_CONTENT } from '../../config/landingDefaults';
import type { FooterSectionContent } from '../../types/landing';
import { LinkedInIcon, XIcon, TikTokIcon } from '../ui/SocialIcons';

interface FooterProps {
  content?: FooterSectionContent;
}

export const Footer: React.FC<FooterProps> = ({ content = DEFAULT_LANDING_CONTENT.footer }) => {
  const location = useLocation();
  const isExternalRegistration =
    location.pathname.startsWith('/e/') ||
    (location.pathname.startsWith('/events/') && location.pathname.includes('/register'));

  return (
    <footer className="w-full py-8 mt-auto bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
          {/* Left: Brand Copyright */}
          <p
            className={`font-semibold tracking-wide text-center sm:text-left ${
              isExternalRegistration ? 'text-white' : 'text-[#2D1F23]'
            }`}
          >
            {content.copyrightText}
          </p>

          {/* Middle: Rights, Location & Contact */}
          <div
            className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 font-medium tracking-wide text-center ${
              isExternalRegistration ? 'text-white/80' : 'text-[#756366]'
            }`}
          >
            <span>{content.locationText}</span>
            <span>•</span>
            <a
              href={`mailto:${content.contactEmail}`}
              className={`transition-colors hover:underline ${
                isExternalRegistration ? 'text-white/90' : 'text-[#756366] hover:text-[#63474D]'
              }`}
            >
              {content.contactEmail}
            </a>
          </div>

          {/* Right: Social media icons (LinkedIn, X, TikTok) */}
          <div className="flex items-center justify-center sm:justify-end gap-5 shrink-0">
            <a
              href={content.socialLinks.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isExternalRegistration
                  ? 'text-white hover:text-white/80 hover:bg-white/10'
                  : 'text-[#2D1F23] hover:text-[#63474D] hover:bg-[#63474D]/10'
              }`}
              title="LinkedIn"
              aria-label="LinkedIn"
            >
              <LinkedInIcon className="w-4 h-4" />
            </a>

            <a
              href={content.socialLinks.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isExternalRegistration
                  ? 'text-white hover:text-white/80 hover:bg-white/10'
                  : 'text-[#2D1F23] hover:text-[#63474D] hover:bg-[#63474D]/10'
              }`}
              title="X (Twitter)"
              aria-label="X"
            >
              <XIcon className="w-4 h-4" />
            </a>

            <a
              href={content.socialLinks.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isExternalRegistration
                  ? 'text-white hover:text-white/80 hover:bg-white/10'
                  : 'text-[#2D1F23] hover:text-[#63474D] hover:bg-[#63474D]/10'
              }`}
              title="TikTok"
              aria-label="TikTok"
            >
              <TikTokIcon className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
