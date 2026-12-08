import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

interface TakeDownPitchModalProps {
  pitchToTakeDown: ISponsorshipApplication | null;
  takingDown: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const TakeDownPitchModal: React.FC<TakeDownPitchModalProps> = ({
  pitchToTakeDown,
  takingDown,
  onClose,
  onConfirm,
}) => {
  if (!pitchToTakeDown) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 space-y-5 animate-scale-in">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-serif font-bold text-xl text-gray-900">
            Take Down Sponsorship Pitch
          </h3>
          <p className="text-xs text-gray-600 mt-2 leading-relaxed">
            As an admin, are you sure you want to take down{' '}
            <strong className="text-gray-900">"{pitchToTakeDown.event_title}"</strong>?
          </p>
          <div className="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] leading-relaxed">
            This pitch will be immediately closed and removed from the marketplace for all users.
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={takingDown}
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={takingDown}
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-red-600 hover:bg-red-700 text-white shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {takingDown ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Taking down...</span>
              </>
            ) : (
              <>
                <Trash2 className="w-3.5 h-3.5" />
                <span>Take Down Pitch</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
