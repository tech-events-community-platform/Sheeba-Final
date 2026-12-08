import React from 'react';
import {
  GlobeIcon,
  InstagramIcon,
  LinkedInIcon,
  TelegramIcon,
  TikTokIcon,
  XIcon,
  YouTubeIcon,
} from '../../ui/SocialIcons';

export interface SocialPlatformDef {
  id: string;
  name: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: (className?: string) => React.ReactNode;
  placeholder: string;
}

export const SOCIAL_PLATFORMS: SocialPlatformDef[] = [
  { id: 'Website', name: 'Website', color: '#2563EB', bgColor: 'bg-blue-50', borderColor: 'border-blue-200', icon: (cls = 'w-5 h-5') => <GlobeIcon className={cls} />, placeholder: 'https://yourwebsite.com' },
  { id: 'LinkedIn', name: 'LinkedIn', color: '#0A66C2', bgColor: 'bg-sky-50', borderColor: 'border-[#0A66C2]/30', icon: (cls = 'w-5 h-5') => <LinkedInIcon className={cls} />, placeholder: 'https://linkedin.com/in/... or company page' },
  { id: 'X', name: 'X', color: '#000000', bgColor: 'bg-stone-100', borderColor: 'border-stone-300', icon: (cls = 'w-5 h-5') => <XIcon className={cls} />, placeholder: 'https://x.com/... or @handle' },
  { id: 'TikTok', name: 'TikTok', color: '#000000', bgColor: 'bg-stone-100', borderColor: 'border-stone-300', icon: (cls = 'w-5 h-5') => <TikTokIcon className={cls} />, placeholder: 'https://tiktok.com/@... or @handle' },
  { id: 'YouTube', name: 'YouTube', color: '#FF0000', bgColor: 'bg-red-50', borderColor: 'border-red-200', icon: (cls = 'w-5 h-5') => <YouTubeIcon className={cls} />, placeholder: 'https://youtube.com/@channel' },
  { id: 'Instagram', name: 'Instagram', color: '#E4405F', bgColor: 'bg-rose-50', borderColor: 'border-rose-200', icon: (cls = 'w-5 h-5') => <InstagramIcon className={cls} />, placeholder: 'https://instagram.com/... or @handle' },
  { id: 'Telegram', name: 'Telegram', color: '#24A1DE', bgColor: 'bg-sky-50', borderColor: 'border-sky-200', icon: (cls = 'w-5 h-5') => <TelegramIcon className={cls} />, placeholder: 'https://t.me/... or @username' },
];

export const getSocialConfig = (platform: string): SocialPlatformDef => {
  const p = (platform || '').toLowerCase();
  if (p.includes('linkedin')) return SOCIAL_PLATFORMS[1];
  if (p === 'x' || p.includes('twitter')) return SOCIAL_PLATFORMS[2];
  if (p.includes('tiktok')) return SOCIAL_PLATFORMS[3];
  if (p.includes('youtube')) return SOCIAL_PLATFORMS[4];
  if (p.includes('instagram')) return SOCIAL_PLATFORMS[5];
  if (p.includes('telegram')) return SOCIAL_PLATFORMS[6];
  return SOCIAL_PLATFORMS[0];
};

export const getPackageBadgeClasses = (pkgName: string) => {
  const name = (pkgName || '').toLowerCase();
  if (name.includes('plat') || name.includes('pl')) return { container: 'bg-[#F4F6F8] border border-[#E1E5EA]', nameText: 'text-[#334155]', amountText: 'text-[#0F172A]' };
  if (name.includes('gold')) return { container: 'bg-[#FEF9EE] border border-[#FBEAC4]', nameText: 'text-[#7D5413]', amountText: 'text-[#92400E]' };
  if (name.includes('silver')) return { container: 'bg-[#F8F9FA] border border-[#E5E7EB]', nameText: 'text-[#4B5563]', amountText: 'text-[#1F2937]' };
  if (name.includes('bronz')) return { container: 'bg-[#FAF5F0] border border-[#EEDBCA]', nameText: 'text-[#7C4A27]', amountText: 'text-[#5C3214]' };
  return { container: 'bg-stone-50 border border-stone-200', nameText: 'text-stone-700', amountText: 'text-[#63474D]' };
};

export const CATEGORIES = [
  'Technology & AI',
  'Finance & Fintech',
  'Startup & Entrepreneurship',
  'Creative & Media',
  'Education & Youth',
  'Health & Wellness',
  'Cultural & Arts',
  'Other',
];

export const EVENT_TYPES = [
  'Conference',
  'Hackathon',
  'Summit / Expo',
  'Workshop / Masterclass',
  'Community Meetup',
  'Festival / Cultural',
  'Networking Gala',
  'Other',
];

export const formatSponsorLink = (url?: string) => {
  if (!url) return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
  if (trimmed.startsWith('@')) return `https://t.me/${trimmed.substring(1)}`;
  return `https://${trimmed}`;
};
