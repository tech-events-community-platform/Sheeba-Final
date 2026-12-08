import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, BarChart3 } from 'lucide-react';
import { SponsorRecordAttendeeModal } from '../../components/sponsor/SponsorRecordAttendeeModal';
import { SponsorQuestionnaireBuilderModal } from '../../components/sponsor/SponsorQuestionnaireBuilderModal';
import { useSponsorReports } from '../../components/sponsor/reports/useSponsorReports';
import { SponsorReportsHeaderToolbar } from '../../components/sponsor/reports/SponsorReportsHeaderToolbar';
import { SponsorReportCover } from '../../components/sponsor/reports/SponsorReportCover';
import { SponsorReportRosterSection } from '../../components/sponsor/reports/SponsorReportRosterSection';
import { SponsorReportQuestionnaireSection } from '../../components/sponsor/reports/SponsorReportQuestionnaireSection';

export const SponsorReportsPage: React.FC = () => {
  const {
    events,
    selectedDealId,
    setSelectedDealId,
    loading,
    reportLoading,
    attendees,
    questionnaire,
    attendeeSearch,
    setAttendeeSearch,
    selectedAttendeeForRecording,
    setSelectedAttendeeForRecording,
    isRecordModalOpen,
    setIsRecordModalOpen,
    isQuestionnaireBuilderOpen,
    setIsQuestionnaireBuilderOpen,
    reportContainerRef,
    selectedEvent,
    recordedCount,
    filteredAttendees,
    loadEventReport,
    handlePrintPDF,
    handleExportCSV,
    markAttendeeRecorded,
  } = useSponsorReports();

  return (
    <div className="sheeba-report-page w-full max-w-5xl mx-auto space-y-6 pb-32 font-sans text-[#2D1F23] print:max-w-none print:w-full print:m-0 print:p-0 print:pb-0 print:space-y-4">
      <SponsorReportsHeaderToolbar
        loading={loading}
        events={events}
        selectedDealId={selectedDealId}
        setSelectedDealId={setSelectedDealId}
        selectedEvent={selectedEvent}
        attendeesCount={attendees.length}
        onOpenQuestionnaire={() => setIsQuestionnaireBuilderOpen(true)}
        onExportCSV={handleExportCSV}
        onPrintPDF={handlePrintPDF}
      />

      {loading ? (
        <div className="space-y-6 pt-4">
          <div className="h-1 w-full bg-[#63474D]/20 overflow-hidden rounded-full print:hidden">
            <div className="h-full bg-[#63474D] animate-pulse w-1/2 rounded-full" />
          </div>
          <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] shadow-xs space-y-4 animate-pulse">
            <div className="h-6 w-48 bg-gray-200 rounded-lg" />
            <div className="h-4 w-96 bg-gray-100 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-6">
              <div className="h-24 bg-gray-100 rounded-2xl" />
              <div className="h-24 bg-gray-100 rounded-2xl" />
              <div className="h-24 bg-gray-100 rounded-2xl" />
              <div className="h-24 bg-gray-100 rounded-2xl" />
            </div>
          </div>
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 border border-[#E8DDD7] text-center space-y-5 shadow-xs max-w-xl mx-auto my-12">
          <div className="w-16 h-16 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto">
            <BarChart3 className="w-8 h-8 text-[#63474D]" />
          </div>
          <div className="space-y-2">
            <h2 className="font-serif font-bold text-xl text-[#2D1F23]">
              No Sponsored Event Reports Yet
            </h2>
            <p className="text-sm text-[#756366] max-w-md mx-auto leading-relaxed">
              Reports and verified attendee intelligence appear here for events you sponsor once a partnership deal is accepted. Explore open opportunities on the marketplace to get started.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/sponsor"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#63474D] hover:bg-[#4E373C] text-white text-xs font-bold shadow-md transition-all"
            >
              <span>Explore Sponsorship Opportunities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : reportLoading ? (
        <div className="space-y-6 pt-4">
          <div className="h-1 w-full bg-[#63474D]/20 overflow-hidden rounded-full print:hidden">
            <div className="h-full bg-[#63474D] animate-pulse w-1/2 rounded-full" />
          </div>
          <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] shadow-xs space-y-4 animate-pulse">
            <div className="h-6 w-48 bg-gray-200 rounded-lg" />
            <div className="h-4 w-96 bg-gray-100 rounded-lg" />
          </div>
        </div>
      ) : !selectedEvent ? (
        <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] text-center space-y-4 shadow-xs max-w-md mx-auto my-12">
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h3 className="font-serif font-bold text-lg text-[#2D1F23]">Report Data Unavailable</h3>
          <p className="text-xs text-[#756366]">
            Could not retrieve performance metrics for this sponsorship deal.
          </p>
        </div>
      ) : (
        <div ref={reportContainerRef} className="space-y-8 print:space-y-6">
          <SponsorReportCover
            selectedEvent={selectedEvent}
            attendeesCount={attendees.length}
            recordedCount={recordedCount}
          />
          <SponsorReportRosterSection
            allowAttendeeSharing={selectedEvent.allow_attendee_sharing}
            attendeesCount={attendees.length}
            filteredAttendees={filteredAttendees}
            attendeeSearch={attendeeSearch}
            setAttendeeSearch={setAttendeeSearch}
            onSelectAttendee={(attendee) => {
              setSelectedAttendeeForRecording(attendee);
              setIsRecordModalOpen(true);
            }}
          />
          <SponsorReportQuestionnaireSection
            questionnaire={questionnaire}
            onConfigure={() => setIsQuestionnaireBuilderOpen(true)}
          />
        </div>
      )}

      {selectedEvent && (
        <SponsorRecordAttendeeModal
          isOpen={isRecordModalOpen}
          onClose={() => {
            setIsRecordModalOpen(false);
            setSelectedAttendeeForRecording(null);
          }}
          dealId={selectedEvent.deal_id}
          eventTitle={selectedEvent.event_title}
          attendee={selectedAttendeeForRecording}
          onRecordedSuccess={markAttendeeRecorded}
        />
      )}

      {selectedEvent && (
        <SponsorQuestionnaireBuilderModal
          isOpen={isQuestionnaireBuilderOpen}
          onClose={() => setIsQuestionnaireBuilderOpen(false)}
          dealId={selectedEvent.deal_id}
          eventTitle={selectedEvent.event_title}
          onSaved={() => {
            loadEventReport(selectedEvent.deal_id);
          }}
        />
      )}
    </div>
  );
};
