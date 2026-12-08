import React from 'react';
import { Clock } from 'lucide-react';
import type { ISponsorEventItem } from '../../../types/sponsorship';

interface WithdrawInterestModalProps {
  eventToWithdraw: ISponsorEventItem | null;
  isWithdrawing: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const WithdrawInterestModal: React.FC<WithdrawInterestModalProps> = ({
  eventToWithdraw,
  isWithdrawing,
  onClose,
  onConfirm,
}) => {
  if (!eventToWithdraw) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 space-y-5 animate-scale-in">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
          <Clock className="w-6 h-6" />
        </div>
        <div>
          <h3 className="font-serif font-bold text-xl text-gray-900">Withdraw Interest</h3>
          <p className="text-xs text-gray-500 mt-1 leading-relaxed">
            Are you sure you want to withdraw your interest in{' '}
            <strong className="text-gray-800">{eventToWithdraw.event_title}</strong>? The organizer
            will no longer see your pending pledge.
          </p>
        </div>
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            disabled={isWithdrawing}
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isWithdrawing}
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-stone-900 hover:bg-black text-white shadow-sm transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isWithdrawing ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Withdrawing...</span>
              </>
            ) : (
              <span>Confirm Withdraw</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
