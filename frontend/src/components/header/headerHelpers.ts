import type { User } from '../../types/user';

export const DEFAULT_HEADER_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80';

export const HEADER_AUTH_ROUTES = [
  '/login',
  '/register',
  '/verify-otp',
  '/pending-approval',
  '/sponsor/auth',
  '/sponsor/forgot-password',
  '/exhibitor/auth',
];

export const isHeaderTabActive = (pathname: string, path: string): boolean => {
  if (path === '/') return pathname === '/';
  if (path === '/app') return pathname === '/app';
  return pathname.startsWith(path);
};

export const getHeaderDashboardPath = (user: User | null | undefined): string => {
  if (!user) return '/app';
  if (user.role === 'ADMIN') return '/admin';
  if (user.role === 'ORGANIZER') return '/organizer';
  if (user.role === 'SPONSOR') return '/sponsor';
  if (user.role === 'EXHIBITOR') return '/exhibitor';
  return '/app';
};

export const getHeaderProfilePath = (user: User | null | undefined): string => {
  if (!user) return '/app/profile';
  if (user.role === 'ORGANIZER') return '/organizer/events';
  if (user.role === 'ADMIN') return '/admin';
  return '/app/profile';
};

export const getHeaderPublicNavLinks = (isHome: boolean) =>
  isHome
    ? [
        { name: 'Features', href: '#features', isInternal: true },
        { name: 'Explore Events', href: '#explore-events', isInternal: true },
        { name: 'How It Works', href: '#how-it-works', isInternal: true },
        { name: 'Exhibitors', href: '#exhibitors', isInternal: true },
        { name: 'Contact Us', href: '#contact', isInternal: true },
      ]
    : [
        { name: 'Home', href: '/', isInternal: false },
        { name: 'Exhibitors', href: '/#exhibitors', isInternal: false },
        { name: 'Contact Us', href: '/contact', isInternal: false },
      ];
