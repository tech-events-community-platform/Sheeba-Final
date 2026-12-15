import type { User } from '../../types/user';
import type { LandingPageContent } from '../../types/landing';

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

export const getHeaderPublicNavLinks = (isHome: boolean, content?: LandingPageContent) => {
  if (!isHome) {
    return [
      { name: 'Home', href: '/', isInternal: false },
      { name: 'Exhibitors', href: '/#exhibitors', isInternal: false },
      { name: 'Contact Us', href: '/contact', isInternal: false },
    ];
  }

  const roles = content?.roleSpotlight.roles;
  const hasAnyVisibleRole = roles
    ? roles.attendees.visible || roles.organizers.visible || roles.sponsors.visible || roles.exhibitors.visible
    : true;

  const links = [
    {
      name: 'Features',
      href: '#features',
      isInternal: true,
      visible: content ? content.roleSpotlight.visible && hasAnyVisibleRole : true,
    },
    {
      name: 'Explore Events',
      href: '#explore-events',
      isInternal: true,
      visible: content ? content.exploreEvents.visible : true,
    },
    {
      name: 'How It Works',
      href: '#how-it-works',
      isInternal: true,
      visible: content ? content.howItWorks.visible : true,
    },
    {
      name: 'Exhibitors',
      href: '#exhibitors',
      isInternal: true,
      visible: content ? content.roleSpotlight.visible && content.roleSpotlight.roles.exhibitors.visible : true,
    },
    {
      name: 'Contact Us',
      href: '#contact',
      isInternal: true,
      visible: content ? content.contact.visible : true,
    },
  ];

  return links
    .filter((item) => item.visible)
    .map(({ name, href, isInternal }) => ({ name, href, isInternal }));
};
