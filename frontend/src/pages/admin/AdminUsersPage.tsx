import React from 'react';
import { AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Pagination } from '../../components/ui/Pagination';
import { useAdminUsers } from '../../components/admin/users/useAdminUsers';
import { useAdminUserActions } from '../../components/admin/users/useAdminUserActions';
import { AdminUsersTabs } from '../../components/admin/users/AdminUsersTabs';
import { AdminSponsorsTable } from '../../components/admin/users/AdminSponsorsTable';
import { AdminOrganizersTable } from '../../components/admin/users/AdminOrganizersTable';
import { AdminAttendeesTable } from '../../components/admin/users/AdminAttendeesTable';
import { OrganizerReviewModal } from '../../components/admin/users/OrganizerReviewModal';
import { SponsorReviewModal } from '../../components/admin/users/SponsorReviewModal';
import { UserStatusAndDeleteModals } from '../../components/admin/users/UserStatusAndDeleteModals';

export type {
  AttendeeRecord,
  OrganizerRecord,
  SponsorRecord,
} from '../../components/admin/users/adminUserTypes';

export const AdminUsersPage: React.FC = () => {
  const users = useAdminUsers();
  const actions = useAdminUserActions(users.fetchUsers);

  return (
    <div className="space-y-6 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">
            Platform Users & Partners
          </h1>
          <p className="text-xs text-[#756366]">
            Review organizer and sponsor verification requests, and manage attendee accounts.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={users.fetchUsers}
          isLoading={users.isLoading}
          className="flex items-center gap-1.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${users.isLoading ? 'animate-spin' : ''}`} />
          Refresh List
        </Button>
      </div>

      {actions.actionSuccessMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actions.actionSuccessMsg}</span>
          </div>
          <button onClick={() => actions.setActionSuccessMsg(null)} className="text-emerald-700 font-bold text-xs">✕</button>
        </div>
      )}

      {actions.actionErrorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{actions.actionErrorMsg}</span>
          </div>
          <button onClick={() => actions.setActionErrorMsg(null)} className="text-red-700 font-bold text-xs">✕</button>
        </div>
      )}

      <AdminUsersTabs
        activeTab={users.activeTab}
        organizerSubTab={users.organizerSubTab}
        sponsorSubTab={users.sponsorSubTab}
        searchQuery={users.searchQuery}
        summaryStats={users.summaryStats}
        onSelectMainTab={(tab) => {
          users.setActiveTab(tab);
          const key = tab === 'ORGANIZERS' ? `organizer_${users.organizerSubTab}` : tab === 'SPONSORS' ? `sponsor_${users.sponsorSubTab}` : 'attendee_all';
          users.setPages((prev) => ({ ...prev, [key]: 1 }));
        }}
        onSelectOrgSubTab={(sub) => {
          users.setOrganizerSubTab(sub);
          users.setPages((prev) => ({ ...prev, [`organizer_${sub}`]: 1 }));
        }}
        onSelectSponsorSubTab={(sub) => {
          users.setSponsorSubTab(sub);
          users.setPages((prev) => ({ ...prev, [`sponsor_${sub}`]: 1 }));
        }}
        onSearchChange={users.setSearchQuery}
      />

      <div className="bg-white border border-[#E8DDD7] rounded-3xl shadow-sm overflow-hidden">
        {users.activeTab === 'SPONSORS' ? (
          <AdminSponsorsTable
            sponsors={users.sponsors}
            isLoading={users.isLoading}
            sponsorSubTab={users.sponsorSubTab}
            actionLoadingId={actions.actionLoadingId}
            onOpenReview={actions.handleOpenSponsorReview}
            onApprove={actions.handleApproveSponsor}
            onReject={actions.handleRejectSponsor}
            onDelete={(s) => actions.openDeleteModal(s, 'Sponsor')}
          />
        ) : users.activeTab === 'ORGANIZERS' ? (
          <AdminOrganizersTable
            organizers={users.organizers}
            isLoading={users.isLoading}
            organizerSubTab={users.organizerSubTab}
            actionLoadingId={actions.actionLoadingId}
            onOpenReview={actions.handleOpenOrganizerReview}
            onApprove={actions.handleApproveOrganizer}
            onOpenStatusModal={actions.setStatusModalUser}
            onDelete={(o) => actions.openDeleteModal(o, 'Organizer')}
          />
        ) : (
          <AdminAttendeesTable
            attendees={users.attendees}
            isLoading={users.isLoading}
            onOpenStatusModal={actions.setStatusModalUser}
            onDelete={(u) => actions.openDeleteModal(u, 'Attendee')}
          />
        )}

        <Pagination
          currentPage={users.currentPage}
          totalPages={users.totalPages}
          totalItems={users.totalRecords}
          itemsPerPage={15}
          onPageChange={users.handlePageChange}
          isLoading={users.isLoading}
        />
      </div>

      <OrganizerReviewModal
        organizer={actions.reviewOrganizer}
        loading={actions.reviewOrganizerLoading}
        orgLogoError={actions.orgLogoError}
        reviewActionTab={actions.reviewActionTab}
        rejectionReasonInput={actions.rejectionReasonInput}
        requestInfoNotesInput={actions.requestInfoNotesInput}
        actionLoadingId={actions.actionLoadingId}
        onClose={() => {
          actions.setReviewOrganizer(null);
          actions.setReviewActionTab('idle');
        }}
        onOrgLogoError={() => actions.setOrgLogoError(true)}
        onSetActionTab={actions.setReviewActionTab}
        onRejectionReasonChange={actions.setRejectionReasonInput}
        onRequestInfoNotesChange={actions.setRequestInfoNotesInput}
        onApprove={actions.handleApproveOrganizer}
        onReject={actions.handleRejectOrganizer}
        onRequestInfo={actions.handleRequestOrganizerInfo}
        onOpenStatusModal={actions.setStatusModalUser}
      />

      <SponsorReviewModal
        sponsor={actions.reviewSponsor}
        loading={actions.reviewSponsorLoading}
        sponsorLogoError={actions.sponsorLogoError}
        actionTab={actions.reviewSponsorActionTab}
        actionLoadingId={actions.actionLoadingId}
        onClose={() => {
          actions.setReviewSponsor(null);
          actions.setReviewSponsorActionTab('idle');
        }}
        onLogoError={() => actions.setSponsorLogoError(true)}
        onSetActionTab={actions.setReviewSponsorActionTab}
        onApprove={actions.handleApproveSponsor}
        onReject={actions.handleRejectSponsor}
        onOpenStatusModal={actions.setStatusModalUser}
      />

      <UserStatusAndDeleteModals
        statusModalUser={actions.statusModalUser}
        deleteModalUser={actions.deleteModalUser}
        deleteReason={actions.deleteReason}
        deletePermanent={actions.deletePermanent}
        deleteError={actions.deleteError}
        actionLoadingId={actions.actionLoadingId}
        onCloseStatus={() => actions.setStatusModalUser(null)}
        onConfirmStatus={actions.handleToggleStatus}
        onCloseDelete={() => {
          actions.setDeleteModalUser(null);
          actions.setDeleteError(null);
        }}
        onDeleteReasonChange={actions.setDeleteReason}
        onDeletePermanentChange={actions.setDeletePermanent}
        onConfirmDelete={actions.handleDeleteUser}
      />
    </div>
  );
};
