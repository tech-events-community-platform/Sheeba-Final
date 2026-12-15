import { Navigate, type RouteObject } from 'react-router-dom';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AttendeeLayout } from '../layouts/AttendeeLayout';
import { OrganizerLayout } from '../layouts/OrganizerLayout';
import { AdminLayout } from '../layouts/AdminLayout';
import { ScannerLayout } from '../layouts/ScannerLayout';
import { lazyPage } from './lazyPage';

const ChangePasswordPage = lazyPage(() => import('../pages/shared/ChangePasswordPage'), 'ChangePasswordPage');
const AccountSettingsPage = lazyPage(() => import('../pages/attendee/AccountSettingsPage'), 'AccountSettingsPage');

const AttendeeBadgesPage = lazyPage(() => import('../pages/attendee/BadgesPage'), 'BadgesPage');
const AttendeeDashboardPage = lazyPage(() => import('../pages/attendee/DashboardPage'), 'AttendeeDashboardPage');
const RecordPage = lazyPage(() => import('../pages/attendee/RecordPage'), 'RecordPage');
const MyEventsPage = lazyPage(() => import('../pages/attendee/MyEventsPage'), 'MyEventsPage');
const TicketPage = lazyPage(() => import('../pages/attendee/TicketPage'), 'TicketPage');
const ProfilePage = lazyPage(() => import('../pages/attendee/ProfilePage'), 'ProfilePage');
const AttendanceHistoryPage = lazyPage(() => import('../pages/attendee/AttendanceHistoryPage'), 'AttendanceHistoryPage');
const AttendeeSettingsPage = lazyPage(() => import('../pages/attendee/AttendeeSettingsPage'), 'AttendeeSettingsPage');
const AttendeeRecycleBinPage = lazyPage(() => import('../pages/attendee/AttendeeRecycleBinPage'), 'AttendeeRecycleBinPage');

const OrganizerDashboardPage = lazyPage(() => import('../pages/organizer/OrganizerDashboardPage'), 'OrganizerDashboardPage');
const CreateEventPage = lazyPage(() => import('../pages/organizer/CreateEventPage'), 'CreateEventPage');
const EventDetailPage = lazyPage(() => import('../pages/organizer/EventDetailPage'), 'EventDetailPage');
const CheckInPage = lazyPage(() => import('../pages/organizer/CheckInPage'), 'CheckInPage');
const OrganizerBadgesPage = lazyPage(() => import('../pages/organizer/BadgesPage'), 'BadgesPage');
const ReportPage = lazyPage(() => import('../pages/organizer/ReportPage'), 'ReportPage');
const EventListPage = lazyPage(() => import('../pages/organizer/EventListPage'), 'EventListPage');
const ApplyToSponsorsPage = lazyPage(() => import('../pages/organizer/ApplyToSponsorsPage'), 'ApplyToSponsorsPage');
const OrganizerExhibitorsPage = lazyPage(() => import('../pages/organizer/OrganizerExhibitorsPage'), 'OrganizerExhibitorsPage');
const ScannerPage = lazyPage(() => import('../pages/organizer/ScannerPage'), 'ScannerPage');
const OrganizerRecycleBinPage = lazyPage(() => import('../pages/organizer/OrganizerRecycleBinPage'), 'OrganizerRecycleBinPage');

const AdminDashboardPage = lazyPage(() => import('../pages/admin/AdminDashboardPage'), 'AdminDashboardPage');
const AdminEventsPage = lazyPage(() => import('../pages/admin/AdminEventsPage'), 'AdminEventsPage');
const AdminUsersPage = lazyPage(() => import('../pages/admin/AdminUsersPage'), 'AdminUsersPage');
const AdminModerationPage = lazyPage(() => import('../pages/admin/AdminModerationPage'), 'AdminModerationPage');
const AdminSponsorshipApplicationsPage = lazyPage(() => import('../pages/admin/AdminSponsorshipApplicationsPage'), 'AdminSponsorshipApplicationsPage');
const AdminAuditLogsPage = lazyPage(() => import('../pages/admin/AdminAuditLogsPage'), 'AdminAuditLogsPage');
const AdminLandingPage = lazyPage(() => import('../pages/admin/AdminLandingPage'), 'AdminLandingPage');
const AdminRecycleBinPage = lazyPage(() => import('../pages/admin/AdminRecycleBinPage'), 'AdminRecycleBinPage');
const ScannerPortalPage = lazyPage(() => import('../pages/scanner/ScannerPortalPage'), 'ScannerPortalPage');

export const portalRoutes: RouteObject[] = [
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
          { path: 'landing', element: <AdminLandingPage /> },
          { path: 'sponsorship-applications', element: <AdminSponsorshipApplicationsPage /> },
          { path: 'profile', element: <AccountSettingsPage /> },
          { path: 'settings', element: <AccountSettingsPage /> },
          { path: 'change-password', element: <ChangePasswordPage /> },
        ],
      },
    ],
  },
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
];
