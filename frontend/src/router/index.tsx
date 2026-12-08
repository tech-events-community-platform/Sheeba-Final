import { createBrowserRouter, Navigate } from 'react-router-dom';
import { publicRoutes } from './publicRoutes';
import { portalRoutes } from './portalRoutes';
import { partnerRoutes } from './partnerRoutes';

export const router = createBrowserRouter([
  publicRoutes,
  ...portalRoutes,
  ...partnerRoutes,
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
