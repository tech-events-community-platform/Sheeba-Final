import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ChevronDown, LogOut, Store } from 'lucide-react';
import type { User } from '../../types/user';

interface HeaderExhibitorExploreBarProps {
  user: User | null;
  isAuthenticated: boolean;
  defaultAvatar: string;
  userDropdownOpen: boolean;
  dropdownRef: React.RefObject<HTMLDivElement | null>;
  getDashboardPath: () => string;
  onToggleDropdown: () => void;
  onCloseDropdown: () => void;
  onLogout: () => void;
}

export const HeaderExhibitorExploreBar: React.FC<HeaderExhibitorExploreBarProps> = ({
  user,
  isAuthenticated,
  defaultAvatar,
  userDropdownOpen,
  dropdownRef,
  getDashboardPath,
  onToggleDropdown,
  onCloseDropdown,
  onLogout,
}) => (
  <div className="flex items-center justify-between gap-3 w-full">
    <Link
      to="/#exhibitors"
      className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs font-semibold text-[#2D1F23] bg-white/70 hover:bg-white border border-[#E8DDD7] hover:border-[#63474D]/30 shadow-xs hover:shadow-sm transition-all duration-200 group"
    >
      <ArrowLeft className="w-3.5 h-3.5 text-[#63474D] group-hover:-translate-x-0.5 transition-transform" />
      <span className="hidden xs:inline sm:inline">Back to Exhibitors</span>
      <span className="xs:hidden sm:hidden">Back</span>
    </Link>

    <Link to="/" className="flex items-center gap-2.5 group shrink-0">
      <img src="/logo.webp" alt="Sheeba Logo" className="h-7 sm:h-8 w-auto object-contain group-hover:scale-105 transition-transform duration-200" />
      <div className="hidden sm:flex flex-col">
        <span className="font-serif text-lg sm:text-xl font-bold tracking-tight text-[#2D1F23] leading-none">Sheeba</span>
        <span className="text-[7px] uppercase font-bold tracking-widest text-[#AA767C] mt-0.5">Event Infrastructure</span>
      </div>
    </Link>

    <div className="flex items-center gap-2">
      {isAuthenticated && user ? (
        <div className="flex items-center gap-2">
          <Link
            to={user.role === 'EXHIBITOR' ? '/exhibitor' : getDashboardPath()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] shadow-xs transition-all"
          >
            <Store className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{user.role === 'EXHIBITOR' ? 'Exhibitor Portal' : 'Dashboard'}</span>
          </Link>

          <div className="relative z-50" ref={dropdownRef}>
            <button
              type="button"
              onClick={onToggleDropdown}
              className="flex items-center gap-1 p-1 bg-white/60 border border-[#E8DDD7] rounded-full hover:border-[#63474D]/40 cursor-pointer"
            >
              <img
                src={user.avatarUrl || defaultAvatar}
                alt=""
                className="w-7 h-7 rounded-full object-cover border border-[#FFA686]/60 shadow-xs"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = defaultAvatar;
                }}
              />
              <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
            </button>

            {userDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#E8DDD7] py-2 z-50 animate-fade-in">
                <div className="px-4 py-2 border-b border-[#E8DDD7]/60">
                  <p className="text-xs font-bold text-[#2D1F23] truncate">{user.name}</p>
                  <p className="text-[11px] text-gray-500 truncate">{user.email}</p>
                </div>
                <div className="py-1">
                  <Link
                    to="/exhibitor"
                    onClick={onCloseDropdown}
                    className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-gray-700 hover:bg-[#FAF7F5] hover:text-[#63474D] transition-colors"
                  >
                    <Store className="w-4 h-4 text-[#AA767C]" />
                    <span>Exhibitor Portal</span>
                  </Link>
                </div>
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
        </div>
      ) : (
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/exhibitor/auth?returnTo=/exhibitors"
            className="inline-flex items-center px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold text-gray-700 hover:text-[#63474D] hover:bg-black/5 transition-colors"
          >
            Log In
          </Link>
          <Link
            to="/exhibitor/auth?mode=register&returnTo=/exhibitors"
            className="inline-flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] shadow-xs hover:shadow-sm transition-all duration-200"
          >
            <span>Sign Up</span>
            <ArrowRight className="w-3.5 h-3.5 text-white" />
          </Link>
        </div>
      )}
    </div>
  </div>
);
