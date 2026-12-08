import React from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSidebarState } from '../hooks/useSidebarState';
import { SPONSOR_NAV_ITEMS, SponsorSidebar } from './SponsorSidebar';

export const SponsorLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { mobileMenuOpen, setMobileMenuOpen, isCollapsed, toggleCollapsed } = useSidebarState();

  const handleLogout = async () => {
    await logout();
    navigate('/sponsor/auth');
  };

  const isTabActive = (path: string) => {
    if (path === '/sponsor') {
      return location.pathname === '/sponsor' || location.pathname === '/sponsor/explore';
    }
    return location.pathname.startsWith(path);
  };

  const workspaceName = user?.companyName || user?.name || 'Sponsor Workspace';

  return (
    <div className="min-h-screen bg-[#FCFAFC] flex flex-col md:flex-row">
      <div className="md:hidden bg-[#2D1F23] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 border-b border-white/10 shadow-sm">
        <div className="flex items-center gap-2.5">
          <img src="/logo.webp" alt="Sheeba Logo" className="h-8 w-auto object-contain shrink-0" />
          <div>
            <span className="font-serif font-bold text-sm text-white truncate max-w-[170px] block">{workspaceName}</span>
            <p className="text-[10px] text-white/70">Sponsor workspace</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-white/10 text-white border border-white/15 cursor-pointer"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <div className="md:hidden bg-[#3b2a2e] text-white py-2 px-3 border-b border-white/10 overflow-x-auto scrollbar-none flex gap-1.5 sticky top-[57px] z-30">
        {SPONSOR_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isTabActive(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap flex items-center gap-1.5 transition-colors ${
                active ? 'bg-[#AA767C] text-white shadow-xs' : 'text-white/70 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#FFA686]" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden animate-fade-in"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <SponsorSidebar
        workspaceName={workspaceName}
        isCollapsed={isCollapsed}
        mobileMenuOpen={mobileMenuOpen}
        isTabActive={isTabActive}
        onToggleCollapsed={toggleCollapsed}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <main className="flex-1 min-w-0 p-4 sm:p-6 md:p-8 lg:p-10 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};
