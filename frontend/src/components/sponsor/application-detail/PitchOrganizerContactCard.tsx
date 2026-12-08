import React from 'react';
import {
  FacebookIcon, GlobeIcon, InstagramIcon, LinkedInIcon, TelegramIcon, TikTokIcon, XIcon, YouTubeIcon,
} from '../../ui/SocialIcons';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

const getSocialLogo = (platform: string) => {
  const p = platform.toLowerCase();
  if (p.includes('linkedin')) return <LinkedInIcon className="w-4 h-4" />;
  if (p.includes('twitter') || p === 'x') return <XIcon className="w-4 h-4" />;
  if (p.includes('tiktok')) return <TikTokIcon className="w-4 h-4" />;
  if (p.includes('youtube')) return <YouTubeIcon className="w-4 h-4" />;
  if (p.includes('instagram')) return <InstagramIcon className="w-4 h-4" />;
  if (p.includes('facebook')) return <FacebookIcon className="w-4 h-4" />;
  if (p.includes('telegram')) return <TelegramIcon className="w-4 h-4" />;
  return <GlobeIcon className="w-4 h-4" />;
};

interface PitchOrganizerContactCardProps {
  application: ISponsorshipApplication;
  resolvedSocials: Record<string, string>;
}

export const PitchOrganizerContactCard: React.FC<PitchOrganizerContactCardProps> = ({
  application,
  resolvedSocials,
}) => {
  const socialEntries = Object.entries(resolvedSocials);

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 items-start py-4 border-b border-gray-200">
      <div className="md:col-span-4">
        <h2 className="font-serif text-lg sm:text-xl font-bold text-[#2D1F23]">Direct Organizer Contact Card</h2>
        <p className="text-xs text-gray-400 mt-0.5">Official communication channels and organizer rep</p>
      </div>
      <div className="md:col-span-8 flex justify-start md:justify-end">
        <div className="w-full max-w-md bg-[#dedbd8] border border-stone-300 rounded-xl p-5 shadow-xs text-[#2D1F23] space-y-3">
          <div className="flex items-start justify-between gap-3 border-b border-stone-300/80 pb-2.5">
            <div>
              <h3 className="font-serif font-bold text-base text-[#2D1F23]">
                {application.organizer_organization || application.organizer_name}
              </h3>
              {application.contact_name && (
                <p className="text-xs text-[#523e43] mt-0.5">Lead Rep: <strong className="font-semibold text-gray-900">{application.contact_name}</strong></p>
              )}
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded border border-emerald-300 shrink-0">
              Verified Organizer
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <a href={`tel:${application.contact_phone}`} className="flex items-center gap-2.5 text-gray-900 hover:text-[#63474D] transition-colors">
              <img src="/phone-icon.webp" alt="Phone" className="w-4 h-4 object-contain shrink-0" />
              <span className="font-semibold">{application.contact_phone}</span>
            </a>
            <a href={`mailto:${application.contact_email}?subject=Sponsorship%20Inquiry%20-%20${encodeURIComponent(application.event_title)}`} className="flex items-center gap-2.5 text-gray-900 hover:text-[#63474D] transition-colors">
              <img src="/mail-icon.webp" alt="Email" className="w-4 h-4 object-contain shrink-0" />
              <span className="font-semibold truncate">{application.contact_email}</span>
            </a>
            {application.contact_telegram && (
              <a
                href={application.contact_telegram.startsWith('http') ? application.contact_telegram : `https://t.me/${application.contact_telegram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 text-gray-900 hover:text-[#63474D] transition-colors"
              >
                <TelegramIcon className="w-4 h-4 text-[#229ED9] shrink-0" />
                <span className="font-semibold">{application.contact_telegram}</span>
              </a>
            )}
          </div>

          {socialEntries.length > 0 && (
            <div className="pt-2.5 border-t border-stone-300/80 flex items-center gap-2">
              {socialEntries.map(([platform, link]) => {
                const strLink = String(link || '');
                const cleanLink = strLink.startsWith('http') ? strLink : `https://${strLink}`;
                return (
                  <a
                    key={platform}
                    href={cleanLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={platform}
                    aria-label={platform}
                    className="w-7 h-7 rounded-lg bg-stone-200/70 hover:bg-white text-[#2D1F23] hover:text-[#63474D] border border-stone-300/80 flex items-center justify-center transition-all shadow-2xs hover:scale-105"
                  >
                    {getSocialLogo(platform)}
                  </a>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
