import React, { useState } from 'react';
import { AlertTriangle, Globe, RotateCcw } from 'lucide-react';
import type { LandingPageVersionRecord } from '../../../types/landing';
import { Modal } from '../../ui/Modal';

interface LandingActionModalsProps {
  publishModalOpen: boolean;
  onClosePublish: () => void;
  onConfirmPublish: (changeSummary?: string) => Promise<void>;
  hasLocalUnsavedEdits: boolean;
  publishedVersionNumber: number;
  publishing: boolean;

  restoreOriginalOpen: boolean;
  onCloseRestoreOriginal: () => void;
  onConfirmRestoreOriginal: (changeSummary?: string) => Promise<void>;
  restoring: boolean;

  restoreVersionTarget: LandingPageVersionRecord | null;
  onCloseRestoreVersion: () => void;
  onConfirmRestoreVersion: (versionId: string) => Promise<void>;

  leaveBlocked: boolean;
  onCancelLeave: () => void;
  onConfirmLeave: () => void;
}

export const LandingActionModals: React.FC<LandingActionModalsProps> = ({
  publishModalOpen,
  onClosePublish,
  onConfirmPublish,
  hasLocalUnsavedEdits,
  publishedVersionNumber,
  publishing,

  restoreOriginalOpen,
  onCloseRestoreOriginal,
  onConfirmRestoreOriginal,
  restoring,

  restoreVersionTarget,
  onCloseRestoreVersion,
  onConfirmRestoreVersion,

  leaveBlocked,
  onCancelLeave,
  onConfirmLeave,
}) => {
  const [publishSummary, setPublishSummary] = useState('');
  const [originalSummary, setOriginalSummary] = useState('');

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = publishSummary.trim() || undefined;
    await onConfirmPublish(trimmed);
    setPublishSummary('');
  };

  const handleOriginalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = originalSummary.trim() || undefined;
    await onConfirmRestoreOriginal(trimmed);
    setOriginalSummary('');
  };

  return (
    <>
      {/* Publish Confirmation Modal */}
      <Modal
        isOpen={publishModalOpen}
        onClose={() => !publishing && onClosePublish()}
        title="Publish Landing Page Changes"
        maxWidth="md"
      >
        <form onSubmit={handlePublishSubmit} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] text-xs text-[#2D1F23] space-y-1.5">
            <p className="font-semibold flex items-center gap-2 text-[#63474D]">
              <Globe className="w-4 h-4" />
              <span>Publishing creates version v{publishedVersionNumber + 1}</span>
            </p>
            <p className="text-[#756366]">
              {hasLocalUnsavedEdits
                ? 'Your unsaved local edits will be saved to the draft first and then published immediately to the live public landing page.'
                : 'Your current saved draft will replace the live public landing page immediately.'}
            </p>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#2D1F23]">
              Change Summary (optional)
            </label>
            <input
              type="text"
              value={publishSummary}
              onChange={(e) => setPublishSummary(e.target.value)}
              maxLength={500}
              placeholder="e.g. Updated summit hero banner and FAQ answers"
              className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={publishing}
              onClick={onClosePublish}
              className="px-4 py-2 rounded-xl border border-[#E8DDD7] text-xs font-bold text-[#756366] hover:text-[#2D1F23] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={publishing}
              className="px-5 py-2 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] disabled:opacity-50 cursor-pointer"
            >
              {publishing ? 'Publishing...' : 'Confirm & Publish Live'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Restore Original Confirmation Modal */}
      <Modal
        isOpen={restoreOriginalOpen}
        onClose={() => !restoring && onCloseRestoreOriginal()}
        title="Restore Original Landing Content"
        maxWidth="md"
      >
        <form onSubmit={handleOriginalSubmit} className="space-y-4">
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <p className="font-bold flex items-center gap-2">
              <RotateCcw className="w-4 h-4" />
              <span>Draft-Only Operation</span>
            </p>
            <p>
              This replaces your current draft with the canonical original landing page baseline. The live public homepage will NOT change until you explicitly click Publish.
            </p>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold text-[#2D1F23]">
              Restore Note (optional)
            </label>
            <input
              type="text"
              value={originalSummary}
              onChange={(e) => setOriginalSummary(e.target.value)}
              maxLength={500}
              placeholder="e.g. Reset draft back to original baseline copy"
              className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              disabled={restoring}
              onClick={onCloseRestoreOriginal}
              className="px-4 py-2 rounded-xl border border-[#E8DDD7] text-xs font-bold text-[#756366] hover:text-[#2D1F23] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={restoring}
              className="px-5 py-2 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] disabled:opacity-50 cursor-pointer"
            >
              {restoring ? 'Restoring...' : 'Restore Original into Draft'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Restore Historical Version Confirmation Modal */}
      <Modal
        isOpen={Boolean(restoreVersionTarget)}
        onClose={() => !restoring && onCloseRestoreVersion()}
        title="Restore Historical Version into Draft"
        maxWidth="md"
      >
        {restoreVersionTarget && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <p className="font-bold">
                Restoring Version v{restoreVersionTarget.versionNumber} into Draft Only
              </p>
              <p>
                Existing version history will remain intact, and the live public page will stay unchanged until you publish this draft.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] text-xs space-y-1">
              <p className="font-semibold text-[#2D1F23]">
                {restoreVersionTarget.changeSummary || `Version v${restoreVersionTarget.versionNumber}`}
              </p>
              <p className="text-[#756366]">
                Recorded {new Date(restoreVersionTarget.createdAt).toLocaleString()}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={restoring}
                onClick={onCloseRestoreVersion}
                className="px-4 py-2 rounded-xl border border-[#E8DDD7] text-xs font-bold text-[#756366] hover:text-[#2D1F23] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={restoring}
                onClick={() => onConfirmRestoreVersion(restoreVersionTarget.id)}
                className="px-5 py-2 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] disabled:opacity-50 cursor-pointer"
              >
                {restoring ? 'Restoring...' : `Load v${restoreVersionTarget.versionNumber} into Draft`}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Unsaved Changes Navigation Warning Modal */}
      <Modal
        isOpen={leaveBlocked}
        onClose={onCancelLeave}
        title="Unsaved Draft Changes"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 text-xs text-[#2D1F23]">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              You have unsaved local edits in the Landing Page editor. Leaving this page will discard your unsaved changes.
            </p>
          </div>
          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancelLeave}
              className="px-4 py-2 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#523a3f] cursor-pointer"
            >
              Stay in Editor
            </button>
            <button
              type="button"
              onClick={onConfirmLeave}
              className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-bold hover:bg-red-100 cursor-pointer"
            >
              Discard &amp; Leave
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
};
