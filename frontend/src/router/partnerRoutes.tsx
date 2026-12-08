import { Navigate, type RouteObject } from 'react-router-dom';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { SponsorLayout } from '../layouts/SponsorLayout';
import { ExhibitorLayout } from '../layouts/ExhibitorLayout';
import { lazyPage } from './lazyPage';

const ChangePasswordPage = lazyPage(() => import('../pages/shared/ChangePasswordPage'), 'ChangePasswordPage');

const SponsorExplorePage = lazyPage(() => import('../pages/sponsor/SponsorExplorePage'), 'SponsorExplorePage');
const SponsorDeliverablesPage = lazyPage(() => import('../pages/sponsor/SponsorDeliverablesPage'), 'SponsorDeliverablesPage');
const SponsorApplicationDetailPage = lazyPage(() => import('../pages/sponsor/SponsorApplicationDetailPage'), 'SponsorApplicationDetailPage');
const SponsorEventsPage = lazyPage(() => import('../pages/sponsor/SponsorEventsPage'), 'SponsorEventsPage');
const SponsorReportsPage = lazyPage(() => import('../pages/sponsor/SponsorReportsPage'), 'SponsorReportsPage');
const SponsorSettingsPage = lazyPage(() => import('../pages/sponsor/SponsorSettingsPage'), 'SponsorSettingsPage');
const SponsorRecycleBinPage = lazyPage(() => import('../pages/sponsor/SponsorRecycleBinPage'), 'SponsorRecycleBinPage');

const ExhibitorExplorePage = lazyPage(() => import('../pages/exhibitor/ExhibitorExplorePage'), 'ExhibitorExplorePage');
const ExhibitorBoothsPage = lazyPage(() => import('../pages/exhibitor/ExhibitorBoothsPage'), 'ExhibitorBoothsPage');
const ExhibitorSettingsPage = lazyPage(() => import('../pages/exhibitor/ExhibitorSettingsPage'), 'ExhibitorSettingsPage');
const ExhibitorRecycleBinPage = lazyPage(() => import('../pages/exhibitor/ExhibitorRecycleBinPage'), 'ExhibitorRecycleBinPage');

export const partnerRoutes: RouteObject[] = [
  {
    path: '/sponsor',
    element: <ProtectedRoute allowedRoles={['SPONSOR']} />,
    children: [
      {
        element: <SponsorLayout />,
        children: [
          { index: true, element: <SponsorExplorePage /> },
          { path: 'explore', element: <SponsorExplorePage /> },
          { path: 'explore/:id', element: <SponsorApplicationDetailPage /> },
          { path: 'applications/:id', element: <SponsorApplicationDetailPage /> },
          { path: 'deals', element: <Navigate to="/sponsor/events" replace /> },
          { path: 'events', element: <SponsorEventsPage /> },
          { path: 'reports', element: <SponsorReportsPage /> },
          { path: 'deliverables', element: <SponsorDeliverablesPage /> },
          { path: 'recycle-bin', element: <SponsorRecycleBinPage /> },
          { path: 'settings', element: <SponsorSettingsPage /> },
          { path: 'change-password', element: <ChangePasswordPage /> },
          { path: 'dashboard', element: <Navigate to="/sponsor" replace /> },
        ],
      },
    ],
  },
  {
    path: '/exhibitor',
    element: <ExhibitorLayout />,
    children: [
      { index: true, element: <ExhibitorExplorePage /> },
      { path: 'explore', element: <ExhibitorExplorePage /> },
      {
        element: <ProtectedRoute unauthenticatedRedirect="/exhibitor/auth" />,
        children: [
          { path: 'booths', element: <ExhibitorBoothsPage /> },
          { path: 'applications', element: <ExhibitorBoothsPage /> },
          { path: 'recycle-bin', element: <ExhibitorRecycleBinPage /> },
          { path: 'settings', element: <ExhibitorSettingsPage /> },
          { path: 'change-password', element: <ChangePasswordPage /> },
        ],
      },
    ],
  },
];
