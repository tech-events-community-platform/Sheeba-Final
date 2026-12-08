import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ChevronDown, LayoutDashboard, LogOut, Shield, Store, Ticket } from 'lucide-react';
import type { User } from '../../types/user';

interface HeaderUserDropdownProps {
  user: User;
  defaultAvatar: string;
  isExternalRegistration: boolean;
  isOpen: boolean;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  getDashboardPath: () => string;
  getProfilePath: () => string;
  onToggle: () => void;
  onClose: () => void;
  onLogout: () => void;
}

export const HeaderUserDropdown: React.FC<HeaderUserDropdownProps> = ({
  user,
  defaultAvatar,
  isExternalRegistration,
  isOpen,
  dropdownRef,
  getDashboardPath,
  getProfilePath,
  onToggle,
  onClose,
  onLogout,
}) => (
  <div className="relative z-50" ref={dropdownRef}>
    <button
      type="button"
      onClick={onToggle}
      className={`flex items-center gap-1.5 rounded-full transition-all cursor-pointer ${
        isExternalRegistration
          ? 'p-1.5 bg-white/20 border border-white/40 hover:bg-white/30'
          : 'p-1.5 bg-white/60 border border-[#E8DDD7] hover:border-[#63474D]/40 hover:shadow-xs'
      }`}
    >
      <img
        src={user.avatarUrl || defaultAvatar}
        alt=""
        className="w-7 h-7 rounded-full object-cover border border-[#FFA686]/60 shadow-xs"
        onError={(e) => {
          (e.target as HTMLImageElement).src = defaultAvatar;
        }}
      />
      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isExternalRegistration ? 'text-white' : 'text-gray-500'}`} />
    </button>

    {isOpen && (
      <div className="absolute right-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-[#E8DDD7] py-2 z-50 animate-fade-in">
        <div className="px-4 py-2.5 border-b border-[#E8DDD7]/60">
          <p className="text-xs font-bold text-[#2D1F23] truncate">{user.name}</p>
          <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
        </div>

        <div className="py-1">
          <Link
            to={getDashboardPath()}
            onClick={onClose}
            className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-[#FAF7F5] hover:text-[#63474D] transition-colors"
          >
            <LayoutDashboard className="w-4 h-4 text-[#AA767C]" />
            <span>Go to Dashboard</span>
          </Link>

          {user.role === 'ATTENDEE' && (
            <Link
              to={getProfilePath()}
              onClick={onClose}
              className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-[#FAF7F5] hover:text-[#63474D] transition-colors"
            >
              <Award className="w-4 h-4 text-[#FFA686]" />
              <span>My Profile &amp; Badges</span>
            </Link>
          )}
        </div>

        {(user.isOrganizer || user.hasExhibitorApplications || user.roles?.includes('EXHIBITOR')) && (
          <div className="py-1 border-t border-[#E8DDD7]/60">
            <p className="px-4 py-1 text-[10px] font-bold uppercase tracking-wider text-gray-400">Workspaces</p>
            <Link
              to="/app"
              onClick={onClose}
              className="flex items-center gap-2.5 px-4 py-1.5 text-xs font-medium text-gray-700 hover:bg-[#FAF7F5] hover:text-[#63474D] transition-colors"
            >
              <Ticket className="w-3.5 h-3.5 text-[#AA767C]" />
              <span>Attendee Workspace</span>
            </Link>
            {user.isOrganizer && (
              <Link
                to="/organizer"
                onClick={onClose}
                className="flex items-center gap-2.5 px-4 py-1.5 text-xs font-medium text-gray-700 hover:bg-[#FAF7F5] hover:text-[#63474D] transition-colors"
              >
                <Shield className="w-3.5 h-3.5 text-[#63474D]" />
                <span>Organizer Workspace</span>
              </Link>
            )}
            {(user.hasExhibitorApplications || user.roles?.includes('EXHIBITOR')) && (
              <Link
                to="/exhibitor/booths"
                onClick={onClose}
                className="flex items-center gap-2.5 px-4 py-1.5 text-xs font-medium text-gray-700 hover:bg-[#FAF7F5] hover:text-[#63474D] transition-colors"
              >
                <Store className="w-3.5 h-3.5 text-[#FFA686]" />
                <span>Exhibitor Workspace</span>
              </Link>
            )}
          </div>
        )}

        <div className="pt-1 border-t border-[#E8DDD7]/60">
          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer text-left"
          >
            <LogOut className="w-4 h-4 text-red-500" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    )}
  </div>
);
