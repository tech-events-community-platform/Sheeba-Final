import React from 'react';
import { CheckCircle2, ShieldCheck, X, XCircle } from 'lucide-react';
import type { IBoothReceipt } from '../../../types/exhibitor';

interface ReceiptVerifyRejectBoxProps {
  latestReceipt: IBoothReceipt;
  receiptAmount: number;
  confirmedCleared: boolean;
  setConfirmedCleared: (v: boolean) => void;
  verifyNotes: string;
  setVerifyNotes: (v: string) => void;
  isVerifyingReceipt: boolean;
  isRejectMode: boolean;
  setIsRejectMode: (v: boolean) => void;
  receiptRejectionReason: string;
  setReceiptRejectionReason: (v: string) => void;
  isRejectingReceipt: boolean;
  onVerify: (paymentId?: string) => void;
  onReject: (paymentId?: string) => void;
}

export const ReceiptVerifyRejectBox: React.FC<ReceiptVerifyRejectBoxProps> = ({
  latestReceipt, receiptAmount, confirmedCleared, setConfirmedCleared, verifyNotes, setVerifyNotes,
  isVerifyingReceipt, isRejectMode, setIsRejectMode, receiptRejectionReason, setReceiptRejectionReason,
  isRejectingReceipt, onVerify, onReject,
}) => (
  <div className="pt-3 border-t border-gray-100 space-y-4">
    {!isRejectMode ? (
      <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-emerald-950 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-700" /><span>Verify Payment &amp; Settle Booth</span>
          </div>
          <p className="text-[11px] text-amber-900 font-medium bg-amber-50 p-2 rounded-xl border border-amber-200 leading-relaxed">
            ⚠️ <strong>Warning:</strong> Verifying this receipt immediately marks payment settlement as <strong>SETTLED</strong> in the database and advances this booth to <strong>CONFIRMED</strong>. Ensure funds are physically deposited in your account.
          </p>
        </div>

        <div className="space-y-2">
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input type="checkbox" checked={confirmedCleared} onChange={(e) => setConfirmedCleared(e.target.checked)} disabled={isVerifyingReceipt} className="mt-0.5 w-4 h-4 text-emerald-600 border-gray-300 rounded cursor-pointer" />
            <span className="text-xs font-semibold text-gray-800 leading-snug">
              I have independently verified this receipt against our receiving account and confirm that{' '}
              <span className="text-[#63474D] font-bold">{Number(receiptAmount).toLocaleString()} ETB</span> cleared with reference{' '}
              <span className="font-mono font-bold text-gray-900">{latestReceipt.transactionReference}</span>.
            </span>
          </label>
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">Verification Note (Optional)</label>
            <input type="text" placeholder="e.g. Confirmed on Commercial Bank of Ethiopia statement" value={verifyNotes} onChange={(e) => setVerifyNotes(e.target.value)} disabled={isVerifyingReceipt} className="w-full px-3 py-1.5 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23]" />
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button type="button" onClick={() => { setIsRejectMode(true); setReceiptRejectionReason(''); }} disabled={isVerifyingReceipt} className="px-3 py-1.5 text-xs text-red-600 hover:text-red-700 hover:bg-red-50 rounded-xl font-semibold cursor-pointer">
            Reject receipt instead...
          </button>
          <button type="button" onClick={() => onVerify(latestReceipt.id)} disabled={!confirmedCleared || isVerifyingReceipt} className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer disabled:cursor-not-allowed flex items-center gap-1.5">
            {isVerifyingReceipt ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
            <span>{isVerifyingReceipt ? 'Verifying...' : 'Verify Payment & Confirm Booth'}</span>
          </button>
        </div>
      </div>
    ) : (
      <div className="p-4 bg-red-50/70 border border-red-200 rounded-2xl space-y-3 animate-fade-in">
        <div className="flex items-start gap-2">
          <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div>
            <strong className="text-xs text-red-900 block font-bold">Reject Receipt Submission</strong>
            <p className="text-[11px] text-red-800 leading-relaxed">The payment will be marked as FAILED. The exhibitor will see your rejection reason and will be allowed to submit a new receipt.</p>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Rejection Reason *</label>
          <textarea rows={2} required placeholder="e.g. Reference number not found in bank statement, amount does not match, or receipt image is unreadable." value={receiptRejectionReason} onChange={(e) => setReceiptRejectionReason(e.target.value)} disabled={isRejectingReceipt} className="w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] resize-none" />
          <p className="text-[10px] text-gray-500 mt-0.5">Minimum 3 characters required.</p>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button type="button" onClick={() => { setIsRejectMode(false); setReceiptRejectionReason(''); }} disabled={isRejectingReceipt} className="px-3.5 py-1.5 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">
            Back to Verification
          </button>
          <button type="button" onClick={() => onReject(latestReceipt.id)} disabled={!receiptRejectionReason.trim() || receiptRejectionReason.trim().length < 3 || isRejectingReceipt} className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white text-xs font-bold shadow-xs cursor-pointer disabled:cursor-not-allowed flex items-center gap-1.5">
            {isRejectingReceipt ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <X className="w-3.5 h-3.5" />}
            <span>{isRejectingReceipt ? 'Rejecting...' : 'Confirm Rejection'}</span>
          </button>
        </div>
      </div>
    )}
  </div>
);
