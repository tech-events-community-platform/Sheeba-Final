import React from 'react';
import { AlertCircle, CheckCircle2, Clock, CreditCard, ExternalLink, FileText, ShieldCheck, X, XCircle } from 'lucide-react';
import type { IBoothReceipt, IEventVendor } from '../../../types/exhibitor';
import { ReceiptVerifyRejectBox } from './ReceiptVerifyRejectBox';
import { VendorReceiptHistory } from './VendorReceiptHistory';

interface VendorReceiptReviewModalProps {
  vendor: IEventVendor | null;
  receipts: IBoothReceipt[];
  isLoading: boolean;
  feedback: { type: 'success' | 'error'; text: string } | null;
  setFeedback: (v: { type: 'success' | 'error'; text: string } | null) => void;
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
  onClose: () => void;
  onVerify: (paymentId?: string) => void;
  onReject: (paymentId?: string) => void;
}

export const VendorReceiptReviewModal: React.FC<VendorReceiptReviewModalProps> = (props) => {
  const { vendor, receipts, isLoading, feedback, setFeedback, isVerifyingReceipt, isRejectingReceipt, onClose } = props;
  if (!vendor) return null;

  const latestReceipt = receipts[0];
  const receiptDocUrl = latestReceipt ? latestReceipt.screenshotUrl || latestReceipt.receiptUrl || '' : '';
  const receiptAmount = latestReceipt ? (latestReceipt.amount ?? vendor.totalFinalAmount ?? 0) : 0;
  const receiptFailure = latestReceipt ? (latestReceipt.failureReason || latestReceipt.rejectionReason) : undefined;
  const isPdf = receiptDocUrl.toLowerCase().includes('.pdf');

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={() => !isVerifyingReceipt && !isRejectingReceipt && onClose()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />

      <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />Offline Receipt Verification Desk
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${vendor.status === 'confirmed' ? 'bg-emerald-100 text-emerald-800' : vendor.status === 'accepted_awaiting_payment' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-700'}`}>
                Booth: {vendor.status.replace(/_/g, ' ')}
              </span>
            </div>
            <h3 className="font-serif font-bold text-2xl text-[#2D1F23] mt-1">{vendor.businessName}</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Requested Floor Space: <strong className="text-gray-700">{vendor.spaceSqm} m²</strong> • Total Due:{' '}
              <strong className="text-[#63474D]">{Number(vendor.totalFinalAmount || 0).toLocaleString()} ETB</strong>
            </p>
          </div>
          <button type="button" onClick={onClose} disabled={isVerifyingReceipt || isRejectingReceipt} className="p-1.5 text-gray-400 hover:text-black rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {feedback && (
          <div className={`p-3.5 rounded-2xl text-xs flex items-start gap-2.5 ${feedback.type === 'success' ? 'bg-emerald-50 text-emerald-900 border border-emerald-200' : 'bg-red-50 text-red-900 border border-red-200'}`}>
            {feedback.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />}
            <div className="flex-1 font-medium leading-relaxed">{feedback.text}</div>
            <button type="button" onClick={() => setFeedback(null)} className="text-gray-400 hover:text-black text-xs cursor-pointer"><X className="w-3.5 h-3.5" /></button>
          </div>
        )}

        {isLoading ? (
          <div className="py-12 text-center space-y-3">
            <span className="w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin inline-block" />
            <p className="text-xs font-semibold text-gray-500">Loading submitted receipts...</p>
          </div>
        ) : receipts.length === 0 ? (
          <div className="p-8 text-center bg-[#FAF7F5] rounded-3xl border border-[#E8DDD7] space-y-3">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-xs text-gray-400"><CreditCard className="w-6 h-6" /></div>
            <div>
              <h4 className="font-serif font-bold text-base text-[#2D1F23]">No Receipts Submitted Yet</h4>
              <p className="text-xs text-gray-500 max-w-md mx-auto mt-1 leading-relaxed">Once they upload proof of payment, it will appear here for verification.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="p-4 sm:p-5 bg-white rounded-2xl border border-gray-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 block tracking-wider">Latest Receipt Submission</span>
                  <span className="text-xs text-gray-500">Submitted {new Date(latestReceipt.createdAt).toLocaleString()}</span>
                </div>
                {latestReceipt.status === 'PENDING' ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-amber-700 animate-pulse" /><span>Awaiting Organizer Verification</span></span>
                ) : latestReceipt.status === 'SETTLED' ? (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1.5"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /><span>Verified &amp; Payment Settled</span></span>
                ) : (
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200 flex items-center gap-1.5"><XCircle className="w-3.5 h-3.5 text-red-600" /><span>Rejected</span></span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-[#FAF7F5] rounded-xl border border-[#E8DDD7]">
                  <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wider">Claimed Transaction Reference</span>
                  <span className="font-mono font-bold text-sm text-[#2D1F23] block mt-0.5 select-all">{latestReceipt.transactionReference}</span>
                </div>
                <div className="p-3 bg-[#FAF7F5] rounded-xl border border-[#E8DDD7]">
                  <span className="text-[10px] text-gray-400 block font-bold uppercase tracking-wider">Amount &amp; Payment Method</span>
                  <span className="font-bold text-sm text-[#63474D] block mt-0.5">{Number(receiptAmount).toLocaleString()} ETB</span>
                  <span className="text-[10px] text-gray-500 capitalize">Method: {latestReceipt.paymentMethod || 'Manual transfer'}</span>
                </div>
              </div>

              {latestReceipt.notes && (
                <div className="p-3 bg-gray-50 rounded-xl text-xs space-y-0.5">
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Exhibitor Notes</span>
                  <p className="text-gray-700 italic">"{latestReceipt.notes}"</p>
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Receipt Document</span>
                  <a href={receiptDocUrl} target="_blank" rel="noreferrer" className="text-[#63474D] hover:underline flex items-center gap-1 font-semibold text-xs">
                    <ExternalLink className="w-3.5 h-3.5" /><span>Open Document in New Tab</span>
                  </a>
                </div>
                {isPdf ? (
                  <div className="p-4 bg-gray-50 border border-gray-200 rounded-2xl flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-red-100 text-red-700 rounded-xl"><FileText className="w-6 h-6" /></div>
                      <div><strong className="text-xs text-gray-900 block font-bold">Payment Receipt (PDF Document)</strong><span className="text-[11px] text-gray-500">Click to view receipt in a secure browser tab</span></div>
                    </div>
                    <a href={receiptDocUrl} target="_blank" rel="noreferrer" className="px-3.5 py-2 rounded-xl bg-white border border-gray-200 text-xs font-bold text-gray-800 shadow-xs flex items-center gap-1.5 shrink-0">
                      <ExternalLink className="w-3.5 h-3.5" /><span>View PDF</span>
                    </a>
                  </div>
                ) : (
                  <div className="p-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl flex justify-center items-center overflow-hidden">
                    <a href={receiptDocUrl} target="_blank" rel="noreferrer" className="cursor-zoom-in">
                      <img src={receiptDocUrl} alt={`Receipt from ${vendor.businessName}`} className="max-h-72 w-auto object-contain rounded-xl shadow-xs" />
                    </a>
                  </div>
                )}
              </div>

              {latestReceipt.status === 'SETTLED' && (
                <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-2.5 text-emerald-900 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Payment verified and booth confirmed.</strong>
                    <p className="text-emerald-800">{latestReceipt.verifiedAt ? `Verified on ${new Date(latestReceipt.verifiedAt).toLocaleString()}.` : 'Verified by event organizer.'}{latestReceipt.notes && ` Reviewer note: "${latestReceipt.notes}"`}</p>
                  </div>
                </div>
              )}

              {latestReceipt.status === 'FAILED' && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-2.5 text-red-900 text-xs">
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Receipt was rejected.</strong>
                    <p className="text-red-800">Reason provided to exhibitor: "{receiptFailure || 'No reason specified'}"</p>
                  </div>
                </div>
              )}

              {latestReceipt.status === 'PENDING' && (
                <ReceiptVerifyRejectBox
                  latestReceipt={latestReceipt}
                  receiptAmount={receiptAmount}
                  confirmedCleared={props.confirmedCleared}
                  setConfirmedCleared={props.setConfirmedCleared}
                  verifyNotes={props.verifyNotes}
                  setVerifyNotes={props.setVerifyNotes}
                  isVerifyingReceipt={props.isVerifyingReceipt}
                  isRejectMode={props.isRejectMode}
                  setIsRejectMode={props.setIsRejectMode}
                  receiptRejectionReason={props.receiptRejectionReason}
                  setReceiptRejectionReason={props.setReceiptRejectionReason}
                  isRejectingReceipt={props.isRejectingReceipt}
                  onVerify={props.onVerify}
                  onReject={props.onReject}
                />
              )}
            </div>

            <VendorReceiptHistory receipts={receipts} vendor={vendor} />
          </div>
        )}

        <div className="pt-3 border-t border-gray-100 flex items-center justify-end">
          <button type="button" onClick={onClose} disabled={isVerifyingReceipt || isRejectingReceipt} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Close Desk</button>
        </div>
      </div>
    </div>
  );
};
