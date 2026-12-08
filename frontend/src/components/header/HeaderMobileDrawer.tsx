import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, LayoutDashboard, LogOut, PlusCircle, Ticket } from 'lucide-react';
import type { User } from '../../types/user';

interface HeaderMobileDrawerProps {
  user: User | null;
  isAuthenticated: boolean;
  defaultAvatar: string;
  isExternalRegistration: boolean;
  redirectQuerySuffix: string;
  publicNavLinks: Array<{ name: string; href: string; isInternal: boolean }>;
  onClose: () => void;
  onLogout: () => void;
}

export const HeaderMobileDrawer: React.FC<HeaderMobileDrawerProps> = ({
  user,
  isAuthenticated,
  defaultAvatar,
  isExternalRegistration,
  redirectQuerySuffix,
  publicNavLinks,
  onClose,
  onLogout,
}) => (
  <div className="pointer-events-auto md:hidden mt-2 mx-auto max-w-lg w-full rounded-3xl bg-white/98 backdrop-blur-xl border border-gray-200 shadow-2xl px-6 py-6 transition-all duration-300 max-h-[80vh] overflow-y-auto">
    <div className="flex flex-col gap-4">
      {isAuthenticated && user && (
        <div className="pb-3 border-b border-gray-100 space-y-2">
          <div className="flex items-center gap-3">
            <img src={user.avatarUrl || defaultAvatar} alt={user.name} className="w-10 h-10 rounded-full object-cover border border-[#FFA686]/60" />
            <div className="flex flex-col">
              <span className="text-sm font-bold text-[#2D1F23]">{user.name}</span>
              <span className="text-xs text-gray-500">{user.email}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-1.5">
            {user.role === 'ATTENDEE' && (
              <>
                <Link to="/app/events" onClick={onClose} className="flex items-center gap-2 py-2 px-3 rounded-xl bg-[#FAF7F5] text-xs font-semibold text-[#63474D]">
                  <Ticket className="w-4 h-4" />
                  <span>🎟️ My Tickets &amp; Passes</span>
                </Link>
                <Link to="/app/record" onClick={onClose} className="flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-gray-50 text-xs font-medium text-gray-700">
                  <Award className="w-4 h-4 text-[#FFA686]" />
                  <span>🏆 My Badges &amp; Records</span>
                </Link>
                <Link to="/app" onClick={onClose} className="flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-gray-50 text-xs font-medium text-gray-700">
                  <LayoutDashboard className="w-4 h-4 text-[#AA767C]" />
                  <span>📊 Dashboard</span>
                </Link>
              </>
            )}

            {user.role === 'ORGANIZER' && (
              <>
                <Link to="/organizer/events" onClick={onClose} className="flex items-center gap-2 py-2 px-3 rounded-xl bg-[#FAF7F5] text-xs font-semibold text-[#63474D]">
                  <img src="/calendar.webp" alt="Calendar" className="w-4 h-4 object-contain" />
                  <span>My Events</span>
                </Link>
                <Link to="/organizer/events/create" onClick={onClose} className="flex items-center gap-2 py-2 px-3 rounded-xl hover:bg-gray-50 text-xs font-medium text-gray-700">
                  <PlusCircle className="w-4 h-4 text-[#FFA686]" />
                  <span>➕ Create Event</span>
                </Link>
              </>
            )}
          </div>
        </div>
      )}

      {!isAuthenticated && !isExternalRegistration && (
        <div className="flex flex-col gap-2">
          {publicNavLinks.map((link) =>
            link.isInternal ? (
              <a key={link.name} href={link.href} onClick={onClose} className="text-sm font-medium text-gray-800 hover:text-[#63474D] py-1.5 transition-colors">
                {link.name}
              </a>
            ) : (
              <Link key={link.name} to={link.href} onClick={onClose} className="text-sm font-medium text-gray-800 hover:text-[#63474D] py-1.5 transition-colors">
                {link.name}
              </Link>
            )
          )}
        </div>
      )}

      <div className="pt-4 border-t border-gray-100">
        {isAuthenticated && user ? (
          <button
            type="button"
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border border-red-200 bg-red-50/50 text-red-600 font-semibold text-xs transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <Link
              to={isExternalRegistration ? `/login?redirect=${redirectQuerySuffix}` : '/login'}
              onClick={onClose}
              className="flex items-center justify-center py-2.5 rounded-xl border border-gray-300 text-gray-800 font-semibold text-xs hover:bg-gray-50 transition-colors"
            >
              Log In
            </Link>
            <Link
              to={isExternalRegistration ? `/login?mode=signup&redirect=${redirectQuerySuffix}` : '/login?mode=signup'}
              onClick={onClose}
              className="flex items-center justify-center gap-1 py-2.5 rounded-xl bg-[#63474D] text-white font-bold text-xs shadow-xs hover:bg-[#523a3f] transition-colors"
            >
              <span>Sign Up</span>
              <ArrowRight className="w-3.5 h-3.5 text-white" />
            </Link>
          </div>
        )}
      </div>
    </div>
  </div>
);
