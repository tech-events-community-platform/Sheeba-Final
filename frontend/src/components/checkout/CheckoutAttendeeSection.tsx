import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldCheck } from 'lucide-react';
import { Button } from '../ui/Button';
import type { User } from '../../types/user';

interface CheckoutAttendeeSectionProps {
  isAuthenticated: boolean;
  user: User | null;
  locationPathname: string;
  organizerSwitchPassword: string;
  setOrganizerSwitchPassword: (v: string) => void;
  isSwitchingRole: boolean;
  switchError: string | null;
  onOrganizerSwitchToAttendee: () => void;
  guestName: string;
  setGuestName: (v: string) => void;
  guestEmail: string;
  setGuestEmail: (v: string) => void;
  guestPassword: string;
  setGuestPassword: (v: string) => void;
}

export const CheckoutAttendeeSection: React.FC<CheckoutAttendeeSectionProps> = ({
  isAuthenticated,
  user,
  locationPathname,
  organizerSwitchPassword,
  setOrganizerSwitchPassword,
  isSwitchingRole,
  switchError,
  onOrganizerSwitchToAttendee,
  guestName,
  setGuestName,
  guestEmail,
  setGuestEmail,
  guestPassword,
  setGuestPassword,
}) => (
  <div className="space-y-2 pb-4 border-b border-gray-300">
    <span className="text-[11px] uppercase font-bold tracking-wider text-gray-600 block">
      Attendee Information
    </span>

    {isAuthenticated && user ? (
      user.role === 'ORGANIZER' ? (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-3">
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <h3 className="text-xs font-bold text-amber-950">Organizer Account Active</h3>
              <p className="text-[11px] text-amber-800 leading-relaxed">
                You are currently signed in with your Organizer account (
                <strong>{user.organization || user.name}</strong>). Event tickets and verifiable
                badges attach to personal <strong>Attendee profiles</strong>. Confirm your password
                to authenticate as Attendee.
              </p>
            </div>
          </div>

          <div className="pt-1 space-y-1.5">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Lock className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input
                  type="password"
                  placeholder="Enter your account password"
                  value={organizerSwitchPassword}
                  onChange={(e) => setOrganizerSwitchPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-white border border-amber-300 rounded-xl text-xs text-black focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
              <Button
                type="button"
                size="sm"
                variant="primary"
                disabled={isSwitchingRole || !organizerSwitchPassword}
                onClick={onOrganizerSwitchToAttendee}
              >
                {isSwitchingRole ? 'Authenticating...' : 'Authenticate as Attendee'}
              </Button>
            </div>
            {switchError && <p className="text-xs text-red-600 font-semibold">{switchError}</p>}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 py-1">
          <img
            src={
              user.avatarUrl ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=63474D&color=fff`
            }
            alt={user.name}
            className="w-10 h-10 rounded-full object-cover border border-[#E8DDD7]"
          />
          <div>
            <p className="text-sm font-bold text-black">{user.name}</p>
            <p className="text-xs text-gray-600">{user.email} • Personal Attendee Profile</p>
          </div>
        </div>
      )
    ) : (
      <div className="space-y-3 pt-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-1">
          <p className="text-xs text-gray-600">
            Create your attendee account to receive your event pass and earn verifiable badges.
          </p>
          <Link
            to={`/login?redirect=${encodeURIComponent(locationPathname)}`}
            className="text-xs font-bold text-[#63474D] hover:underline shrink-0"
          >
            Already have an account? Sign In
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-black">
              Full Name <span className="text-red-600">*</span>
            </label>
            <input
              type="text"
              required
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-3.5 py-2.5 bg-white/70 border border-gray-300 rounded-xl text-xs text-black focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-bold text-black">
              Email Address <span className="text-red-600">*</span>
            </label>
            <input
              type="email"
              required
              value={guestEmail}
              onChange={(e) => setGuestEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 bg-white/70 border border-gray-300 rounded-xl text-xs text-black focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <label className="block text-xs font-bold text-black">
              Create Attendee Password <span className="text-red-600">*</span>
            </label>
            <input
              type="password"
              required
              value={guestPassword}
              onChange={(e) => setGuestPassword(e.target.value)}
              placeholder="Enter at least 6 characters"
              className="w-full px-3.5 py-2.5 bg-white/70 border border-gray-300 rounded-xl text-xs text-black focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
            <p className="text-[10px] text-gray-500">
              Your password enables you to log in anytime to access your attendance badges and event history.
            </p>
          </div>
        </div>
      </div>
    )}
  </div>
);
