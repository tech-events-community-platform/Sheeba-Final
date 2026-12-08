import { Navigate, type RouteObject } from 'react-router-dom';
import { PublicLayout } from '../layouts/PublicLayout';
import { lazyPage } from './lazyPage';

const LandingPage = lazyPage(() => import('../pages/public/LandingPage'), 'LandingPage');
const LoginPage = lazyPage(() => import('../pages/public/LoginPage'), 'LoginPage');
const RegisterPage = lazyPage(() => import('../pages/public/RegisterPage'), 'RegisterPage');
const PendingApprovalPage = lazyPage(() => import('../pages/public/PendingApprovalPage'), 'PendingApprovalPage');
const PublicRegisterPage = lazyPage(() => import('../pages/public/PublicRegisterPage'), 'PublicRegisterPage');
const EventRegistrationCheckoutPage = lazyPage(
  () => import('../pages/public/EventRegistrationCheckoutPage'),
  'EventRegistrationCheckoutPage'
);
const PublicProfilePage = lazyPage(() => import('../pages/public/PublicProfilePage'), 'PublicProfilePage');
const BadgeDetailPage = lazyPage(() => import('../pages/public/BadgeDetailPage'), 'BadgeDetailPage');
const VerifyTicketPage = lazyPage(() => import('../pages/public/VerifyTicketPage'), 'VerifyTicketPage');
const VerifyOtpPage = lazyPage(() => import('../pages/public/VerifyOtpPage'), 'VerifyOtpPage');
const ForgotPasswordPage = lazyPage(() => import('../pages/public/ForgotPasswordPage'), 'ForgotPasswordPage');
const ContactPage = lazyPage(() => import('../pages/public/ContactPage'), 'ContactPage');
const OrganizerResponsePage = lazyPage(() => import('../pages/public/OrganizerResponsePage'), 'OrganizerResponsePage');
const SponsorAuthPage = lazyPage(() => import('../pages/sponsor/SponsorAuthPage'), 'SponsorAuthPage');
const SponsorForgotPasswordPage = lazyPage(() => import('../pages/sponsor/SponsorForgotPasswordPage'), 'SponsorForgotPasswordPage');
const ExhibitorAuthPage = lazyPage(() => import('../pages/exhibitor/ExhibitorAuthPage'), 'ExhibitorAuthPage');
const ExhibitorExplorePage = lazyPage(() => import('../pages/exhibitor/ExhibitorExplorePage'), 'ExhibitorExplorePage');

export const publicRoutes: RouteObject = {
  path: '/',
  element: <PublicLayout />,
  children: [
    { index: true, element: <LandingPage /> },
    { path: 'login', element: <LoginPage /> },
    { path: 'register', element: <RegisterPage /> },
    { path: 'verify-otp', element: <VerifyOtpPage /> },
    { path: 'forgot-password', element: <ForgotPasswordPage /> },
    { path: 'reset-password', element: <ForgotPasswordPage /> },
    { path: 'pending-approval', element: <PendingApprovalPage /> },
    { path: 'contact', element: <ContactPage /> },
    { path: 'organizer-response', element: <OrganizerResponsePage /> },
    { path: 'search', element: <Navigate to="/" replace /> },
    { path: 'e/:token', element: <PublicRegisterPage /> },
    { path: 'e/:token/register', element: <EventRegistrationCheckoutPage /> },
    { path: 'events/:id/register', element: <PublicRegisterPage /> },
    { path: 'events/:id/register/form', element: <EventRegistrationCheckoutPage /> },
    { path: 'profile/:id', element: <PublicProfilePage /> },
    { path: 'badge/:id', element: <BadgeDetailPage /> },
    { path: 'verify-ticket', element: <VerifyTicketPage /> },
    { path: 'verify/:token', element: <VerifyTicketPage /> },
    { path: 'tickets/verify/:token', element: <VerifyTicketPage /> },
    { path: 'sponsor/auth', element: <SponsorAuthPage /> },
    { path: 'sponsor/forgot-password', element: <SponsorForgotPasswordPage /> },
    { path: 'exhibitor/auth', element: <ExhibitorAuthPage /> },
    { path: 'exhibitors', element: <ExhibitorExplorePage /> },
  ],
};
