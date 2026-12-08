import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, LogIn, Menu, QrCode, Settings, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { NavbarMobileMenu } from './NavbarMobileMenu';

interface NavbarProps {
  onOpenAttendeeDrawer?: () => void;
}

const LANDING_SECTIONS = [
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'interactive-demo', label: 'Interactive Demo' },
  { id: 'audiences', label: 'Audiences' },
  { id: 'team', label: 'Team' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenAttendeeDrawer: _onOpenAttendeeDrawer }) => {
  const { user, role, isAuthenticated, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => (path === '/' ? location.pathname === '/' : location.pathname.startsWith(path));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const scrollToSection = (sectionId: string) => {
    setIsMobileMenuOpen(false);
    if (location.pathname === '/') {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    navigate(`/#${sectionId}`);
  };

  return (
    <header className="sticky top-0 z-30 px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-3 pointer-events-none transition-all duration-300 print:hidden">
      <div className="pointer-events-auto max-w-7xl mx-auto rounded-full bg-white/15 backdrop-blur-xl border border-white/25 shadow-md shadow-black/5 px-4 sm:px-6">
        <div className="flex items-center justify-between h-14 sm:h-16">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img src="/logo.webp" alt="Sheeba Logo" className="h-10 sm:h-12 w-auto object-contain transition-transform group-hover:scale-105" />
            <div className="flex flex-col">
              <span className="font-serif font-bold text-xl tracking-tight text-sheeba-dark leading-none">Sheeba</span>
              <span className="text-[8.5px] font-sans font-bold text-sheeba-rose tracking-[0.18em] uppercase mt-0.5">
                EVENT INFRASTRUCTURE
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1 lg:gap-3">
            {!isAuthenticated &&
              LANDING_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="px-3 py-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors cursor-pointer rounded-lg hover:bg-black/5"
                >
                  {sec.label}
                </button>
              ))}

            {isAuthenticated && user?.hasActiveScannerEvents && (
              <Link
                to="/scanner"
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                  isActive('/scanner')
                    ? 'bg-[#63474D] text-white shadow-xs'
                    : 'bg-[#FAF7F5] text-[#63474D] hover:bg-[#63474D] hover:text-white border border-[#E8DDD7]'
                }`}
                title="Scanner Gate Portal"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Scanner Portal</span>
              </Link>
            )}

            {isAuthenticated && role === 'ADMIN' && (
              <Link
                to="/admin"
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                  isActive('/admin') ? 'bg-sheeba-purple/10 text-sheeba-purple' : 'text-gray-600 hover:text-sheeba-dark hover:bg-gray-100'
                }`}
              >
                Admin Oversight
              </Link>
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {role === 'ADMIN' && <Badge variant="primary" className="font-semibold px-3 py-1 text-xs">Admin</Badge>}
                <Link
                  to={role === 'ORGANIZER' ? '/organizer/settings' : role === 'ADMIN' ? '/admin/profile' : '/app/profile'}
                  className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full hover:bg-gray-50 transition-colors border border-gray-200/80"
                  title="My Profile & Settings"
                >
                  <img
                    src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'}
                    alt={user?.name}
                    className="w-7 h-7 rounded-full object-cover border border-[#FFA686]/60"
                  />
                  <span className="text-xs font-semibold text-[#2D1F23]">{user?.name}</span>
                  <Settings className="w-3.5 h-3.5 text-gray-500" />
                </Link>
                <button
                  onClick={handleLogout}
                  className="px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                >
                  Log out
                </button>
              </div>
            ) : !['/login', '/register', '/pending-approval'].includes(location.pathname) ? (
              <div className="flex items-center gap-2">
                <Link to="/login"><Button size="sm" variant="outline">Sign In</Button></Link>
                <Link to="/register"><Button size="sm" variant="primary" icon={<LogIn className="w-3.5 h-3.5" />}>Register</Button></Link>
              </div>
            ) : (
              <div className="flex items-center">
                <Link to="/"><Button size="sm" variant="outline" icon={<ArrowLeft className="w-3.5 h-3.5" />}>Back to Home</Button></Link>
              </div>
            )}
          </div>

          <div className="flex md:hidden items-center gap-2">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-[#2D1F23] rounded-lg hover:bg-[#E8DDD7]/40 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {isMobileMenuOpen && (
        <NavbarMobileMenu
          user={user}
          role={role}
          isAuthenticated={isAuthenticated}
          pathname={location.pathname}
          isActive={isActive}
          scrollToSection={scrollToSection}
          onClose={() => setIsMobileMenuOpen(false)}
          onLogout={handleLogout}
        />
      )}
    </header>
  );
};
