import React from 'react';
import { AlertCircle, CheckCircle2, Globe, HandCoins, History, ShieldAlert } from 'lucide-react';
import { useAdminModeration } from '../../components/admin/moderation/useAdminModeration';
import { ModerationEventsTab } from '../../components/admin/moderation/ModerationEventsTab';
import { ModerationPitchesTab } from '../../components/admin/moderation/ModerationPitchesTab';
import { ModerationHistoryTab } from '../../components/admin/moderation/ModerationHistoryTab';
import { EventPreviewModal } from '../../components/admin/moderation/EventPreviewModal';
import { EventTakedownRestoreModals } from '../../components/admin/moderation/EventTakedownRestoreModals';
import { PitchPreviewModal } from '../../components/admin/moderation/PitchPreviewModal';
import { PitchTakedownRestoreModals } from '../../components/admin/moderation/PitchTakedownRestoreModals';

export const AdminModerationPage: React.FC = () => {
  const m = useAdminModeration();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {m.toastMsg && (
        <div
          className={`fixed top-20 right-6 z-50 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-fade-in border ${
            m.toastMsg.type === 'success' ? 'bg-emerald-900 border-emerald-700' : 'bg-red-900 border-red-700'
          }`}
        >
          {m.toastMsg.type === 'success' ? <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" /> : <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />}
          <span className="text-xs font-semibold">{m.toastMsg.text}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DDD7] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200 text-xs font-bold uppercase tracking-wider mb-2.5">
            <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />Platform Integrity & Trust
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1F23]">Content Moderation Console</h1>
          <p className="text-xs sm:text-sm text-[#756366] mt-1 max-w-2xl">
            Supervise publicly discoverable events and organizer sponsorship pitches. Enforce Sheeba Community Code of Conduct and take down non-compliant listings while safeguarding existing registrations and transactions.
          </p>
        </div>

        <div className="flex bg-[#FAF7F5] p-1.5 rounded-2xl border border-[#E8DDD7] shrink-0">
          {[
            { id: 'events' as const, label: 'Publicized Events', icon: Globe },
            { id: 'pitches' as const, label: 'Sponsorship Pitches', icon: HandCoins },
            { id: 'history' as const, label: 'Audit History', icon: History },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => m.setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  m.activeTab === tab.id ? 'bg-[#63474D] text-white shadow-xs' : 'text-[#756366] hover:text-[#2D1F23]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {m.activeTab === 'events' && (
        <ModerationEventsTab
          events={m.events}
          eventsLoading={m.eventsLoading}
          eventStatusFilter={m.eventStatusFilter}
          eventSearch={m.eventSearch}
          onStatusFilterChange={m.setEventStatusFilter}
          onSearchChange={m.setEventSearch}
          onSearchSubmit={m.fetchEvents}
          onPreview={m.setPreviewEvent}
          onRestore={m.setRestoreEventTarget}
          onTakedown={m.setTakedownEventTarget}
        />
      )}

      {m.activeTab === 'pitches' && (
        <ModerationPitchesTab
          pitches={m.pitches}
          pitchesLoading={m.pitchesLoading}
          pitchStatusFilter={m.pitchStatusFilter}
          pitchSearch={m.pitchSearch}
          onStatusFilterChange={m.setPitchStatusFilter}
          onSearchChange={m.setPitchSearch}
          onSearchSubmit={m.fetchPitches}
          onPreview={m.setPreviewPitch}
          onRestore={m.setRestorePitchTarget}
          onTakedown={m.setTakedownPitchTarget}
        />
      )}

      {m.activeTab === 'history' && (
        <ModerationHistoryTab
          historyLogs={m.historyLogs}
          historyLoading={m.historyLoading}
          historyFilter={m.historyFilter}
          onFilterChange={m.setHistoryFilter}
          onRefresh={m.fetchHistory}
        />
      )}

      <EventPreviewModal
        previewEvent={m.previewEvent}
        onClose={() => m.setPreviewEvent(null)}
        onRestore={m.setRestoreEventTarget}
        onTakedown={m.setTakedownEventTarget}
      />

      <EventTakedownRestoreModals
        takedownTarget={m.takedownEventTarget}
        takedownReason={m.eventTakedownReason}
        restoreTarget={m.restoreEventTarget}
        restoreReason={m.eventRestoreReason}
        actionLoading={m.eventActionLoading}
        onCloseTakedown={() => { m.setTakedownEventTarget(null); m.setEventTakedownReason(''); }}
        onTakedownReasonChange={m.setEventTakedownReason}
        onConfirmTakedown={m.handleConfirmEventTakedown}
        onCloseRestore={() => { m.setRestoreEventTarget(null); m.setEventRestoreReason(''); }}
        onRestoreReasonChange={m.setEventRestoreReason}
        onConfirmRestore={m.handleConfirmEventRestore}
      />

      <PitchPreviewModal
        previewPitch={m.previewPitch}
        copiedLinkIndex={m.copiedLinkIndex}
        onClose={() => m.setPreviewPitch(null)}
        onCopyLink={m.handleCopyLink}
        onRestore={m.setRestorePitchTarget}
        onTakedown={m.setTakedownPitchTarget}
      />

      <PitchTakedownRestoreModals
        takedownTarget={m.takedownPitchTarget}
        takedownReason={m.pitchTakedownReason}
        restoreTarget={m.restorePitchTarget}
        restoreReason={m.pitchRestoreReason}
        actionLoading={m.pitchActionLoading}
        onCloseTakedown={() => { m.setTakedownPitchTarget(null); m.setPitchTakedownReason(''); }}
        onTakedownReasonChange={m.setPitchTakedownReason}
        onConfirmTakedown={m.handleConfirmPitchTakedown}
        onCloseRestore={() => { m.setRestorePitchTarget(null); m.setPitchRestoreReason(''); }}
        onRestoreReasonChange={m.setPitchRestoreReason}
        onConfirmRestore={m.handleConfirmPitchRestore}
      />
    </div>
  );
};
