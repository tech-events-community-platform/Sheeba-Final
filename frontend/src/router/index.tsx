import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';

// Layouts & Guard (kept eager for fast shell rendering)
import { PublicLayout } from '../layouts/PublicLayout';
import { AttendeeLayout } from '../layouts/AttendeeLayout';
import { OrganizerLayout } from '../layouts/OrganizerLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ScannerLayout } from '../layouts/ScannerLayout';
import { SponsorLayout } from '../layouts/SponsorLayout';
import { ExhibitorLayout } from '../layouts/ExhibitorLayout';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';

const lazyPage = <
  T extends Record<K, React.ComponentType<any>>,
  K extends keyof T
>(
  loader: () => Promise<T>,
  exportName: K
) => React.lazy(() => loader().then((mod) => ({ default: mod[exportName] })));

// Public Pages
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
const ChangePasswordPage = lazyPage(() => import('../pages/shared/ChangePasswordPage'), 'ChangePasswordPage');
const ContactPage = lazyPage(() => import('../pages/public/ContactPage'), 'ContactPage');
const OrganizerResponsePage = lazyPage(() => import('../pages/public/OrganizerResponsePage'), 'OrganizerResponsePage');

// Sponsor Pages
const SponsorAuthPage = lazyPage(() => import('../pages/sponsor/SponsorAuthPage'), 'SponsorAuthPage');
const SponsorForgotPasswordPage = lazyPage(
  () => import('../pages/sponsor/SponsorForgotPasswordPage'),
  'SponsorForgotPasswordPage'
);
const SponsorExplorePage = lazyPage(() => import('../pages/sponsor/SponsorExplorePage'), 'SponsorExplorePage');
const SponsorDeliverablesPage = lazyPage(
  () => import('../pages/sponsor/SponsorDeliverablesPage'),
  'SponsorDeliverablesPage'
);
const SponsorApplicationDetailPage = lazyPage(
  () => import('../pages/sponsor/SponsorApplicationDetailPage'),
  'SponsorApplicationDetailPage'
);
const SponsorEventsPage = lazyPage(() => import('../pages/sponsor/SponsorEventsPage'), 'SponsorEventsPage');
const SponsorReportsPage = lazyPage(() => import('../pages/sponsor/SponsorReportsPage'), 'SponsorReportsPage');
const SponsorSettingsPage = lazyPage(() => import('../pages/sponsor/SponsorSettingsPage'), 'SponsorSettingsPage');

// Exhibitor Pages
const ExhibitorAuthPage = lazyPage(() => import('../pages/exhibitor/ExhibitorAuthPage'), 'ExhibitorAuthPage');
const ExhibitorExplorePage = lazyPage(() => import('../pages/exhibitor/ExhibitorExplorePage'), 'ExhibitorExplorePage');
const ExhibitorBoothsPage = lazyPage(() => import('../pages/exhibitor/ExhibitorBoothsPage'), 'ExhibitorBoothsPage');
const ExhibitorSettingsPage = lazyPage(() => import('../pages/exhibitor/ExhibitorSettingsPage'), 'ExhibitorSettingsPage');

// Attendee Pages
const AttendeeBadgesPage = lazyPage(() => import('../pages/attendee/BadgesPage'), 'BadgesPage');
const AttendeeDashboardPage = lazyPage(() => import('../pages/attendee/DashboardPage'), 'AttendeeDashboardPage');
const RecordPage = lazyPage(() => import('../pages/attendee/RecordPage'), 'RecordPage');
const MyEventsPage = lazyPage(() => import('../pages/attendee/MyEventsPage'), 'MyEventsPage');
const TicketPage = lazyPage(() => import('../pages/attendee/TicketPage'), 'TicketPage');
const ProfilePage = lazyPage(() => import('../pages/attendee/ProfilePage'), 'ProfilePage');
const AttendanceHistoryPage = lazyPage(() => import('../pages/attendee/AttendanceHistoryPage'), 'AttendanceHistoryPage');
const AccountSettingsPage = lazyPage(() => import('../pages/attendee/AccountSettingsPage'), 'AccountSettingsPage');
const AttendeeSettingsPage = lazyPage(() => import('../pages/attendee/AttendeeSettingsPage'), 'AttendeeSettingsPage');

// Organizer Pages
const OrganizerDashboardPage = lazyPage(
  () => import('../pages/organizer/OrganizerDashboardPage'),
  'OrganizerDashboardPage'
);
const CreateEventPage = lazyPage(() => import('../pages/organizer/CreateEventPage'), 'CreateEventPage');
const EventDetailPage = lazyPage(() => import('../pages/organizer/EventDetailPage'), 'EventDetailPage');
const CheckInPage = lazyPage(() => import('../pages/organizer/CheckInPage'), 'CheckInPage');
const OrganizerBadgesPage = lazyPage(() => import('../pages/organizer/BadgesPage'), 'BadgesPage');
const ReportPage = lazyPage(() => import('../pages/organizer/ReportPage'), 'ReportPage');
const EventListPage = lazyPage(() => import('../pages/organizer/EventListPage'), 'EventListPage');
const ApplyToSponsorsPage = lazyPage(() => import('../pages/organizer/ApplyToSponsorsPage'), 'ApplyToSponsorsPage');
const OrganizerExhibitorsPage = lazyPage(
  () => import('../pages/organizer/OrganizerExhibitorsPage'),
  'OrganizerExhibitorsPage'
);
const ScannerPage = lazyPage(() => import('../pages/organizer/ScannerPage'), 'ScannerPage');
const ScannerPortalPage = lazyPage(() => import('../pages/scanner/ScannerPortalPage'), 'ScannerPortalPage');

// Admin Pages
const AdminDashboardPage = lazyPage(() => import('../pages/admin/AdminDashboardPage'), 'AdminDashboardPage');
const AdminEventsPage = lazyPage(() => import('../pages/admin/AdminEventsPage'), 'AdminEventsPage');
const AdminUsersPage = lazyPage(() => import('../pages/admin/AdminUsersPage'), 'AdminUsersPage');
const AdminModerationPage = lazyPage(() => import('../pages/admin/AdminModerationPage'), 'AdminModerationPage');
const AdminSponsorshipApplicationsPage = lazyPage(
  () => import('../pages/admin/AdminSponsorshipApplicationsPage'),
  'AdminSponsorshipApplicationsPage'
);
const AdminAuditLogsPage = lazyPage(() => import('../pages/admin/AdminAuditLogsPage'), 'AdminAuditLogsPage');

// Recycle Bin Pages
const OrganizerRecycleBinPage = lazyPage(
  () => import('../pages/organizer/OrganizerRecycleBinPage'),
  'OrganizerRecycleBinPage'
);
const AttendeeRecycleBinPage = lazyPage(
  () => import('../pages/attendee/AttendeeRecycleBinPage'),
  'AttendeeRecycleBinPage'
);
const SponsorRecycleBinPage = lazyPage(() => import('../pages/sponsor/SponsorRecycleBinPage'), 'SponsorRecycleBinPage');
const ExhibitorRecycleBinPage = lazyPage(
  () => import('../pages/exhibitor/ExhibitorRecycleBinPage'),
  'ExhibitorRecycleBinPage'
);
const AdminRecycleBinPage = lazyPage(() => import('../pages/admin/AdminRecycleBinPage'), 'AdminRecycleBinPage');

export const router = createBrowserRouter([
  // Public Routes (SRS Section 18)
  {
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
  },
  // Protected Attendee Routes (/app)
  {
    path: '/app',
    element: <ProtectedRoute allowedRoles={['ATTENDEE']} />,
    children: [
      {
        element: <AttendeeLayout />,
        children: [
          { index: true, element: <AttendeeBadgesPage /> },
          { path: 'badges', element: <AttendeeBadgesPage /> },
          { path: 'events', element: <MyEventsPage /> },
          { path: 'registrations', element: <MyEventsPage /> },
          { path: 'ticket/:eventId', element: <TicketPage /> },
          { path: 'settings', element: <AttendeeSettingsPage /> },
          { path: 'change-password', element: <ChangePasswordPage /> },
          { path: 'profile', element: <ProfilePage /> },
          { path: 'profile/attendance', element: <AttendanceHistoryPage /> },
          { path: 'record', element: <RecordPage /> },
          { path: 'dashboard', element: <AttendeeDashboardPage /> },
          { path: 'recycle-bin', element: <AttendeeRecycleBinPage /> },
        ],
      },
    ],
  },
  // Protected Organizer Routes (/organizer - Section 1: 6 core tabs)
  {
    path: '/organizer',
    element: <ProtectedRoute allowedRoles={['ORGANIZER']} />,
    children: [
      {
        element: <OrganizerLayout />,
        children: [
          { index: true, element: <OrganizerDashboardPage /> },
          { path: 'events/create', element: <CreateEventPage /> },
          { path: 'events/:id', element: <EventDetailPage /> },
          { path: 'events', element: <EventListPage /> },
          { path: 'events/:id/scanner', element: <ScannerPage /> },
          { path: 'scanner/:id', element: <ScannerPage /> },
          { path: 'scanner', element: <ScannerPage /> },
          { path: 'events/:id/attendees', element: <OrganizerBadgesPage /> },
          { path: 'events/:id/report', element: <ReportPage /> },
          { path: 'check-in', element: <CheckInPage /> },
          { path: 'check-in/:id', element: <CheckInPage /> },
          { path: 'badges', element: <OrganizerBadgesPage /> },
          { path: 'badges/:id', element: <OrganizerBadgesPage /> },
          { path: 'reports', element: <ReportPage /> },
          { path: 'reports/:id', element: <ReportPage /> },
          { path: 'exhibitors', element: <OrganizerExhibitorsPage /> },
          { path: 'exhibitors/:id', element: <OrganizerExhibitorsPage /> },
          { path: 'sponsors', element: <ApplyToSponsorsPage /> },
          { path: 'apply-sponsors', element: <ApplyToSponsorsPage /> },
          { path: 'recycle-bin', element: <OrganizerRecycleBinPage /> },
          { path: 'settings', element: <AccountSettingsPage /> },
          { path: 'change-password', element: <ChangePasswordPage /> },
        ],
      },
    ],
  },
  // Protected Admin Routes (/admin)
  {
    path: '/admin',
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'events', element: <AdminEventsPage /> },
          { path: 'users', element: <AdminUsersPage /> },
          { path: 'organizers', element: <Navigate to="/admin?tab=organizers" replace /> },
          { path: 'allowances', element: <Navigate to="/admin?tab=access" replace /> },
          { path: 'attendees', element: <Navigate to="/admin?tab=attendees" replace /> },
          { path: 'plans', element: <Navigate to="/admin?tab=plans" replace /> },
          { path: 'reports', element: <AdminDashboardPage /> },
          { path: 'recycle-bin', element: <AdminRecycleBinPage /> },
          { path: 'audit-logs', element: <AdminAuditLogsPage /> },
          { path: 'moderation', element: <AdminModerationPage /> },
          { path: 'sponsorship-applications', element: <AdminSponsorshipApplicationsPage /> },
          { path: 'profile', element: <AccountSettingsPage /> },
          { path: 'settings', element: <AccountSettingsPage /> },
          { path: 'change-password', element: <ChangePasswordPage /> },
        ],
      },
    ],
  },
  // Protected Sponsor Routes (/sponsor - 4 dedicated tabs: Explore, Deals & Pledges, Brand Deliverables and Contact, Settings)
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
  // Exhibitor Routes (/exhibitor: public explore, protected exhibitor workspace routes)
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
  // Dedicated Gate Scanner Portal Routes (/scanner - Specification v2.1)
  {
    path: '/scanner',
    element: <ProtectedRoute requireScannerAccess={true} />,
    children: [
      {
        element: <ScannerLayout />,
        children: [
          { index: true, element: <ScannerPortalPage /> },
          { path: ':id', element: <ScannerPortalPage /> },
        ],
      },
    ],
  },
  // Fallback redirect
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
