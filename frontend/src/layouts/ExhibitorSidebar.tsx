import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Building2, ChevronLeft, ChevronRight, Compass, Layers, LogOut, Settings, Store, Trash2, X } from 'lucide-react';
import type { User } from '../types/user';

export const EXHIBITOR_NAV_ITEMS = [
  { name: 'Explore Events', path: '/exhibitor/explore', icon: Compass, subtitle: 'Open Booth Calls' },
  { name: 'My Booths & Applications', path: '/exhibitor/booths', icon: Layers, subtitle: 'Bookings & Pipeline' },
  { name: 'Recycle Bin', path: '/exhibitor/recycle-bin', icon: Trash2, subtitle: 'Restoration' },
  { name: 'Settings & Profile', path: '/exhibitor/settings', icon: Settings, subtitle: 'Company Details' },
];

interface ExhibitorSidebarProps {
  user: User;
  pathname: string;
  isCollapsed: boolean;
  mobileMenuOpen: boolean;
  onToggleCollapsed: () => void;
  onCloseMobileMenu: () => void;
  onLogout: () => void;
}

export const ExhibitorSidebar: React.FC<ExhibitorSidebarProps> = ({
  user,
  pathname,
  isCollapsed,
  mobileMenuOpen,
  onToggleCollapsed,
  onCloseMobileMenu,
  onLogout,
}) => (
  <>
    <aside
      className={`hidden md:flex flex-col bg-white border-r border-[#E8DDD7] sticky top-0 h-screen transition-all duration-200 z-30 shrink-0 ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
    >
      <div className="p-5 border-b border-[#E8DDD7] flex items-center justify-between">
        <Link to="/exhibitor" className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-9 h-9 rounded-xl bg-[#63474D] flex items-center justify-center text-white shrink-0 shadow-xs">
            <Store className="w-5 h-5" />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <span className="font-serif font-black text-lg text-[#2D1F23] tracking-tight block">SHEEBA</span>
              <span className="text-[10px] uppercase font-bold text-[#63474D] tracking-wider block">Exhibitors Portal</span>
            </div>
          )}
        </Link>

        <button
          onClick={onToggleCollapsed}
          className="p-1 rounded-lg text-gray-400 hover:text-black hover:bg-gray-100 transition-colors"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {!isCollapsed && (
        <div className="px-5 py-4 border-b border-gray-100 bg-[#FAF7F5]/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-gray-600 font-bold text-xs shrink-0">
              <Building2 className="w-4 h-4 text-[#63474D]" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#2D1F23] truncate">
                {user?.companyName || user?.organization || user?.name || 'Exhibitor Company'}
              </p>
              <span className="text-[10px] text-gray-400 block truncate">{user?.industryCategory || 'Registered Exhibitor'}</span>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {EXHIBITOR_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path || (item.path === '/exhibitor/explore' && pathname === '/exhibitor');
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                isActive ? 'bg-[#63474D] text-white shadow-2xs' : 'text-[#756366] hover:bg-[#FAF7F5] hover:text-[#2D1F23]'
              }`}
              title={item.name}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {!isCollapsed && (
                <div className="min-w-0">
                  <span className="block truncate">{item.name}</span>
                  <span className={`text-[10px] font-normal block truncate ${isActive ? 'text-white/70' : 'text-gray-400'}`}>
                    {item.subtitle}
                  </span>
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[#E8DDD7] space-y-1">
        <button
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer ${
            isCollapsed ? 'justify-center' : ''
          }`}
          title="Log Out"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span>Log Out</span>}
        </button>
      </div>
    </aside>

    {mobileMenuOpen && (
      <div className="md:hidden fixed inset-0 z-50 bg-black/50" onClick={onCloseMobileMenu}>
        <div className="w-72 bg-white h-full p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <Store className="w-5 h-5 text-[#63474D]" />
              <span className="font-serif font-black text-lg text-[#2D1F23]">SHEEBA</span>
            </div>
            <button onClick={onCloseMobileMenu}>
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="space-y-1">
            {EXHIBITOR_NAV_ITEMS.map((item) => (
              <Link
                key={item.name}
                to={item.path}
                onClick={onCloseMobileMenu}
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-[#756366] hover:bg-[#FAF7F5]"
              >
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </Link>
            ))}
          </nav>
          <div className="pt-4 border-t border-gray-100">
            <button
              onClick={onLogout}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold text-red-600 hover:bg-red-50"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </div>
    )}
  </>
);
