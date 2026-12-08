import React from 'react';
import { AlertCircle, Check, CheckCircle2, Trash2, X, XCircle } from 'lucide-react';
import type { IEventVendor } from '../../../types/exhibitor';

interface VendorDecisionModalsProps {
  isPaid: boolean;
  deletingVendor: IEventVendor | null;
  isDeletingVendor: boolean;
  onCancelDelete: () => void;
  onConfirmDelete: () => void;
  confirmingVendor: IEventVendor | null;
  acceptingVendorId: string | null;
  onCancelConfirmDeal: () => void;
  onConfirmDeal: (vendor: IEventVendor) => void;
  rejectingVendor: IEventVendor | null;
  rejectionReason: string;
  setRejectionReason: (v: string) => void;
  isSubmittingDecision: boolean;
  onCancelReject: () => void;
  onSubmitReject: (e: React.FormEvent) => void;
}

export const VendorDecisionModals: React.FC<VendorDecisionModalsProps> = ({
  isPaid, deletingVendor, isDeletingVendor, onCancelDelete, onConfirmDelete,
  confirmingVendor, acceptingVendorId, onCancelConfirmDeal, onConfirmDeal,
  rejectingVendor, rejectionReason, setRejectionReason, isSubmittingDecision,
  onCancelReject, onSubmitReject,
}) => (
  <>
    {deletingVendor && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="bg-[#2D1F23] text-white p-6 rounded-3xl max-w-md w-full shadow-2xl border border-red-500/30 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-red-500/20 text-red-400 rounded-2xl shrink-0"><AlertCircle className="w-5 h-5" /></div>
            <div>
              <h4 className="font-serif font-bold text-base text-white">Remove Vendor?</h4>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                Are you sure you want to remove <strong className="text-white">"{deletingVendor.businessName}"</strong> from this event? If they paid through Sheeba, their space will be released.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
            <button type="button" onClick={onCancelDelete} disabled={isDeletingVendor} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-gray-200 cursor-pointer">Cancel</button>
            <button type="button" onClick={onConfirmDelete} disabled={isDeletingVendor} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5">
              {isDeletingVendor ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              <span>{isDeletingVendor ? 'Removing...' : 'Confirm Remove'}</span>
            </button>
          </div>
        </div>
      </div>
    )}

    {confirmingVendor && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-2xl shrink-0"><CheckCircle2 className="w-5 h-5" /></div>
            <div className="space-y-1">
              <h4 className="font-serif font-bold text-base text-[#2D1F23]">Confirm Deal With Exhibitor</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                You are making a deal and approving the booth application from <strong className="text-[#2D1F23]">"{confirmingVendor.businessName}"</strong>.
              </p>
            </div>
          </div>
          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] text-xs space-y-2">
            <div className="flex items-center justify-between"><span className="text-gray-500 font-medium">Allocated Space:</span><span className="font-bold text-[#2D1F23]">{confirmingVendor.spaceSqm} m²</span></div>
            <div className="flex items-center justify-between">
              <span className="text-gray-500 font-medium">{confirmingVendor.isPaid === false || !isPaid || confirmingVendor.pricingMode === 'free' ? 'Exhibition Fee:' : 'Total Booth Fee:'}</span>
              <span className="font-bold text-[#2D1F23]">
                {confirmingVendor.isPaid === false || !isPaid || confirmingVendor.pricingMode === 'free' ? 'Free / Complimentary' : `${Number(confirmingVendor.totalFinalAmount || 0).toLocaleString()} ETB`}
              </span>
            </div>
            <div className="flex items-center justify-between"><span className="text-gray-500 font-medium">Next Status:</span><span className="font-bold text-emerald-700">Dealt</span></div>
          </div>
          <p className="text-[11px] text-gray-500 leading-normal">Approving will make a deal with this exhibitor and confirm their booth at your event.</p>
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
            <button type="button" onClick={onCancelConfirmDeal} disabled={acceptingVendorId === confirmingVendor.id} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
            <button type="button" onClick={() => onConfirmDeal(confirmingVendor)} disabled={acceptingVendorId === confirmingVendor.id} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5">
              {acceptingVendorId === confirmingVendor.id ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Check className="w-3.5 h-3.5" />}
              <span>{acceptingVendorId === confirmingVendor.id ? 'Dealing...' : 'Confirm Deal'}</span>
            </button>
          </div>
        </div>
      </div>
    )}

    {rejectingVendor && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-gray-100 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-red-100 text-red-600 rounded-2xl shrink-0"><XCircle className="w-5 h-5" /></div>
            <div>
              <h4 className="font-serif font-bold text-base text-[#2D1F23]">Reject Application?</h4>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">Are you sure you want to decline the booth application from <strong className="text-[#2D1F23]">"{rejectingVendor.businessName}"</strong>? This will update their status to Rejected.</p>
            </div>
          </div>
          <form onSubmit={onSubmitReject} className="space-y-4 pt-1">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Rejection Reason (Optional)</label>
              <textarea rows={3} placeholder="e.g. Space fully booked for this business category, or requirements could not be accommodated." value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
              <button type="button" onClick={onCancelReject} disabled={isSubmittingDecision} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
              <button type="submit" disabled={isSubmittingDecision} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5">
                {isSubmittingDecision ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <X className="w-3.5 h-3.5" />}
                <span>{isSubmittingDecision ? 'Declining...' : 'Confirm Rejection'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    )}
  </>
);
