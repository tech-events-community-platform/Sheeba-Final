import React from 'react';
import { Link } from 'react-router-dom';
import { Bell, Download, ExternalLink, Globe, Lock, LogOut } from 'lucide-react';
import { Button } from '../../ui/Button';
import { ChangePasswordCard } from '../../settings/ChangePasswordCard';
import type { ProfileVisibility } from '../../../types/user';

interface AttendeePrivacyAlertsExportSectionProps {
  userId: string;
  visibility: ProfileVisibility;
  onVisibilityChange: (v: ProfileVisibility) => void;
  emailReminders: boolean;
  setEmailReminders: (v: boolean) => void;
  badgeAlerts: boolean;
  setBadgeAlerts: (v: boolean) => void;
  isExporting: boolean;
  onExport: (format: 'json' | 'csv') => void;
  onLogout: () => void;
}

export const AttendeePrivacyAlertsExportSection: React.FC<
  AttendeePrivacyAlertsExportSectionProps
> = ({
  userId,
  visibility,
  onVisibilityChange,
  emailReminders,
  setEmailReminders,
  badgeAlerts,
  setBadgeAlerts,
  isExporting,
  onExport,
}) => (
  <>
    <div className="pt-6 border-t border-[#E8DDD7] space-y-4 max-w-2xl">
      <div>
        <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
          <Globe className="w-4 h-4 text-[#63474D]" />
          Public Verifiable Profile &amp; Badges
        </h2>
        <p className="text-xs text-[#756366] mt-0.5">
          Control whether your earned attendance credentials and hackathon badges can be publicly verified.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => onVisibilityChange('public')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            visibility === 'public'
              ? 'bg-[#FAF7F5] border-[#63474D] ring-2 ring-[#63474D]/20 shadow-xs'
              : 'bg-white border-[#E8DDD7] hover:border-[#63474D]/50'
          }`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <Globe className={`w-4 h-4 ${visibility === 'public' ? 'text-[#63474D]' : 'text-gray-400'}`} />
            <span className="text-xs font-bold text-[#2D1F23]">Public Profile</span>
            {visibility === 'public' && (
              <span className="ml-auto text-[10px] font-bold text-[#2A7B5F] bg-[#2A7B5F]/10 px-2 py-0.5 rounded-full">
                Active
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#756366] leading-relaxed">
            Anyone with your profile link can see your verified event attendance, earned badges, and turnout statistics.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onVisibilityChange('private')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
            visibility === 'private'
              ? 'bg-[#FAF7F5] border-[#63474D] ring-2 ring-[#63474D]/20 shadow-xs'
              : 'bg-white border-[#E8DDD7] hover:border-[#63474D]/50'
          }`}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <Lock className={`w-4 h-4 ${visibility === 'private' ? 'text-[#63474D]' : 'text-gray-400'}`} />
            <span className="text-xs font-bold text-[#2D1F23]">Private Profile</span>
            {visibility === 'private' && (
              <span className="ml-auto text-[10px] font-bold text-[#2A7B5F] bg-[#2A7B5F]/10 px-2 py-0.5 rounded-full">
                Active
              </span>
            )}
          </div>
          <p className="text-[11px] text-[#756366] leading-relaxed">
            Only you and the organizers of events you attend can see your tickets and participation records.
          </p>
        </button>
      </div>

      <div className="pt-1">
        <Link
          to={`/profile/${userId}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#63474D] hover:text-[#FFA686] transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>Preview Public Verifiable Profile (/profile/{userId.slice(0, 8)}...)</span>
        </Link>
      </div>
    </div>

    <div className="pt-6 border-t border-[#E8DDD7] space-y-4 max-w-2xl">
      <div>
        <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#63474D]" />
          Event Alerts &amp; Reminders
        </h2>
        <p className="text-xs text-[#756366] mt-0.5">
          Configure how Sheeba notifies you about upcoming registered events and badges.
        </p>
      </div>

      <div className="space-y-3 bg-[#FAF7F5] p-4 rounded-2xl border border-[#E8DDD7]">
        <label className="flex items-start justify-between gap-4 cursor-pointer">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-[#2D1F23] block">Upcoming Event Reminders</span>
            <span className="text-[11px] text-[#756366] block">
              Receive an email 24 hours prior to registered events with your QR entry pass.
            </span>
          </div>
          <input
            type="checkbox"
            checked={emailReminders}
            onChange={(e) => setEmailReminders(e.target.checked)}
            className="mt-1 w-4 h-4 rounded text-[#63474D] focus:ring-[#63474D] cursor-pointer"
          />
        </label>

        <div className="border-t border-[#E8DDD7]" />

        <label className="flex items-start justify-between gap-4 cursor-pointer">
          <div className="space-y-0.5">
            <span className="text-xs font-bold text-[#2D1F23] block">Badge Claim Notifications</span>
            <span className="text-[11px] text-[#756366] block">
              Get notified as soon as an organizer awards you an attendance or achievement badge.
            </span>
          </div>
          <input
            type="checkbox"
            checked={badgeAlerts}
            onChange={(e) => setBadgeAlerts(e.target.checked)}
            className="mt-1 w-4 h-4 rounded text-[#63474D] focus:ring-[#63474D] cursor-pointer"
          />
        </label>
      </div>
    </div>

    <div className="pt-6 border-t border-[#E8DDD7] space-y-4 max-w-2xl">
      <div>
        <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
          <Download className="w-4 h-4 text-[#63474D]" />
          Export My Attendance Data
        </h2>
        <p className="text-xs text-[#756366] mt-0.5">
          Download a portable copy of your registered tickets, verified passes, and earned badges.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isExporting}
          onClick={() => onExport('json')}
          icon={<Download className="w-3.5 h-3.5" />}
        >
          Export as JSON
        </Button>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isExporting}
          onClick={() => onExport('csv')}
          icon={<Download className="w-3.5 h-3.5" />}
        >
          Export as CSV
        </Button>
      </div>
    </div>

    <div className="pt-6 border-t border-[#E8DDD7] max-w-2xl">
      <ChangePasswordCard />
    </div>
  </>
);

export const AttendeeLogoutRow: React.FC<{ onLogout: () => void }> = ({ onLogout }) => (
  <div className="pt-4 border-t border-[#E8DDD7] flex items-center justify-between">
    <button
      type="button"
      onClick={onLogout}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#756366] hover:text-[#63474D] transition-colors cursor-pointer"
    >
      <LogOut className="w-3.5 h-3.5" />
      <span>Sign Out of Attendee Account</span>
    </button>
  </div>
);
