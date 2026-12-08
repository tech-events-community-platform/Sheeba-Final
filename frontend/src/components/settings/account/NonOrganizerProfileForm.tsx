import React from 'react';
import { Building, User } from 'lucide-react';
import { Button } from '../../ui/Button';
import { SocialAccountsGrid } from './SocialAccountsGrid';

interface NonOrganizerProfileFormProps {
  name: string;
  setName: (v: string) => void;
  organization: string;
  setOrganization: (v: string) => void;
  orgLabel: string;
  orgPlaceholder: string;
  email: string;
  socialsSubtitle: string;
  telegram: string;
  setTelegram: (v: string) => void;
  xHandle: string;
  setXHandle: (v: string) => void;
  tiktok: string;
  setTiktok: (v: string) => void;
  youtube: string;
  setYoutube: (v: string) => void;
  isSavingProfile: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const NonOrganizerProfileForm: React.FC<NonOrganizerProfileFormProps> = ({
  name,
  setName,
  organization,
  setOrganization,
  orgLabel,
  orgPlaceholder,
  email,
  socialsSubtitle,
  telegram,
  setTelegram,
  xHandle,
  setXHandle,
  tiktok,
  setTiktok,
  youtube,
  setYoutube,
  isSavingProfile,
  onSubmit,
}) => (
  <form onSubmit={onSubmit} className="space-y-5 max-w-3xl">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <User className="w-3.5 h-3.5 text-[#63474D]" />
          Full Name
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <Building className="w-3.5 h-3.5 text-[#63474D]" />
          {orgLabel}
        </label>
        <input
          type="text"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          placeholder={orgPlaceholder}
          className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>
    </div>

    <div className="max-w-xs sm:max-w-sm">
      <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
        <img src="/mail-icon.webp" alt="Email" className="w-3.5 h-3.5 object-contain" />
        Contact Email
      </label>
      <input
        type="email"
        readOnly
        value={email}
        className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-500 cursor-not-allowed"
      />
      <p className="text-[10px] text-gray-400 mt-1">
        Contact support to modify primary login email.
      </p>
    </div>

    <SocialAccountsGrid
      title="Social Accounts"
      subtitle={socialsSubtitle}
      telegramLabel="Telegram"
      youtubeLabel="YouTube"
      telegram={telegram}
      setTelegram={setTelegram}
      xHandle={xHandle}
      setXHandle={setXHandle}
      tiktok={tiktok}
      setTiktok={setTiktok}
      youtube={youtube}
      setYoutube={setYoutube}
    />

    <div className="pt-2">
      <Button type="submit" variant="primary" size="sm" isLoading={isSavingProfile}>
        Save Profile Changes
      </Button>
    </div>
  </form>
);
