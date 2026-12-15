import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLandingContent } from '../context/LandingContentContext';
import { HeaderExhibitorExploreBar } from './header/HeaderExhibitorExploreBar';
import { HeaderMobileDrawer } from './header/HeaderMobileDrawer';
import { HeaderQuickSubnav } from './header/HeaderQuickSubnav';
import { HeaderUserDropdown } from './header/HeaderUserDropdown';
import {
  DEFAULT_HEADER_AVATAR,
  HEADER_AUTH_ROUTES,
  getHeaderDashboardPath,
  getHeaderProfilePath,
  getHeaderPublicNavLinks,
  isHeaderTabActive,
} from './header/headerHelpers';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { user, isAuthenticated, logout } = useAuth();
  const landingContent = useLandingContent();
  const location = useLocation();
  const navigate = useNavigate();

  const isHome = location.pathname === '/';
  const isAuthPage = HEADER_AUTH_ROUTES.includes(location.pathname);
  const isExternalRegistration =
    location.pathname.startsWith('/e/') || (location.pathname.startsWith('/events/') && location.pathname.includes('/register'));
  const isExhibitorExplore = location.pathname === '/exhibitors';

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setUserDropdownOpen(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    await logout();
    setUserDropdownOpen(false);
    navigate('/');
  };

  const publicNavLinks = getHeaderPublicNavLinks(isHome, isHome ? landingContent : undefined);
  const redirectQuerySuffix = encodeURIComponent(location.pathname + location.search);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 lg:px-8 pt-2.5 sm:pt-3.5 pointer-events-none transition-all duration-300">
      <div
        className={`pointer-events-auto mx-auto max-w-7xl rounded-full transition-all duration-300 px-4 sm:px-7 py-2 sm:py-2.5 relative z-30 ${
          isExternalRegistration
            ? 'bg-white/10 backdrop-blur-xl border border-white/20 shadow-lg shadow-black/5'
            : scrolled
              ? 'bg-white/15 backdrop-blur-xl border border-white/25 shadow-lg shadow-black/5'
              : 'bg-white/10 backdrop-blur-xl border border-white/20 shadow-md shadow-black/5'
        }`}
      >
        {isExhibitorExplore ? (
          <HeaderExhibitorExploreBar
            user={user}
            isAuthenticated={isAuthenticated}
            defaultAvatar={DEFAULT_HEADER_AVATAR}
            userDropdownOpen={userDropdownOpen}
            dropdownRef={dropdownRef}
            getDashboardPath={() => getHeaderDashboardPath(user)}
            onToggleDropdown={() => setUserDropdownOpen(!userDropdownOpen)}
            onCloseDropdown={() => setUserDropdownOpen(false)}
            onLogout={handleLogout}
          />
        ) : (
          <div className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-3 group shrink-0">
              <img src="/logo.webp" alt="Sheeba Logo" className="h-8 sm:h-10 w-auto object-contain group-hover:scale-105 transition-transform duration-200" />
              <div className="flex flex-col">
                <span className={`font-serif text-xl sm:text-2xl font-bold tracking-tight transition-colors leading-none ${isExternalRegistration ? 'text-white' : 'text-[#2D1F23] group-hover:text-[#63474D]'}`}>
                  Sheeba
                </span>
                <span className={`text-[8px] uppercase font-bold tracking-widest mt-0.5 ${isExternalRegistration ? 'text-white/80' : 'text-[#AA767C]'}`}>
                  Event Infrastructure
                </span>
              </div>
            </Link>

            {!isAuthenticated && !isAuthPage && !isExternalRegistration && (
              <nav className="hidden md:flex items-center gap-6 lg:gap-8">
                {publicNavLinks.map((link) =>
                  link.isInternal ? (
                    <a
                      key={link.name}
                      href={link.href}
                      className="text-xs sm:text-sm font-medium text-gray-700 hover:text-[#63474D] transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#63474D] hover:after:w-full after:transition-all after:duration-200"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      key={link.name}
                      to={link.href}
                      className="text-xs sm:text-sm font-medium text-gray-700 hover:text-[#63474D] transition-colors py-1 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 after:h-0.5 after:bg-[#63474D] hover:after:w-full after:transition-all after:duration-200"
                    >
                      {link.name}
                    </Link>
                  )
                )}
              </nav>
            )}

            <div className="hidden md:flex items-center gap-3">
              {isAuthenticated && user ? (
                <HeaderUserDropdown
                  user={user}
                  defaultAvatar={DEFAULT_HEADER_AVATAR}
                  isExternalRegistration={isExternalRegistration}
                  isOpen={userDropdownOpen}
                  dropdownRef={dropdownRef}
                  getDashboardPath={() => getHeaderDashboardPath(user)}
                  getProfilePath={() => getHeaderProfilePath(user)}
                  onToggle={() => setUserDropdownOpen(!userDropdownOpen)}
                  onClose={() => setUserDropdownOpen(false)}
                  onLogout={handleLogout}
                />
              ) : isAuthPage ? (
                <Link to="/" className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-300 text-gray-700 text-xs font-semibold hover:bg-gray-100 transition-colors">
                  <span>Back to Home</span>
                </Link>
              ) : (
                <div className="flex items-center gap-2.5">
                  <Link
                    to={isExternalRegistration ? `/login?redirect=${redirectQuerySuffix}` : '/login'}
                    className={`inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${isExternalRegistration ? 'text-white hover:text-white/80 hover:bg-white/10' : 'text-gray-700 hover:text-[#63474D] hover:bg-gray-100'}`}
                  >
                    Log In
                  </Link>
                  <Link
                    to={isExternalRegistration ? `/login?mode=signup&redirect=${redirectQuerySuffix}` : '/login?mode=signup'}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] shadow-xs hover:shadow-sm transition-all duration-200"
                  >
                    <span>Sign Up</span>
                    <ArrowRight className="w-3.5 h-3.5 text-white" />
                  </Link>
                </div>
              )}
            </div>

            <div className="flex md:hidden items-center gap-2">
              {isAuthenticated && user && (
                <button type="button" onClick={() => setUserDropdownOpen(!userDropdownOpen)} className="flex items-center gap-1.5 p-1 rounded-full border border-[#E8DDD7]">
                  <img src={user.avatarUrl || DEFAULT_HEADER_AVATAR} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
                </button>
              )}
              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-lg text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer"
                aria-label="Toggle navigation menu"
              >
                {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        )}
      </div>

      {isAuthenticated && user && !isExternalRegistration && !isExhibitorExplore && (
        <HeaderQuickSubnav user={user} pathname={location.pathname} isTabActive={(p) => isHeaderTabActive(location.pathname, p)} />
      )}

      {isOpen && !isExhibitorExplore && (
        <HeaderMobileDrawer
          user={user}
          isAuthenticated={isAuthenticated}
          defaultAvatar={DEFAULT_HEADER_AVATAR}
          isExternalRegistration={isExternalRegistration}
          redirectQuerySuffix={redirectQuerySuffix}
          publicNavLinks={publicNavLinks}
          onClose={() => setIsOpen(false)}
          onLogout={handleLogout}
        />
      )}
    </header>
  );
}
