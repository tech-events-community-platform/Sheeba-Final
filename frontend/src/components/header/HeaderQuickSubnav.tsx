import React from 'react';
import { Link } from 'react-router-dom';
import { Award, BarChart3, LayoutDashboard, PlusCircle, Shield, Ticket, User as UserIcon } from 'lucide-react';
import type { User } from '../../types/user';

interface HeaderQuickSubnavProps {
  user: User;
  pathname: string;
  isTabActive: (path: string) => boolean;
}

const navPillCls = (active: boolean) =>
  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-semibold transition-all ${
    active ? 'bg-[#63474D] text-white shadow-xs' : 'text-[#63474D] hover:bg-[#63474D]/10'
  }`;

export const HeaderQuickSubnav: React.FC<HeaderQuickSubnavProps> = ({ user, pathname, isTabActive }) => (
  <div className="pointer-events-auto mt-2 mx-auto max-w-5xl rounded-full bg-[#FAF7F5]/95 backdrop-blur-md border border-[#E8DDD7] py-1.5 px-4 sm:px-6 shadow-sm overflow-x-auto scrollbar-none relative z-10">
    <div className="max-w-7xl mx-auto flex items-center justify-start sm:justify-center gap-2 sm:gap-4 whitespace-nowrap min-w-max text-xs">
      {user.role === 'ATTENDEE' && (
        <>
          <Link to="/app" className={navPillCls(pathname === '/app')}>
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>📊 Dashboard</span>
          </Link>
          <Link to="/app/events" className={navPillCls(isTabActive('/app/events') || isTabActive('/app/ticket'))}>
            <Ticket className="w-3.5 h-3.5" />
            <span>🎟️ My Tickets &amp; Passes</span>
          </Link>
          <Link to="/app/record" className={navPillCls(isTabActive('/app/record'))}>
            <Award className="w-3.5 h-3.5" />
            <span>🏆 My Badges &amp; Records</span>
          </Link>
          <Link to="/app/profile" className={navPillCls(isTabActive('/app/profile') && pathname !== '/app/profile/attendance')}>
            <UserIcon className="w-3.5 h-3.5" />
            <span>👤 My Profile</span>
          </Link>
        </>
      )}

      {user.role === 'ORGANIZER' && (
        <>
          <Link to="/organizer/events" className={navPillCls(isTabActive('/organizer/events') && pathname !== '/organizer/events/create')}>
            <img src="/calendar.webp" alt="Calendar" className="w-3.5 h-3.5 object-contain" />
            <span>My Events</span>
          </Link>
          <Link to="/organizer/events/create" className={navPillCls(isTabActive('/organizer/events/create'))}>
            <PlusCircle className="w-3.5 h-3.5" />
            <span>➕ Create Event</span>
          </Link>
          <Link to="/organizer" className={navPillCls(pathname === '/organizer')}>
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>📊 Organizer Studio</span>
          </Link>
          <Link to="/organizer/reports" className={navPillCls(isTabActive('/organizer/reports'))}>
            <BarChart3 className="w-3.5 h-3.5" />
            <span>📈 Reports &amp; Badges</span>
          </Link>
        </>
      )}

      {user.role === 'ADMIN' && (
        <>
          <Link to="/admin" className={navPillCls(pathname === '/admin')}>
            <Shield className="w-3.5 h-3.5" />
            <span>🛡️ Admin Portal</span>
          </Link>
          <Link to="/admin/users" className={navPillCls(isTabActive('/admin/users'))}>
            <UserIcon className="w-3.5 h-3.5" />
            <span>👥 Users Management</span>
          </Link>
          <Link to="/admin/events" className={navPillCls(isTabActive('/admin/events'))}>
            <img src="/calendar.webp" alt="Calendar" className="w-3.5 h-3.5 object-contain" />
            <span>Events Moderation</span>
          </Link>
        </>
      )}
    </div>
  </div>
);
