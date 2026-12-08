import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { AttendeeRosterItem } from '../../types/attendance';
import { Button } from '../../components/ui/Button';
import { EditEventQuestionsModal } from '../../components/organizer/EditEventQuestionsModal';
import { EditEventModal } from '../../components/organizer/EditEventModal';
import { ManualAddAttendeeModal } from '../../components/organizer/ManualAddAttendeeModal';
import { ReviewsSection } from '../../components/reviews/ReviewsSection';
import { EventExhibitorsTab } from '../../components/organizer/EventExhibitorsTab';
import { EventScannersTab } from '../../components/organizer/EventScannersTab';
import { useEventDetail } from '../../components/organizer/event-detail/useEventDetail';
import { useEventDetailActions } from '../../components/organizer/event-detail/useEventDetailActions';
import { useEventDetailBulk } from '../../components/organizer/event-detail/useEventDetailBulk';
import { EventDetailHero } from '../../components/organizer/event-detail/EventDetailHero';
import { EventDetailSettingsBar } from '../../components/organizer/event-detail/EventDetailSettingsBar';
import { EventAttendedSection } from '../../components/organizer/event-detail/EventAttendedSection';
import { EventRegisteredSection } from '../../components/organizer/event-detail/EventRegisteredSection';
import { EventActionModals } from '../../components/organizer/event-detail/EventActionModals';
import { RegistrationReviewModals } from '../../components/organizer/event-detail/RegistrationReviewModals';

export const EventDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const d = useEventDetail(id);
  const actions = useEventDetailActions({ event: d.event, setRoster: d.setRoster, fetchEventData: d.fetchEventData });
  const bulk = useEventDetailBulk({
    event: d.event, roster: d.roster, displayedRegisteredList: d.displayedRegisteredList,
    attendedList: d.attendedList, fetchEventData: d.fetchEventData,
    flashAward: actions.flashAward, flashApproval: actions.flashApproval, setIsDeletingAttendee: actions.setIsDeletingAttendee,
  });

  const [isEditQuestionsOpen, setIsEditQuestionsOpen] = useState(false);
  const [isEditEventOpen, setIsEditEventOpen] = useState(false);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [selectedAnswersAttendee, setSelectedAnswersAttendee] = useState<AttendeeRosterItem | null>(null);

  if (d.loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 animate-pulse py-8">
        <div className="h-8 bg-gray-200 rounded-xl w-48" /><div className="h-64 bg-gray-100 rounded-3xl" /><div className="h-96 bg-gray-100 rounded-3xl" />
      </div>
    );
  }

  if (!d.event) {
    return (
      <div className="max-w-md mx-auto py-16 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#2D1F23]">Event Not Found</h2>
        <p className="text-xs text-gray-500">The requested event could not be located.</p>
        <Link to="/organizer"><Button variant="primary">Return to Dashboard</Button></Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 pb-24">
      <EventDetailHero
        event={d.event} rosterCount={d.roster.length} totalAttendedCount={d.totalAttendedCount}
        pendingCount={d.pendingCount} awardSuccessMsg={actions.awardSuccessMsg} isBulkApproving={bulk.isBulkApproving}
        onOpenEditEvent={() => setIsEditEventOpen(true)} onOpenDeleteEvent={() => actions.setIsDeleteEventModalOpen(true)}
        onReviewPending={() => { d.setApprovalTab('pending'); document.getElementById('registered-list-section')?.scrollIntoView({ behavior: 'smooth' }); }}
        onApproveAllPending={bulk.handleApproveAllPending}
      />

      <EventDetailSettingsBar
        event={d.event} rosterCount={d.roster.length} copiedLink={d.copiedLink} togglingPublicize={d.togglingPublicize}
        activeMainTab={d.activeMainTab} setActiveMainTab={d.setActiveMainTab} onCopyLink={d.handleCopyLink}
        onTogglePublicize={d.handleTogglePublicize} onOpenEditQuestions={() => setIsEditQuestionsOpen(true)}
      />

      {d.activeMainTab === 'attendees' && (
        <div className="space-y-8 animate-fade-in">
          <EventAttendedSection
            eventId={d.event.id} attendedList={d.attendedList}
            totalCheckedInCount={d.roster.filter((r) => r.status === 'Checked in').length}
            attendedSearch={d.attendedSearch} setAttendedSearch={d.setAttendedSearch}
            selectedAttendedIds={bulk.selectedAttendedIds} setSelectedAttendedIds={bulk.setSelectedAttendedIds}
            bulkBadgeCode={bulk.bulkBadgeCode} setBulkBadgeCode={bulk.setBulkBadgeCode} isBulkAwarding={bulk.isBulkAwarding}
            onSelectAll={bulk.handleSelectAllAttended} onToggleAttended={bulk.handleToggleAttended}
            onBulkAward={bulk.handleBulkAwardBadges} onOpenAwardModal={actions.setAwardingAttendee}
            onRequestRemove={actions.setDeleteConfirmToast}
          />
          <div className="px-6 sm:px-12 my-10"><div className="h-1 bg-gray-300/90 rounded-full w-full" /></div>
          <EventRegisteredSection
            event={d.event} rosterLength={d.roster.length} registeredList={d.registeredList}
            displayedRegisteredList={d.displayedRegisteredList} registeredSearch={d.registeredSearch}
            setRegisteredSearch={d.setRegisteredSearch} approvalTab={d.approvalTab} setApprovalTab={d.setApprovalTab}
            pendingCount={d.pendingCount} approvedCount={d.approvedCount} rejectedCount={d.rejectedCount}
            selectedRegistrationIds={bulk.selectedRegistrationIds} setSelectedRegistrationIds={bulk.setSelectedRegistrationIds}
            isBulkApproving={bulk.isBulkApproving} isDeletingAttendee={actions.isDeletingAttendee}
            approvingId={actions.approvingId} admittingAttendeeId={actions.admittingAttendeeId}
            resendingEmailId={actions.resendingEmailId} onOpenAddModal={() => setIsAddUserModalOpen(true)}
            onSelectAllRegistrations={bulk.handleSelectAllRegistrations} onToggleRegistration={bulk.handleToggleRegistration}
            onBulkApprove={bulk.handleBulkApprove} onBulkDelete={bulk.handleBulkDeleteRegistrations}
            onViewAnswers={setSelectedAnswersAttendee} onApprove={actions.handleApproveAttendee}
            onRequestReject={(att) => { actions.setRejectingAttendee(att); actions.setRejectionReason(''); }}
            onAdmit={actions.handleAdmitAttendee} onResendEmail={actions.handleResendEmail}
            onRequestDelete={actions.setDeleteConfirmToast}
          />
          <div className="pt-8 border-t border-gray-100">
            <ReviewsSection eventId={d.event.id} eventTitle={d.event.title} isOrganizerView={true} />
          </div>
        </div>
      )}

      {d.activeMainTab === 'exhibitors' && <EventExhibitorsTab eventId={d.event.id} eventTitle={d.event.title} />}
      {d.activeMainTab === 'scanners' && (
        <EventScannersTab
          eventId={d.event.id} eventTitle={d.event.title} initialRequiresScanners={d.event.requiresScanners}
          onScannersToggled={(enabled) => d.setEvent((prev) => (prev ? { ...prev, requiresScanners: enabled } : null))}
        />
      )}

      <EventActionModals
        event={d.event} approvalActionMsg={actions.approvalActionMsg} onCloseApprovalMsg={() => actions.setApprovalActionMsg(null)}
        deleteConfirmToast={actions.deleteConfirmToast} onCancelDeleteAttendee={() => actions.setDeleteConfirmToast(null)}
        onConfirmDeleteAttendee={actions.handleConfirmDeleteAttendee} isDeletingAttendee={actions.isDeletingAttendee}
        isDeleteEventModalOpen={actions.isDeleteEventModalOpen} onCancelDeleteEvent={() => actions.setIsDeleteEventModalOpen(false)}
        onConfirmDeleteEvent={actions.handleConfirmDeleteEvent} isDeletingEvent={actions.isDeletingEvent}
        awardingAttendee={actions.awardingAttendee} onCancelAward={() => actions.setAwardingAttendee(null)}
        selectedBadgeCode={actions.selectedBadgeCode} setSelectedBadgeCode={actions.setSelectedBadgeCode}
        isSubmittingAward={actions.isSubmittingAward} onConfirmAward={actions.handleAwardBadge}
      />

      <RegistrationReviewModals
        event={d.event} selectedAnswersAttendee={selectedAnswersAttendee} onCloseAnswers={() => setSelectedAnswersAttendee(null)}
        onApproveFromAnswers={(att) => { setSelectedAnswersAttendee(null); actions.handleApproveAttendee(att); }}
        onRejectFromAnswers={(att) => { setSelectedAnswersAttendee(null); actions.setRejectingAttendee(att); actions.setRejectionReason(''); }}
        rejectingAttendee={actions.rejectingAttendee} onCloseReject={() => actions.setRejectingAttendee(null)}
        rejectionReason={actions.rejectionReason} setRejectionReason={actions.setRejectionReason}
        isSubmittingReject={actions.isSubmittingReject} onConfirmReject={actions.handleConfirmRejectAttendee}
      />

      {isAddUserModalOpen && (
        <ManualAddAttendeeModal
          isOpen={isAddUserModalOpen} onClose={() => setIsAddUserModalOpen(false)} event={d.event}
          onSuccess={(msg) => { actions.flashAward(msg, 5000); d.fetchEventData(); }}
        />
      )}
      <EditEventQuestionsModal event={d.event} isOpen={isEditQuestionsOpen} onClose={() => setIsEditQuestionsOpen(false)} onQuestionsUpdated={(q) => d.setEvent((prev) => (prev ? { ...prev, customQuestions: q } : null))} />
      <EditEventModal event={d.event} isOpen={isEditEventOpen} onClose={() => setIsEditEventOpen(false)} onEventUpdated={(updated) => d.setEvent(updated)} />
    </div>
  );
};
