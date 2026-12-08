import React from 'react';
import { AlertCircle, AlertTriangle, ChevronDown, Trash2 } from 'lucide-react';

interface AttendeeDangerZoneSectionProps {
  isDangerZoneOpen: boolean;
  setIsDangerZoneOpen: (v: boolean) => void;
  showDeleteConfirm: boolean;
  setShowDeleteConfirm: (v: boolean) => void;
  deleteConfirmText: string;
  setDeleteConfirmText: (v: string) => void;
  deleteError: string | null;
  setDeleteError: (v: string | null) => void;
  isDeleting: boolean;
  onDeleteAccount: () => void;
}

export const AttendeeDangerZoneSection: React.FC<AttendeeDangerZoneSectionProps> = ({
  isDangerZoneOpen,
  setIsDangerZoneOpen,
  showDeleteConfirm,
  setShowDeleteConfirm,
  deleteConfirmText,
  setDeleteConfirmText,
  deleteError,
  setDeleteError,
  isDeleting,
  onDeleteAccount,
}) => (
  <div className="pt-6 border-t border-red-200 space-y-4 max-w-2xl">
    <button
      type="button"
      onClick={() => setIsDangerZoneOpen(!isDangerZoneOpen)}
      className="w-full flex items-center justify-between text-left py-2 text-red-700 hover:text-red-800 transition-colors cursor-pointer"
    >
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-red-600" />
        <span className="font-serif font-bold text-sm">Account Danger Zone</span>
      </div>
      <ChevronDown
        className={`w-4 h-4 text-red-600 transition-transform duration-200 ${
          isDangerZoneOpen ? 'rotate-180' : ''
        }`}
      />
    </button>

    {isDangerZoneOpen && (
      <div className="p-4 bg-red-50/70 border border-red-200 rounded-2xl space-y-4 animate-fade-in">
        <div>
          <h3 className="text-xs font-bold text-red-900">Delete Attendee Account</h3>
          <p className="text-[11px] text-red-700 mt-0.5 leading-relaxed">
            Permanently deletes your attendee account, registered event tickets, dynamic QR passes, and verified badge records. This action cannot be undone.
          </p>
        </div>

        {deleteError && (
          <div className="p-3 bg-red-100 border border-red-300 rounded-xl text-xs text-red-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{deleteError}</span>
          </div>
        )}

        {!showDeleteConfirm ? (
          <button
            type="button"
            onClick={() => setShowDeleteConfirm(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer shadow-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete My Account</span>
          </button>
        ) : (
          <div className="p-4 bg-white border border-red-300 rounded-xl space-y-3">
            <p className="text-xs font-bold text-red-900">
              Are you sure? Type{' '}
              <span className="font-mono bg-red-100 px-1 py-0.5 rounded text-red-800">
                DELETE
              </span>{' '}
              below to confirm:
            </p>
            <input
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="Type DELETE"
              className="w-full px-3 py-2 border border-red-300 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-red-500"
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isDeleting}
                onClick={onDeleteAccount}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 text-white rounded-xl text-xs font-bold hover:bg-red-700 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isDeleting ? 'Deleting...' : 'Confirm Permanently Delete'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setDeleteConfirmText('');
                  setDeleteError(null);
                }}
                className="px-3 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-medium hover:bg-gray-200 transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    )}
  </div>
);
