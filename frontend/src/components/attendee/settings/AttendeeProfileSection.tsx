import React from 'react';
import { FileText, ShieldCheck, User } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { User as UserType } from '../../../types/user';
import { formatPhoneInput } from '../../../utils/phone';

interface AttendeeProfileSectionProps {
  user: UserType;
  name: string;
  setName: (v: string) => void;
  email: string;
  phone: string;
  setPhone: (v: string) => void;
  bio: string;
  setBio: (v: string) => void;
  isSavingProfile: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const AttendeeProfileSection: React.FC<AttendeeProfileSectionProps> = ({
  user,
  name,
  setName,
  email,
  phone,
  setPhone,
  bio,
  setBio,
  isSavingProfile,
  onSubmit,
}) => (
  <div className="space-y-5">
    <div>
      <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
        <User className="w-4 h-4 text-[#63474D]" />
        Personal Profile Information
      </h2>
      <p className="text-xs text-[#756366] mt-0.5">
        Your name and bio appear on your verified attendee profile and certificates.
      </p>
    </div>

    <form onSubmit={onSubmit} className="space-y-5 max-w-2xl">
      <div className="flex items-center gap-4 p-4 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7]">
        <img
          src={
            user.avatarUrl ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=63474D&color=fff`
          }
          alt={user.name}
          className="w-14 h-14 rounded-full object-cover border-2 border-[#FFA686] shadow-xs"
        />
        <div className="space-y-0.5">
          <p className="text-xs font-bold text-[#2D1F23]">{user.name}</p>
          <p className="text-[11px] text-[#756366]">Member Since {user.memberSince || '2026'}</p>
          <div className="inline-flex items-center gap-1 text-[10px] text-[#2A7B5F] font-semibold">
            <ShieldCheck className="w-3 h-3" />
            <span>Verified Attendee Account</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#63474D]" />
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Abebe Kebede"
            className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
            <img src="/phone-icon.webp" alt="Phone" className="w-3.5 h-3.5 object-contain" />
            Phone Number
          </label>
          <input
            type="tel"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
            placeholder="0912345678"
            className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <img src="/mail-icon.webp" alt="Email" className="w-3.5 h-3.5 object-contain" />
          Email Address
        </label>
        <input
          type="email"
          readOnly
          value={email}
          className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-500 cursor-not-allowed max-w-sm"
        />
        <p className="text-[10px] text-gray-400 mt-1">
          Your registered login email. Ticket confirmations and event passes are sent here.
        </p>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-[#63474D]" />
          Bio / About Me
        </label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Tell communities and organizers a little about yourself (e.g., Software engineer, student, UI/UX enthusiast)..."
          className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>

      <Button type="submit" variant="primary" size="sm" disabled={isSavingProfile}>
        {isSavingProfile ? 'Saving...' : 'Save Profile Changes'}
      </Button>
    </form>
  </div>
);
