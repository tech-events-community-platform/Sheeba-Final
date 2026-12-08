import React from 'react';
import { TelegramIcon, TikTokIcon, XIcon, YouTubeIcon } from '../../ui/SocialIcons';

interface SocialAccountsGridProps {
  title: string;
  subtitle: string;
  telegramLabel: string;
  youtubeLabel: string;
  telegram: string;
  setTelegram: (v: string) => void;
  xHandle: string;
  setXHandle: (v: string) => void;
  tiktok: string;
  setTiktok: (v: string) => void;
  youtube: string;
  setYoutube: (v: string) => void;
}

export const SocialAccountsGrid: React.FC<SocialAccountsGridProps> = ({
  title,
  subtitle,
  telegramLabel,
  youtubeLabel,
  telegram,
  setTelegram,
  xHandle,
  setXHandle,
  tiktok,
  setTiktok,
  youtube,
  setYoutube,
}) => (
  <div className="pt-4 border-t border-[#E8DDD7]/70 space-y-3">
    <div>
      <h3 className="text-xs font-bold text-[#2D1F23]">{title}</h3>
      <p className="text-[11px] text-[#756366]">{subtitle}</p>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <TelegramIcon className="w-3.5 h-3.5 text-[#0088cc]" />
          {telegramLabel}
        </label>
        <input
          type="text"
          value={telegram}
          onChange={(e) => setTelegram(e.target.value)}
          placeholder="@channel or https://t.me/..."
          className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <XIcon className="w-3.5 h-3.5 text-[#2D1F23]" />
          X (Twitter)
        </label>
        <input
          type="text"
          value={xHandle}
          onChange={(e) => setXHandle(e.target.value)}
          placeholder="@handle or https://x.com/..."
          className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <TikTokIcon className="w-3.5 h-3.5 text-black" />
          TikTok
        </label>
        <input
          type="text"
          value={tiktok}
          onChange={(e) => setTiktok(e.target.value)}
          placeholder="@account or https://tiktok.com/@..."
          className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <YouTubeIcon className="w-3.5 h-3.5 text-[#ff0000]" />
          {youtubeLabel}
        </label>
        <input
          type="text"
          value={youtube}
          onChange={(e) => setYoutube(e.target.value)}
          placeholder="@channel or https://youtube.com/..."
          className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>
    </div>
  </div>
);
