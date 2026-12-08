import React from 'react';
import { Link, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import { Footer } from '../components/layout/Footer';
import { useSidebarState } from '../hooks/useSidebarState';
import { ExhibitorSidebar } from './ExhibitorSidebar';

export const ExhibitorLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { mobileMenuOpen, setMobileMenuOpen, isCollapsed, toggleCollapsed } = useSidebarState();

  const handleLogout = async () => {
    await logout();
    navigate('/exhibitor/auth');
  };

  const isExploreRoute = location.pathname === '/exhibitor/explore' || location.pathname === '/exhibitor';

  if (!user && isExploreRoute) {
    return (
      <div className="min-h-screen bg-[#FAF7F5] flex flex-col font-sans">
        <Header />
        <main className="flex-1 pt-24 sm:pt-28 pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/exhibitor/auth" state={{ from: location }} replace />;
  }

  return (
    <div className="min-h-screen bg-[#FAF7F5] flex flex-col md:flex-row font-sans">
      <div className="md:hidden bg-white border-b border-[#E8DDD7] px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-2">
          <Link to="/exhibitor" className="flex items-center gap-2">
            <span className="font-serif font-black text-xl text-[#2D1F23] tracking-tight">SHEEBA</span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#63474D]/10 text-[#63474D] uppercase">
              Exhibitor
            </span>
          </Link>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-[#2D1F23] hover:bg-gray-100"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <ExhibitorSidebar
        user={user}
        pathname={location.pathname}
        isCollapsed={isCollapsed}
        mobileMenuOpen={mobileMenuOpen}
        onToggleCollapsed={toggleCollapsed}
        onCloseMobileMenu={() => setMobileMenuOpen(false)}
        onLogout={handleLogout}
      />

      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
};
