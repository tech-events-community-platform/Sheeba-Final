import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Award, Home, LogIn, QrCode, Settings, Ticket } from 'lucide-react';
import type { User, UserRole } from '../../types/user';
import { Button } from '../ui/Button';

interface NavbarMobileMenuProps {
  user: User | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  pathname: string;
  isActive: (path: string) => boolean;
  scrollToSection: (sectionId: string) => void;
  onClose: () => void;
  onLogout: () => void;
}

const LANDING_SECTIONS = [
  { id: 'features', label: 'Features' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'interactive-demo', label: 'Interactive Demo' },
  { id: 'audiences', label: 'Audiences' },
  { id: 'team', label: 'Team' },
];

export const NavbarMobileMenu: React.FC<NavbarMobileMenuProps> = ({
  user,
  role,
  isAuthenticated,
  pathname,
  isActive,
  scrollToSection,
  onClose,
  onLogout,
}) => (
  <div className="pointer-events-auto md:hidden mt-2 mx-auto max-w-lg w-full rounded-3xl border border-[#E8DDD7] bg-[#FAF7F5]/98 backdrop-blur-xl px-5 pt-4 pb-6 space-y-3 animate-fade-in shadow-2xl">
    <nav className="flex flex-col space-y-1">
      {isAuthenticated && user?.hasActiveScannerEvents && (
        <Link
          to="/scanner"
          onClick={onClose}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
            isActive('/scanner') ? 'bg-[#63474D] text-white' : 'text-[#63474D] bg-[#E8DDD7]/40 hover:bg-[#63474D] hover:text-white'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Scanner Portal</span>
        </Link>
      )}

      {!isAuthenticated ? (
        LANDING_SECTIONS.map((sec) => (
          <button
            key={sec.id}
            type="button"
            onClick={() => scrollToSection(sec.id)}
            className="px-3 py-2 text-left rounded-lg text-sm font-medium text-[#4B5563] hover:text-[#111827] hover:bg-white transition-colors"
          >
            {sec.label}
          </button>
        ))
      ) : (
        <>
          {role === 'ATTENDEE' && (
            <>
              <Link to="/app" onClick={onClose} className="px-3 py-2 rounded-lg text-sm font-semibold text-[#2D1F23] hover:bg-white flex items-center gap-2">
                <Home className="w-4 h-4 text-[#63474D]" />
                Attendee Hub
              </Link>
              <Link to="/app/events" onClick={onClose} className="px-3 py-2 rounded-lg text-sm font-semibold text-[#2D1F23] hover:bg-white flex items-center gap-2">
                <Ticket className="w-4 h-4 text-[#63474D]" />
                My Events
              </Link>
              <Link to="/app/profile" onClick={onClose} className="px-3 py-2 rounded-lg text-sm font-semibold text-[#2D1F23] hover:bg-white flex items-center gap-2">
                <Award className="w-4 h-4 text-[#63474D]" />
                My Badges &amp; Profile
              </Link>
              <Link to="/app/settings" onClick={onClose} className="px-3 py-2 rounded-lg text-sm font-semibold text-[#2D1F23] hover:bg-white flex items-center gap-2">
                <Settings className="w-4 h-4 text-[#63474D]" />
                Account Settings
              </Link>
            </>
          )}
          {role === 'ORGANIZER' && (
            <>
              <Link to="/organizer" onClick={onClose} className="px-3 py-2 rounded-lg text-sm font-semibold text-[#63474D] bg-[#63474D]/10">
                Organizer Dashboard
              </Link>
              <Link to="/organizer/events/create" onClick={onClose} className="px-3 py-2 rounded-lg text-sm font-semibold text-[#2D1F23] hover:bg-white">
                Create New Event
              </Link>
              <Link to="/organizer/settings" onClick={onClose} className="px-3 py-2 rounded-lg text-sm font-semibold text-[#2D1F23] hover:bg-white">
                Account &amp; Export Data
              </Link>
            </>
          )}
          {role === 'ADMIN' && (
            <Link to="/admin" onClick={onClose} className="px-3 py-2 rounded-lg text-sm font-semibold text-[#2D1F23] bg-white">
              Admin Oversight Panel
            </Link>
          )}
        </>
      )}
    </nav>

    <div className="pt-3 border-t border-[#E8DDD7]">
      {isAuthenticated ? (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={user?.avatarUrl} alt={user?.name} className="w-8 h-8 rounded-full border border-[#D6A184]" />
            <div>
              <p className="text-xs font-bold text-[#2D1F23]">{user?.name}</p>
              <p className="text-[10px] text-[#756366]">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={() => {
              onLogout();
              onClose();
            }}
            className="text-xs text-[#B91C1C] font-semibold"
          >
            Sign out
          </button>
        </div>
      ) : !['/login', '/register', '/pending-approval'].includes(pathname) ? (
        <div className="grid grid-cols-2 gap-2">
          <Link to="/login" onClick={onClose}>
            <Button fullWidth variant="outline">Sign In</Button>
          </Link>
          <Link to="/register" onClick={onClose}>
            <Button fullWidth variant="primary" icon={<LogIn className="w-4 h-4" />}>Register</Button>
          </Link>
        </div>
      ) : (
        <div>
          <Link to="/" onClick={onClose}>
            <Button fullWidth variant="outline" icon={<ArrowLeft className="w-4 h-4" />}>Back to Home</Button>
          </Link>
        </div>
      )}
    </div>
  </div>
);
