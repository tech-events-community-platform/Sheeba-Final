import React, { useEffect, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eye,
  Globe,
  History,
  LayoutTemplate,
  RefreshCw,
  RotateCcw,
  Save,
} from 'lucide-react';
import type { LandingPageVersionRecord } from '../../types/landing';
import { useAdminLandingPage } from '../../components/admin/landing/useAdminLandingPage';
import {
  LANDING_SECTION_LIST,
  type LandingEditorSectionKey,
} from '../../components/admin/landing/landingEditorUtils';
import { HeroSectionEditor } from '../../components/admin/landing/HeroSectionEditor';
import { TrustedBySectionEditor } from '../../components/admin/landing/TrustedBySectionEditor';
import { SelectedEventsSectionEditor } from '../../components/admin/landing/SelectedEventsSectionEditor';
import { RoleSpotlightSectionEditor } from '../../components/admin/landing/RoleSpotlightSectionEditor';
import { HowItWorksSectionEditor } from '../../components/admin/landing/HowItWorksSectionEditor';
import { SimulatorSectionEditor } from '../../components/admin/landing/SimulatorSectionEditor';
import { ExploreEventsSectionEditor } from '../../components/admin/landing/ExploreEventsSectionEditor';
import { ContactSectionEditor } from '../../components/admin/landing/ContactSectionEditor';
import { FaqSectionEditor } from '../../components/admin/landing/FaqSectionEditor';
import { FooterSectionEditor } from '../../components/admin/landing/FooterSectionEditor';
import { LandingVersionHistoryPanel } from '../../components/admin/landing/LandingVersionHistoryPanel';
import { LandingDraftPreviewModal } from '../../components/admin/landing/LandingDraftPreviewModal';
import { LandingActionModals } from '../../components/admin/landing/LandingActionModals';

export const AdminLandingPage: React.FC = () => {
  const vm = useAdminLandingPage();
  const [activeSection, setActiveSection] = useState<LandingEditorSectionKey>('hero');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishModalOpen, setPublishModalOpen] = useState(false);
  const [restoreOriginalOpen, setRestoreOriginalOpen] = useState(false);
  const [restoreVersionTarget, setRestoreVersionTarget] =
    useState<LandingPageVersionRecord | null>(null);

  useEffect(() => {
    if (!vm.hasLocalUnsavedEdits) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [vm.hasLocalUnsavedEdits]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      vm.hasLocalUnsavedEdits && currentLocation.pathname !== nextLocation.pathname
  );

  const renderSectionEditor = () => {
    switch (activeSection) {
      case 'hero':
        return (
          <HeroSectionEditor
            value={vm.draftContent.hero}
            onChange={(next) => vm.updateDraftSection('hero', next)}
          />
        );
      case 'trustedBy':
        return (
          <TrustedBySectionEditor
            value={vm.draftContent.trustedBy}
            onChange={(next) => vm.updateDraftSection('trustedBy', next)}
          />
        );
      case 'selectedEvents':
        return (
          <SelectedEventsSectionEditor
            value={vm.draftContent.selectedEvents}
            onChange={(next) => vm.updateDraftSection('selectedEvents', next)}
          />
        );
      case 'roleSpotlight':
        return (
          <RoleSpotlightSectionEditor
            value={vm.draftContent.roleSpotlight}
            onChange={(next) => vm.updateDraftSection('roleSpotlight', next)}
          />
        );
      case 'howItWorks':
        return (
          <HowItWorksSectionEditor
            value={vm.draftContent.howItWorks}
            onChange={(next) => vm.updateDraftSection('howItWorks', next)}
          />
        );
      case 'simulator':
        return (
          <SimulatorSectionEditor
            value={vm.draftContent.simulator}
            onChange={(next) => vm.updateDraftSection('simulator', next)}
          />
        );
      case 'exploreEvents':
        return (
          <ExploreEventsSectionEditor
            value={vm.draftContent.exploreEvents}
            onChange={(next) => vm.updateDraftSection('exploreEvents', next)}
          />
        );
      case 'contact':
        return (
          <ContactSectionEditor
            value={vm.draftContent.contact}
            onChange={(next) => vm.updateDraftSection('contact', next)}
          />
        );
      case 'faq':
        return (
          <FaqSectionEditor
            value={vm.draftContent.faq}
            onChange={(next) => vm.updateDraftSection('faq', next)}
          />
        );
      case 'footer':
        return (
          <FooterSectionEditor
            value={vm.draftContent.footer}
            onChange={(next) => vm.updateDraftSection('footer', next)}
          />
        );
      case 'history':
        return (
          <LandingVersionHistoryPanel
            versions={vm.versions}
            pagination={vm.versionsPagination}
            publishedVersionNumber={vm.publishedVersionNumber}
            loading={vm.versionsLoading}
            mutating={vm.mutating}
            onPageChange={(page) => vm.loadVersions(page)}
            onRequestRestore={(version) => setRestoreVersionTarget(version)}
          />
        );
    }
  };

  if (vm.loading) {
    return (
      <div className="max-w-7xl mx-auto p-6 bg-white rounded-3xl border border-[#E8DDD7] shadow-xs flex items-center justify-center min-h-[320px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-[#63474D]/20 border-t-[#63474D] rounded-full animate-spin" />
          <span className="text-xs font-bold text-[#756366]">Loading Landing Page Editor...</span>
        </div>
      </div>
    );
  }

  if (vm.loadError && !vm.serverState) {
    return (
      <div className="max-w-3xl mx-auto p-6 bg-white rounded-3xl border border-red-200 shadow-xs space-y-4 text-center">
        <AlertCircle className="w-8 h-8 text-red-600 mx-auto" />
        <h2 className="font-serif text-xl font-bold text-[#2D1F23]">
          Unable to Load Landing Configuration
        </h2>
        <p className="text-xs text-[#756366]">{vm.loadError}</p>
        <button
          type="button"
          onClick={vm.reloadLatest}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] cursor-pointer"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  const hasValidationIssues = vm.liveValidationErrors.length > 0;
  const canPublish = vm.hasLiveDiff || vm.hasServerUnpublishedChanges || vm.hasLocalUnsavedEdits;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {vm.toastMsg && (
        <div
          className={`fixed top-20 right-6 z-[60] text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-fade-in border ${
            vm.toastMsg.type === 'success'
              ? 'bg-emerald-900 border-emerald-700'
              : 'bg-red-900 border-red-700'
          }`}
        >
          {vm.toastMsg.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
          )}
          <span className="text-xs font-semibold">{vm.toastMsg.text}</span>
        </div>
      )}

      {/* Header & Top Toolbar */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 border border-[#E8DDD7] shadow-xs space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#63474D]/10 text-[#63474D] text-xs font-bold uppercase tracking-wider">
                <LayoutTemplate className="w-3.5 h-3.5" />
                <span>Public CMS</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">
                <Globe className="w-3.5 h-3.5" />
                <span>Live: v{vm.publishedVersionNumber}</span>
              </span>
              {vm.hasLocalUnsavedEdits ? (
                <span className="px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">
                  Unsaved local edits
                </span>
              ) : vm.hasServerUnpublishedChanges || vm.hasLiveDiff ? (
                <span className="px-3 py-1 rounded-full bg-[#FFA686]/25 text-[#63474D] border border-[#FFA686]/50 text-xs font-bold">
                  Draft saved (unpublished)
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 border border-stone-200 text-xs font-semibold">
                  Draft synced with live
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1F23]">
              Landing Page Management
            </h1>
            <p className="text-xs sm:text-sm text-[#756366] max-w-2xl">
              Edit copy, section visibility, links, and media without changing code or redeploying. Saving writes only to the draft; public visitors see changes after you click Publish.
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#E8DDD7] bg-[#FAF7F5] hover:bg-[#F4EFEB] text-[#2D1F23] text-xs font-bold transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4 text-[#63474D]" />
              <span>Preview Draft</span>
            </button>

            <button
              type="button"
              disabled={vm.mutating || !vm.hasLocalUnsavedEdits}
              onClick={vm.saveDraft}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#63474D] bg-white hover:bg-[#FAF7F5] text-[#63474D] text-xs font-bold transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{vm.saving ? 'Saving...' : 'Save Draft'}</span>
            </button>

            <button
              type="button"
              disabled={vm.mutating || !canPublish}
              onClick={() => setPublishModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#63474D] hover:bg-[#523a3f] text-white text-xs font-bold shadow-xs transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#FFA686]" />
              <span>{vm.publishing ? 'Publishing...' : 'Publish Live'}</span>
            </button>

            <button
              type="button"
              disabled={vm.mutating}
              onClick={() => setRestoreOriginalOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 text-xs font-bold transition-colors disabled:opacity-45 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore Original</span>
            </button>
          </div>
        </div>

        {/* Stale-Draft 409 Conflict Alert */}
        {vm.conflictError && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5 text-xs text-red-800">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">Draft Conflict Detected (Another Admin Saved Newer Changes)</p>
                <p>{vm.conflictError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={vm.reloadLatest}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-bold hover:bg-red-800 cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reload Latest State</span>
            </button>
          </div>
        )}

        {/* Validation Warning Summary */}
        {(vm.validationErrors.length > 0 || hasValidationIssues) && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold">Please resolve validation issues before saving or publishing:</p>
            <ul className="list-disc pl-5 space-y-0.5">
              {(vm.validationErrors.length > 0 ? vm.validationErrors : vm.liveValidationErrors)
                .slice(0, 4)
                .map((err, i) => (
                  <li key={`${err}-${i}`}>{err}</li>
                ))}
            </ul>
          </div>
        )}
      </div>

      {/* Main Two-Column Editor Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Section Navigation Rail */}
        <nav
          aria-label="Landing Page Sections"
          className="lg:col-span-3 bg-white rounded-3xl p-3.5 border border-[#E8DDD7] shadow-xs space-y-1"
        >
          {LANDING_SECTION_LIST.map((sec) => {
            const isSelected = activeSection === sec.key;
            const isVisible = vm.draftContent[sec.key].visible;
            return (
              <button
                key={sec.key}
                type="button"
                onClick={() => setActiveSection(sec.key)}
                className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#63474D] text-white shadow-xs'
                    : 'text-[#2D1F23] hover:bg-[#FAF7F5]'
                }`}
              >
                <span className="truncate">{sec.label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                    isSelected
                      ? isVisible
                        ? 'bg-emerald-400/25 text-emerald-100'
                        : 'bg-white/15 text-stone-200'
                      : isVisible
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-stone-100 text-stone-500'
                  }`}
                >
                  {isVisible ? 'Visible' : 'Hidden'}
                </span>
              </button>
            );
          })}

          <div className="pt-2 mt-2 border-t border-[#E8DDD7]">
            <button
              type="button"
              onClick={() => setActiveSection('history')}
              className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-xs font-bold transition-all cursor-pointer ${
                activeSection === 'history'
                  ? 'bg-[#63474D] text-white shadow-xs'
                  : 'text-[#2D1F23] hover:bg-[#FAF7F5]'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                <History className="w-3.5 h-3.5" />
                <span>Version History</span>
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  activeSection === 'history'
                    ? 'bg-white/20 text-white'
                    : 'bg-[#FAF7F5] text-[#756366]'
                }`}
              >
                {vm.versionsPagination.total}
              </span>
            </button>
          </div>
        </nav>

        {/* Active Section Form Panel */}
        <section className="lg:col-span-9 bg-white rounded-3xl p-5 sm:p-7 border border-[#E8DDD7] shadow-xs">
          {renderSectionEditor()}
        </section>
      </div>

      {/* Draft Preview Modal (uses local draftContent directly) */}
      <LandingDraftPreviewModal
        isOpen={previewOpen}
        content={vm.draftContent}
        hasUnsavedEdits={vm.hasLocalUnsavedEdits}
        onClose={() => setPreviewOpen(false)}
      />

      {/* Explicit Confirmation & Unsaved Navigation Modals */}
      <LandingActionModals
        publishModalOpen={publishModalOpen}
        onClosePublish={() => setPublishModalOpen(false)}
        onConfirmPublish={async (summary) => {
          await vm.publishDraft(summary);
          setPublishModalOpen(false);
        }}
        hasLocalUnsavedEdits={vm.hasLocalUnsavedEdits}
        publishedVersionNumber={vm.publishedVersionNumber}
        publishing={vm.publishing}
        restoreOriginalOpen={restoreOriginalOpen}
        onCloseRestoreOriginal={() => setRestoreOriginalOpen(false)}
        onConfirmRestoreOriginal={async (summary) => {
          await vm.restoreOriginal(summary);
          setRestoreOriginalOpen(false);
        }}
        restoring={vm.restoring}
        restoreVersionTarget={restoreVersionTarget}
        onCloseRestoreVersion={() => setRestoreVersionTarget(null)}
        onConfirmRestoreVersion={async (versionId) => {
          await vm.restoreVersion(versionId);
          setRestoreVersionTarget(null);
        }}
        leaveBlocked={blocker.state === 'blocked'}
        onCancelLeave={() => blocker.reset?.()}
        onConfirmLeave={() => blocker.proceed?.()}
      />
    </div>
  );
};
