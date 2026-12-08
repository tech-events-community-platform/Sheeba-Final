import React from 'react';
import { useSearchParams } from 'react-router-dom';
import type { AdminTab } from '../../components/admin/dashboard/adminDashboardTypes';
import { useAdminDashboard } from '../../components/admin/dashboard/useAdminDashboard';
import { useAdminDashboardActions } from '../../components/admin/dashboard/useAdminDashboardActions';
import { AdminDashboardHeader } from '../../components/admin/dashboard/AdminDashboardHeader';
import { AdminOverviewTab } from '../../components/admin/dashboard/AdminOverviewTab';
import { AdminOrganizersSubTab } from '../../components/admin/dashboard/AdminOrganizersSubTab';
import { AdminEventsTab } from '../../components/admin/dashboard/AdminEventsTab';
import { AdminAttendeesTab } from '../../components/admin/dashboard/AdminAttendeesTab';
import { AdminPlansTab } from '../../components/admin/dashboard/AdminPlansTab';
import { AdminAccessTab } from '../../components/admin/dashboard/AdminAccessTab';
import { AdminActivityTab } from '../../components/admin/dashboard/AdminActivityTab';
import { AdminAllowanceModals } from '../../components/admin/dashboard/AdminAllowanceModals';
import { AdminRosterAndAttendeeModals } from '../../components/admin/dashboard/AdminRosterAndAttendeeModals';
import { AdminDeleteUserModal } from '../../components/admin/dashboard/AdminDeleteUserModal';

export const AdminDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab = (searchParams.get('tab') as AdminTab) || 'overview';
  const setTab = (tab: AdminTab) => setSearchParams({ tab });

  const dash = useAdminDashboard(currentTab);
  const actions = useAdminDashboardActions({
    fetchDashboardMetrics: dash.fetchDashboardMetrics,
    fetchSubscriptions: dash.fetchSubscriptions,
    fetchPlatformAttendees: dash.fetchPlatformAttendees,
  });

  const handleRefresh = () => {
    dash.fetchDashboardMetrics();
    if (currentTab === 'organizers' || currentTab === 'plans' || currentTab === 'access') dash.fetchSubscriptions();
    else if (currentTab === 'attendees') dash.fetchPlatformAttendees();
    else if (currentTab === 'activity') dash.fetchAuditLogs();
  };

  return (
    <div className="space-y-8 pb-16">
      <AdminDashboardHeader
        currentTab={currentTab}
        pendingOrganizersCount={dash.pendingOrganizersCount}
        onSetTab={setTab}
        onRefresh={handleRefresh}
      />

      {currentTab === 'overview' && (
        <AdminOverviewTab
          dashboardMetrics={dash.dashboardMetrics} events={dash.events}
          totalRegistrations={dash.totalRegistrations} totalCheckIns={dash.totalCheckIns}
          turnoutRate={dash.turnoutRate} pendingOrganizersCount={dash.pendingOrganizersCount}
          onSetTab={setTab} onOpenRoster={actions.openEventRoster}
        />
      )}

      {currentTab === 'organizers' && (
        <AdminOrganizersSubTab
          subscriptions={dash.subscriptions} subsLoading={dash.subsLoading} subsSearch={dash.subsSearch}
          subsStatusFilter={dash.subsStatusFilter} subsPaymentFilter={dash.subsPaymentFilter}
          subsPage={dash.subsPage} subsTotalPages={dash.subsTotalPages} subsTotal={dash.subsTotal}
          onSearchChange={dash.setSubsSearch} onStatusFilterChange={dash.setSubsStatusFilter}
          onPaymentFilterChange={dash.setSubsPaymentFilter} onPageChange={dash.setSubsPage}
          onApprove={actions.handleApproveOrganizer} onEditAllowance={actions.openEditAllowance}
          onViewHistory={actions.openAllowanceHistory} onToggleAccount={actions.handleToggleOrganizerAccount}
          onDelete={actions.openDeleteUserModal}
        />
      )}

      {currentTab === 'events' && (
        <AdminEventsTab
          events={dash.filteredEvents} organizerNames={dash.organizerNames} eventsSearch={dash.eventsSearch}
          eventStatusFilter={dash.eventStatusFilter} eventOrganizerFilter={dash.eventOrganizerFilter}
          onSearchChange={dash.setEventsSearch} onStatusFilterChange={dash.setEventStatusFilter}
          onOrganizerFilterChange={dash.setEventOrganizerFilter} onOpenRoster={actions.openEventRoster}
        />
      )}

      {currentTab === 'attendees' && (
        <AdminAttendeesTab
          attendees={dash.attendees} attendeesLoading={dash.attendeesLoading} attendeesSearch={dash.attendeesSearch}
          attendeesPage={dash.attendeesPage} attendeesTotalPages={dash.attendeesTotalPages} attendeesTotal={dash.attendeesTotal}
          onSearchChange={dash.setAttendeesSearch} onPageChange={dash.setAttendeesPage}
          onOpenHistory={actions.openAttendeeHistory} onDelete={actions.openDeleteUserModal}
        />
      )}

      {currentTab === 'plans' && (
        <AdminPlansTab subscriptions={dash.subscriptions} activeSubscriptionsCount={dash.activeSubscriptionsCount} onEditAllowance={actions.openEditAllowance} />
      )}

      {currentTab === 'access' && (
        <AdminAccessTab
          subscriptions={dash.subscriptions} onQuickGrantCredit={actions.handleQuickGrantCredit}
          onEditAllowance={actions.openEditAllowance} onViewHistory={actions.openAllowanceHistory}
        />
      )}

      {currentTab === 'activity' && (
        <AdminActivityTab
          auditLogs={dash.auditLogs} logsLoading={dash.logsLoading} logsSearch={dash.logsSearch}
          logsCategory={dash.logsCategory} logsPage={dash.logsPage} logsTotalPages={dash.logsTotalPages}
          logsTotal={dash.logsTotal} onSearchChange={dash.setLogsSearch} onCategoryChange={dash.setLogsCategory}
          onPageChange={dash.setLogsPage}
        />
      )}

      <AdminAllowanceModals
        selectedSubForEdit={actions.selectedSubForEdit} editPlanName={actions.editPlanName}
        editMaxEvents={actions.editMaxEvents} editPaymentStatus={actions.editPaymentStatus}
        editSubStatus={actions.editSubStatus} editAgreementRef={actions.editAgreementRef}
        editReason={actions.editReason} savingAllowance={actions.savingAllowance}
        allowanceFeedback={actions.allowanceFeedback} selectedSubForHistory={actions.selectedSubForHistory}
        allowanceHistory={actions.allowanceHistory} loadingHistory={actions.loadingHistory}
        onCloseEdit={() => actions.setSelectedSubForEdit(null)} onPlanNameChange={actions.setEditPlanName}
        onMaxEventsChange={actions.setEditMaxEvents} onPaymentStatusChange={actions.setEditPaymentStatus}
        onSubStatusChange={actions.setEditSubStatus} onAgreementRefChange={actions.setEditAgreementRef}
        onReasonChange={actions.setEditReason} onSaveAllowance={actions.handleSaveAllowance}
        onCloseHistory={() => actions.setSelectedSubForHistory(null)}
      />

      <AdminRosterAndAttendeeModals
        selectedAttendeeForHistory={actions.selectedAttendeeForHistory} attendeeEvents={actions.attendeeEvents}
        loadingAttendeeEvents={actions.loadingAttendeeEvents} selectedEventRoster={actions.selectedEventRoster}
        rosterLoading={actions.rosterLoading} onCloseAttendeeHistory={() => actions.setSelectedAttendeeForHistory(null)}
        onCloseEventRoster={() => actions.setSelectedEventRoster(null)}
      />

      <AdminDeleteUserModal
        target={actions.deleteUserTarget} reason={actions.deleteUserReason} permanent={actions.deleteUserPermanent}
        deleting={actions.deletingUser} error={actions.deleteUserError}
        onClose={() => { actions.setDeleteUserTarget(null); actions.setDeleteUserError(null); }}
        onReasonChange={actions.setDeleteUserReason} onPermanentChange={actions.setDeleteUserPermanent}
        onConfirm={actions.handleConfirmDeleteUser}
      />
    </div>
  );
};
