import React from 'react';
import {
  TelegramIcon,
  XIcon,
  TikTokIcon,
  YouTubeIcon,
} from '../ui/SocialIcons';

interface Props {
  title: string;
  posterImage: string;
  displayOrganization: string;
  eventMonthYear: string | null | undefined;
  organizerSocials: any;
  hasSocials: boolean;
}

export const PublicEventPosterColumn: React.FC<Props> = ({
  title,
  posterImage,
  displayOrganization,
  eventMonthYear,
  organizerSocials,
  hasSocials,
}) => (
  <div className="lg:col-span-5 space-y-4 order-1 lg:order-2 lg:pt-11 lg:sticky lg:top-24 self-start">
    <div className="rounded-2xl overflow-hidden shadow-2xl bg-black/20 backdrop-blur-md border border-white/20 p-2 flex items-center justify-center">
      <img
        src={posterImage}
        alt={title}
        className="w-full h-auto max-h-[380px] sm:max-h-[420px] object-contain rounded-xl"
      />
    </div>

    <div className="flex items-center justify-between gap-4 pt-1 px-1">
      <div className="min-w-0">
        <span className="text-[10px] sm:text-[11px] uppercase font-bold text-white/80 tracking-wider block">
          Presented by
        </span>
        <p className="font-bold text-sm sm:text-base text-white truncate">
          {displayOrganization}
        </p>
        {eventMonthYear && (
          <span className="text-[11px] sm:text-xs text-white/70 block mt-0.5 font-medium">
            {eventMonthYear}
          </span>
        )}
      </div>

      {hasSocials && (
        <div className="flex items-center gap-2 shrink-0">
          {organizerSocials?.telegram && (
            <a
              href={
                organizerSocials.telegram.startsWith('http')
                  ? organizerSocials.telegram
                  : `https://t.me/${organizerSocials.telegram.replace('@', '')}`
              }
              target="_blank"
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors border border-white/30"
              title="Telegram"
            >
              <TelegramIcon className="w-4 h-4" />
            </a>
          )}
          {organizerSocials?.x && (
            <a
              href={
                organizerSocials.x.startsWith('http')
                  ? organizerSocials.x
                  : `https://x.com/${organizerSocials.x.replace('@', '')}`
              }
              target="_blank"
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors border border-white/30"
              title="X (Twitter)"
            >
              <XIcon className="w-3.5 h-3.5" />
            </a>
          )}
          {organizerSocials?.tiktok && (
            <a
              href={
                organizerSocials.tiktok.startsWith('http')
                  ? organizerSocials.tiktok
                  : `https://tiktok.com/@${organizerSocials.tiktok.replace('@', '')}`
              }
              target="_blank"
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors border border-white/30"
              title="TikTok"
            >
              <TikTokIcon className="w-4 h-4 text-white" />
            </a>
          )}
          {organizerSocials?.youtube && (
            <a
              href={
                organizerSocials.youtube.startsWith('http')
                  ? organizerSocials.youtube
                  : `https://youtube.com/${organizerSocials.youtube}`
              }
              target="_blank"
              rel="noreferrer"
              className="w-7 h-7 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors border border-white/30"
              title="YouTube"
            >
              <YouTubeIcon className="w-4 h-4" />
            </a>
          )}
        </div>
      )}
    </div>
  </div>
);
