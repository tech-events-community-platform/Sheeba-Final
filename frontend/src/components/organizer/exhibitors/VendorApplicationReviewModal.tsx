import React from 'react';
import {
  AlertCircle, Check, CheckCircle2, Clock, CreditCard, DollarSign, ExternalLink, Layers, Mail, Phone, ShieldCheck, Store, User, X, XCircle,
} from 'lucide-react';
import type { IEventVendor } from '../../../types/exhibitor';
import type { RegistrationQuestion } from '../../../types/event';
import { Button } from '../../ui/Button';
import { VendorSourceBadge } from './exhibitorBadges';
import { VendorQuestionAnswersList } from './VendorQuestionAnswersList';

interface VendorApplicationReviewModalProps {
  vendor: IEventVendor | null;
  isPaid: boolean;
  customQuestions: RegistrationQuestion[];
  acceptingVendorId: string | null;
  isSubmittingDecision: boolean;
  onClose: () => void;
  onOpenReceiptReview: (vendor: IEventVendor) => void;
  onReject: (vendor: IEventVendor) => void;
  onConfirmDeal: (vendor: IEventVendor) => void;
}

export const VendorApplicationReviewModal: React.FC<VendorApplicationReviewModalProps> = ({
  vendor, isPaid, customQuestions, acceptingVendorId, isSubmittingDecision,
  onClose, onOpenReceiptReview, onReject, onConfirmDeal,
}) => {
  if (!vendor) return null;
  const logo = vendor.logoUrl || (vendor as any).logo_url;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={() => !isSubmittingDecision && !acceptingVendorId && onClose()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />

      <div className="relative bg-white rounded-3xl max-w-xl w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in max-h-[90vh] overflow-y-auto">
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div className="flex items-start gap-3.5">
            {logo && (
              <img
                src={logo}
                alt={vendor.businessName}
                className="w-14 h-14 rounded-2xl object-cover border border-gray-200 shrink-0 bg-white shadow-2xs"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                  e.currentTarget.nextElementSibling?.classList.remove('hidden');
                }}
              />
            )}
            <div className={`w-14 h-14 rounded-2xl bg-[#FAF7F5] border border-gray-200 flex items-center justify-center text-[#63474D] font-bold text-xl uppercase shrink-0 shadow-2xs ${logo ? 'hidden' : ''}`}>
              {vendor.businessName ? vendor.businessName.charAt(0) : <Store className="w-6 h-6 text-gray-400" />}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">Exhibitor Application Review</span>
                <VendorSourceBadge source={vendor.source} />
              </div>
              <h3 className="font-serif font-bold text-2xl text-[#2D1F23]">{vendor.businessName}</h3>
              {vendor.category && (
                <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-[#FAF7F5] text-gray-600 text-[11px] font-medium border border-[#E8DDD7]">{vendor.category}</span>
              )}
            </div>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-black rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        {vendor.status === 'pending' && (
          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start gap-3 text-amber-900 text-xs">
            <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-sm">Pending Organizer Review</strong>
              <p className="text-amber-800 leading-relaxed">This application has been submitted by the exhibitor and is awaiting your decision. It is <strong>not approved and not paid</strong>.</p>
            </div>
          </div>
        )}
        {vendor.status === 'accepted_awaiting_payment' && (
          <div className="p-3.5 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-start gap-3 text-indigo-900 text-xs">
            <CreditCard className="w-5 h-5 text-indigo-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-sm">Accepted — Awaiting Payment</strong>
              <p className="text-indigo-800 leading-relaxed">Booth space ({vendor.spaceSqm} m²) is committed. Status moves to Confirmed once paid.</p>
            </div>
          </div>
        )}
        {vendor.status === 'confirmed' && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3 text-emerald-900 text-xs">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-sm">Confirmed Exhibitor</strong>
              <p className="text-emerald-800 leading-relaxed">This exhibitor is confirmed, payment is completed, and they are listed on the public event page.</p>
            </div>
          </div>
        )}
        {vendor.status === 'rejected' && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-900 text-xs">
            <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-sm">Application Rejected</strong>
              <p className="text-red-800 leading-relaxed">
                This application was declined. Reserved space was released.
                {vendor.rejectionReason && <span className="block mt-1 font-medium italic">Reason: "{vendor.rejectionReason}"</span>}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] space-y-1">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] font-bold uppercase tracking-wider"><User className="w-3.5 h-3.5 text-[#63474D]" /><span>Contact Representative</span></div>
            <strong className="text-xs text-[#2D1F23] block font-bold">{vendor.contactName}</strong>
            <a href={`mailto:${vendor.contactEmail}`} className="text-xs text-[#63474D] hover:underline flex items-center gap-1"><Mail className="w-3 h-3 text-gray-400" /><span>{vendor.contactEmail}</span></a>
            {vendor.contactPhone && <a href={`tel:${vendor.contactPhone}`} className="text-xs text-gray-600 hover:text-black flex items-center gap-1 pt-0.5"><Phone className="w-3 h-3 text-gray-400" /><span>{vendor.contactPhone}</span></a>}
          </div>
          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] space-y-1">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] font-bold uppercase tracking-wider"><Layers className="w-3.5 h-3.5 text-[#63474D]" /><span>Requested Space &amp; Booth</span></div>
            <div className="flex items-baseline gap-2"><strong className="text-lg text-[#2D1F23] font-bold">{vendor.spaceSqm} m²</strong><span className="text-[11px] text-gray-500">floor space</span></div>
            <div className="text-xs text-gray-600 pt-0.5 flex items-center gap-1.5">
              <span className="text-gray-400">Assigned Booth:</span>
              {vendor.boothNumber ? <span className="px-2 py-0.5 bg-white border border-gray-200 rounded font-mono font-bold text-gray-800">{vendor.boothNumber}</span> : <span className="italic text-gray-400">Not assigned yet</span>}
            </div>
          </div>
        </div>

        {vendor.isPaid !== false && isPaid && vendor.pricingMode !== 'free' && (
          <div className="p-4 bg-white rounded-2xl border border-gray-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-gray-500 text-[10px] font-bold uppercase tracking-wider"><DollarSign className="w-3.5 h-3.5 text-[#63474D]" /><span>Pricing &amp; Payment Status</span></div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${vendor.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                Payment: {vendor.paymentStatus || 'unpaid'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-gray-100 text-xs">
              <div><span className="text-[10px] text-gray-400 block">Organizer Amount</span><strong className="text-[#2D1F23] font-bold block">{Number(vendor.totalOrganizerAmount || 0).toLocaleString()} ETB</strong></div>
              <div><span className="text-[10px] text-gray-400 block">Sheeba Cut ({vendor.sheebaCutPercent || 30}%)</span><strong className="text-gray-600 font-bold block">{Number(vendor.totalCutAmount || 0).toLocaleString()} ETB</strong></div>
              <div><span className="text-[10px] text-gray-400 block">Total Final Price</span><strong className="text-[#63474D] font-bold text-sm block">{Number(vendor.totalFinalAmount || 0).toLocaleString()} ETB</strong></div>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-gray-500 block">Showcase &amp; Product Pitch</label>
          <div className="p-3.5 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] text-xs text-[#2D1F23] leading-relaxed whitespace-pre-wrap">
            {vendor.showcaseDescription || <span className="italic text-gray-400">No showcase description provided.</span>}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-amber-600" /><span>Special Requirements (Power, Rigging, Proximity, etc.)</span>
          </label>
          <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${vendor.specialRequirements?.trim() ? 'bg-amber-50/80 border border-amber-200 text-amber-950 font-medium whitespace-pre-wrap' : 'bg-[#FAF7F5] border border-[#E8DDD7] text-gray-400 italic'}`}>
            {vendor.specialRequirements?.trim() ? vendor.specialRequirements : 'None specified'}
          </div>
        </div>

        <VendorQuestionAnswersList vendor={vendor} customQuestions={customQuestions} />

        {vendor.websiteUrl && (
          <div className="pt-1 text-xs">
            <a href={vendor.websiteUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[#63474D] hover:underline font-semibold">
              <ExternalLink className="w-3 h-3" /><span>Visit Company Website</span>
            </a>
          </div>
        )}

        {vendor.isPaid !== false && isPaid && vendor.pricingMode !== 'free' && (vendor.status === 'accepted_awaiting_payment' || vendor.status === 'confirmed' || vendor.latestReceipt) && (
          <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-200 space-y-2">
            <div className="flex items-center justify-between text-indigo-950 font-bold text-xs">
              <div className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-indigo-700" /><span>{vendor.status === 'confirmed' ? 'Verified Payment & Receipt' : 'Payment Receipt Review Desk'}</span></div>
              {vendor.latestReceipt?.status === 'PENDING' && <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-900 border border-amber-300 animate-pulse">Receipt Awaiting Verification</span>}
              {(vendor.latestReceipt?.status === 'SETTLED' || vendor.status === 'confirmed') && <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300">Payment Settled</span>}
            </div>
            <button type="button" onClick={() => { onClose(); onOpenReceiptReview(vendor); }} className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" /><span>{vendor.status === 'confirmed' ? 'View Uploaded Receipt' : 'Open Receipt Verification Desk'}</span>
            </button>
          </div>
        )}

        <div className="pt-4 border-t border-gray-100 flex items-center justify-between gap-3">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Close</button>
          {vendor.status === 'pending' && (
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => onReject(vendor)} disabled={acceptingVendorId === vendor.id || isSubmittingDecision} className="px-3.5 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold cursor-pointer flex items-center gap-1.5">
                <X className="w-3.5 h-3.5" /><span>Reject Application</span>
              </button>
              <Button type="button" variant="primary" size="sm" onClick={() => onConfirmDeal(vendor)} isLoading={acceptingVendorId === vendor.id} icon={<Check className="w-4 h-4" />}>
                Deal With Exhibitor
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
