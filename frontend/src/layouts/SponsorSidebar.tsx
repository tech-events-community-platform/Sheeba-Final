import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Award,
  BarChart3,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Compass,
  LogOut,
  Settings,
  Trash2,
} from 'lucide-react';

export const SPONSOR_NAV_ITEMS = [
  { name: 'Explore', path: '/sponsor', icon: Compass, subtitle: 'Marketplace' },
  { name: 'My Events', path: '/sponsor/events', icon: CalendarCheck, subtitle: 'Granted Activations & Pipeline' },
  { name: 'Reports', path: '/sponsor/reports', icon: BarChart3, subtitle: 'Engagement Reports' },
  { name: 'Brand Deliverables and Contact', path: '/sponsor/deliverables', icon: Award, subtitle: 'Assets & Rep Info' },
  { name: 'Recycle Bin', path: '/sponsor/recycle-bin', icon: Trash2, subtitle: 'Restoration' },
  { name: 'Settings', path: '/sponsor/settings', icon: Settings, subtitle: 'Security & Preferences' },
];

interface SponsorSidebarProps {
  workspaceName: string;
  isCollapsed: boolean;
  mobileMenuOpen: boolean;
  isTabActive: (path: string) => boolean;
  onToggleCollapsed: () => void;
  onCloseMobileMenu: () => void;
  onLogout: () => void;
}

export const SponsorSidebar: React.FC<SponsorSidebarProps> = ({
  workspaceName,
  isCollapsed,
  mobileMenuOpen,
  isTabActive,
  onToggleCollapsed,
  onCloseMobileMenu,
  onLogout,
}) => (
  <aside
    style={{
      backgroundImage: "url('/sponsor-sidebar.webp')",
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }}
    className={`fixed md:sticky top-0 left-0 z-50 h-screen ${
      isCollapsed ? 'md:w-16' : 'md:w-64'
    } w-64 flex flex-col transition-all duration-300 md:translate-x-0 relative shadow-xl ${
      mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
    }`}
  >
    <div className="absolute inset-0 bg-gradient-to-b from-[#2D1F23]/90 via-[#402a30]/88 to-[#24171a]/95 backdrop-blur-[2px] pointer-events-none" />

    <div className="relative z-10 flex flex-col h-full text-white">
      {!isCollapsed ? (
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/logo.webp" alt="Sheeba Logo" className="h-9 w-auto object-contain shrink-0 drop-shadow-xs" />
            <div className="min-w-0 flex-1">
              <span className="font-serif font-bold text-sm text-white tracking-tight truncate block">{workspaceName}</span>
              <p className="text-[10px] text-white/60">Sponsor workspace</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="hidden md:flex p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 ml-1"
            title="Minimize sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="py-3.5 border-b border-white/10 flex flex-col items-center gap-2">
          <img src="/logo.webp" alt="Sheeba Logo" className="h-8 w-auto object-contain shrink-0 drop-shadow-xs" />
          <button
            type="button"
            onClick={onToggleCollapsed}
            className="hidden md:flex p-1.5 rounded-xl bg-white/10 text-[#FFA686] hover:bg-white/20 transition-colors cursor-pointer"
            title="Expand sidebar"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <nav className="flex-1 px-2 py-2 space-y-1.5 overflow-y-auto">
        {SPONSOR_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isTabActive(item.path);
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/sponsor'}
              title={isCollapsed ? item.name : undefined}
              onClick={onCloseMobileMenu}
              className={`flex items-center ${
                isCollapsed ? 'md:justify-center px-2 py-2.5' : 'justify-between px-3.5 py-2.5'
              } rounded-xl text-xs font-medium transition-all ${
                active
                  ? `bg-[#AA767C]/90 text-white font-bold shadow-sm ${isCollapsed ? '' : 'border-l-4 border-[#FFA686]'}`
                  : 'text-white/80 hover:text-white hover:bg-white/10'
              }`}
            >
              <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2.5'}`}>
                <Icon className={`w-4 h-4 ${active ? 'text-[#FFA686]' : 'text-white/70'}`} />
                {!isCollapsed && <span>{item.name}</span>}
              </div>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2 bg-black/20">
        <button
          type="button"
          onClick={onLogout}
          title={isCollapsed ? 'Sign Out' : undefined}
          className={`w-full flex items-center ${
            isCollapsed ? 'md:justify-center p-2' : 'gap-2.5 px-3 py-2'
          } text-xs font-semibold text-red-300 hover:text-white hover:bg-red-500/20 rounded-xl transition-colors cursor-pointer`}
        >
          <LogOut className="w-4 h-4 text-red-400" />
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  </aside>
);
