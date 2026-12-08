import React from 'react';
import { CalendarCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import { SponsorCheckedInAttendeesModal } from '../../components/sponsor/SponsorCheckedInAttendeesModal';
import { SponsorQuestionnaireBuilderModal } from '../../components/sponsor/SponsorQuestionnaireBuilderModal';
import { useSponsorEvents } from '../../components/sponsor/events/useSponsorEvents';
import { SponsorEventsMetrics } from '../../components/sponsor/events/SponsorEventsMetrics';
import { SponsorEventsTable } from '../../components/sponsor/events/SponsorEventsTable';
import { WithdrawInterestModal } from '../../components/sponsor/events/WithdrawInterestModal';

export const SponsorEventsPage: React.FC = () => {
  const {
    events,
    filteredEvents,
    loading,
    refreshing,
    statusFilter,
    setStatusFilter,
    search,
    setSearch,
    selectedEventForAttendees,
    isAttendeesModalOpen,
    setIsAttendeesModalOpen,
    selectedEventForQuestionnaire,
    setSelectedEventForQuestionnaire,
    isQuestionnaireOpen,
    setIsQuestionnaireOpen,
    actionLoadingDealId,
    feedbackMessage,
    setFeedbackMessage,
    eventToWithdraw,
    setEventToWithdraw,
    isWithdrawing,
    activeDealsCount,
    sharingGrantedCount,
    pendingCount,
    declinedCount,
    totalCheckedIn,
    loadEvents,
    confirmWithdraw,
    handleReExpressInterest,
    handleOpenAttendees,
  } = useSponsorEvents();

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      <div className="bg-gradient-to-r from-[#2D1F23] via-[#402A30] to-[#24171A] text-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-xl relative overflow-hidden">
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#FFA686] text-xs font-bold uppercase tracking-wider backdrop-blur-xs">
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Sponsor Workspace • Granted Activations</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">
            My Events
          </h1>
          <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
            Manage your event partnerships, track agreed activation packages, and access verified checked-in attendee lists once authorized by event organizers.
          </p>
        </div>

        <div className="absolute top-6 right-6 z-10">
          <button
            type="button"
            disabled={refreshing || loading}
            onClick={() => loadEvents(true)}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-xs transition-colors flex items-center gap-2 cursor-pointer shadow-xs"
            title="Refresh events pipeline"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {feedbackMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold animate-fade-in flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{feedbackMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedbackMessage(null)}
            className="text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      <SponsorEventsMetrics
        sharingGrantedCount={sharingGrantedCount}
        activeDealsCount={activeDealsCount}
        pendingCount={pendingCount}
        totalCheckedIn={totalCheckedIn}
      />

      <SponsorEventsTable
        loading={loading}
        eventsCount={events.length}
        filteredEvents={filteredEvents}
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        pendingCount={pendingCount}
        activeDealsCount={activeDealsCount}
        declinedCount={declinedCount}
        actionLoadingDealId={actionLoadingDealId}
        onOpenAttendees={handleOpenAttendees}
        onOpenQuestionnaire={(item) => {
          setSelectedEventForQuestionnaire(item);
          setIsQuestionnaireOpen(true);
        }}
        onWithdraw={setEventToWithdraw}
        onReExpressInterest={handleReExpressInterest}
      />

      <WithdrawInterestModal
        eventToWithdraw={eventToWithdraw}
        isWithdrawing={isWithdrawing}
        onClose={() => setEventToWithdraw(null)}
        onConfirm={confirmWithdraw}
      />

      <SponsorCheckedInAttendeesModal
        isOpen={isAttendeesModalOpen}
        onClose={() => setIsAttendeesModalOpen(false)}
        eventItem={selectedEventForAttendees}
      />

      {selectedEventForQuestionnaire && (
        <SponsorQuestionnaireBuilderModal
          isOpen={isQuestionnaireOpen}
          onClose={() => {
            setIsQuestionnaireOpen(false);
            setSelectedEventForQuestionnaire(null);
          }}
          dealId={selectedEventForQuestionnaire.deal_id}
          eventTitle={selectedEventForQuestionnaire.event_title}
          onSaved={() => {
            loadEvents(true);
          }}
        />
      )}
    </div>
  );
};
