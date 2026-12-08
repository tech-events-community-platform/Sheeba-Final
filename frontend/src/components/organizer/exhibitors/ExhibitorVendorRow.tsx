import React from 'react';
import { AlertCircle, Check, Edit2, Eye, ShieldCheck, Store, Trash2, X } from 'lucide-react';
import type { IEventVendor } from '../../../types/exhibitor';
import { VendorSourceBadge, VendorStatusBadge } from './exhibitorBadges';

interface ExhibitorVendorRowProps {
  vendor: IEventVendor;
  isPaid: boolean;
  acceptingVendorId: string | null;
  isSubmittingDecision: boolean;
  onReview: (v: IEventVendor) => void;
  onOpenReceipt: (v: IEventVendor) => void;
  onDeal: (v: IEventVendor) => void;
  onReject: (v: IEventVendor) => void;
  onEdit: (v: IEventVendor) => void;
  onDelete: (v: IEventVendor) => void;
}

export const ExhibitorVendorRow: React.FC<ExhibitorVendorRowProps> = ({
  vendor, isPaid, acceptingVendorId, isSubmittingDecision,
  onReview, onOpenReceipt, onDeal, onReject, onEdit, onDelete,
}) => {
  const logo = vendor.logoUrl || (vendor as any).logo_url;

  return (
    <tr className="hover:bg-gray-50/70 transition-colors">
      <td className="py-3.5 px-4 w-14">
        {logo && (
          <img
            src={logo}
            alt={vendor.businessName}
            className="w-9 h-9 rounded-xl object-cover border border-gray-200 bg-white shadow-2xs"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
              e.currentTarget.nextElementSibling?.classList.remove('hidden');
            }}
          />
        )}
        <div className={`w-9 h-9 rounded-xl bg-[#FAF7F5] border border-gray-200 flex items-center justify-center text-[#63474D] font-bold text-xs uppercase shadow-2xs ${logo ? 'hidden' : ''}`}>
          {vendor.businessName ? vendor.businessName.charAt(0) : <Store className="w-4 h-4 text-gray-400" />}
        </div>
      </td>
      <td className="py-3.5 px-4">
        <button type="button" onClick={() => onReview(vendor)} className="font-bold text-[#2D1F23] hover:text-[#63474D] hover:underline text-left block text-xs cursor-pointer">
          {vendor.businessName}
        </button>
        <span className="text-[11px] text-gray-400 block">{vendor.contactName} • {vendor.contactEmail}</span>
        {vendor.contactPhone && <span className="text-[10px] text-gray-400 block">{vendor.contactPhone}</span>}
      </td>
      <td className="py-3.5 px-4 text-gray-600">{vendor.category || '—'}</td>
      <td className="py-3.5 px-4 font-semibold text-[#2D1F23]">{vendor.spaceSqm} m²</td>
      <td className="py-3.5 px-4">
        {vendor.isPaid === false || !isPaid || vendor.pricingMode === 'free' ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold bg-gray-100 text-gray-700">Complimentary</span>
        ) : (
          <div className="space-y-0.5">
            <span className="font-semibold text-[#2D1F23] block">{Number(vendor.totalFinalAmount) > 0 ? `${Number(vendor.totalFinalAmount).toLocaleString()} ETB` : '—'}</span>
            <span className={`inline-block px-1.5 py-0.2 rounded text-[9px] font-bold capitalize ${vendor.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
              {vendor.paymentStatus || 'unpaid'}
            </span>
          </div>
        )}
      </td>
      <td className="py-3.5 px-4">
        {vendor.specialRequirements?.trim() ? (
          <button type="button" onClick={() => onReview(vendor)} className="px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 flex items-center gap-1 hover:bg-amber-100 cursor-pointer max-w-[130px]" title={vendor.specialRequirements}>
            <AlertCircle className="w-3 h-3 text-amber-600 shrink-0" />
            <span className="truncate">{vendor.specialRequirements}</span>
          </button>
        ) : (
          <span className="text-gray-400 italic text-[11px]">None</span>
        )}
      </td>
      <td className="py-3.5 px-4">
        {vendor.boothNumber ? <span className="px-2 py-0.5 rounded-lg bg-gray-100 font-mono text-[11px] font-bold text-gray-700">{vendor.boothNumber}</span> : <span className="text-gray-400 italic">Unassigned</span>}
      </td>
      <td className="py-3.5 px-4"><VendorSourceBadge source={vendor.source} /></td>
      <td className="py-3.5 px-4"><VendorStatusBadge status={vendor.status} /></td>
      <td className="py-3.5 px-4 text-right">
        <div className="flex items-center justify-end gap-1.5">
          <button type="button" onClick={() => onReview(vendor)} className="px-2.5 py-1 text-xs font-semibold text-[#63474D] bg-[#FAF7F5] hover:bg-[#63474D] hover:text-white border border-[#E8DDD7] rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs shrink-0">
            <Eye className="w-3.5 h-3.5" /><span>View Application</span>
          </button>
          {(vendor.status === 'accepted_awaiting_payment' || vendor.status === 'confirmed' || vendor.latestReceipt) && (
            <button type="button" onClick={() => onOpenReceipt(vendor)} className={`p-1.5 rounded-xl transition-colors cursor-pointer ${vendor.latestReceipt?.status === 'PENDING' ? 'text-amber-600 bg-amber-50 hover:bg-amber-100 ring-1 ring-amber-300' : 'text-gray-400 hover:text-indigo-600 hover:bg-indigo-50'}`}>
              <ShieldCheck className="w-3.5 h-3.5" />
            </button>
          )}
          {vendor.status === 'pending' && (
            <>
              <button type="button" onClick={() => onDeal(vendor)} disabled={acceptingVendorId === vendor.id || isSubmittingDecision} className="px-2.5 py-1 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition-all cursor-pointer flex items-center gap-1 shadow-2xs">
                {acceptingVendorId === vendor.id ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" /> : <><Check className="w-3.5 h-3.5" /><span>Deal</span></>}
              </button>
              <button type="button" onClick={() => onReject(vendor)} disabled={acceptingVendorId === vendor.id || isSubmittingDecision} className="px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50 border border-red-200 rounded-xl transition-all cursor-pointer flex items-center gap-1">
                <X className="w-3.5 h-3.5" /><span>Reject</span>
              </button>
            </>
          )}
          {(vendor.status === 'rejected' || vendor.status === 'cancelled') && (
            <button type="button" onClick={() => onDeal(vendor)} disabled={acceptingVendorId === vendor.id || isSubmittingDecision} className="px-2.5 py-1 text-xs font-bold text-emerald-700 hover:bg-emerald-50 border border-emerald-300 rounded-xl transition-all cursor-pointer flex items-center gap-1">
              <Check className="w-3.5 h-3.5" /><span>Deal</span>
            </button>
          )}
          <button type="button" onClick={() => onEdit(vendor)} className="p-1.5 text-gray-400 hover:text-[#63474D] hover:bg-gray-100 rounded-xl transition-colors cursor-pointer"><Edit2 className="w-3.5 h-3.5" /></button>
          <button type="button" onClick={() => onDelete(vendor)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      </td>
    </tr>
  );
};
