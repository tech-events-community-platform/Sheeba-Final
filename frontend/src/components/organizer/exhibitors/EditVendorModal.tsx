import React from 'react';
import { Check, CheckCircle2, DollarSign, X } from 'lucide-react';
import type { IEventVendor, IExhibitorCall } from '../../../types/exhibitor';
import { Button } from '../../ui/Button';
import { VendorLogoField } from './VendorLogoField';

interface EditVendorModalProps {
  vendor: IEventVendor | null;
  setVendor: React.Dispatch<React.SetStateAction<IEventVendor | null>>;
  call: IExhibitorCall | null;
  isPaid: boolean;
  isUpdating: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const EditVendorModal: React.FC<EditVendorModalProps> = ({
  vendor, setVendor, call, isPaid, isUpdating, onSubmit,
}) => {
  if (!vendor) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={() => !isUpdating && setVendor(null)} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />

      <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in">
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">Edit Vendor</span>
            <h3 className="font-serif font-bold text-xl text-[#2D1F23]">{vendor.businessName}</h3>
          </div>
          <button type="button" onClick={() => setVendor(null)} className="p-1.5 text-gray-400 hover:text-black rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <VendorLogoField
            logoUrl={vendor.logoUrl || (vendor as any).logo_url}
            uploadedText="Logo saved to Cloudinary"
            allowChangeButton
            onChangeUrl={(url) => setVendor((prev) => (prev ? ({ ...prev, logoUrl: url, logo_url: url } as any) : null))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Business Name</label>
              <input type="text" value={vendor.businessName} onChange={(e) => setVendor({ ...vendor, businessName: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Category</label>
              <input type="text" value={vendor.category || ''} onChange={(e) => setVendor({ ...vendor, category: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Booth Number</label>
              <input type="text" value={vendor.boothNumber || ''} placeholder="e.g. A-12" onChange={(e) => setVendor({ ...vendor, boothNumber: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Allocated Space (m²)</label>
              <input type="number" min={0.5} step={0.5} value={vendor.spaceSqm} onChange={(e) => setVendor({ ...vendor, spaceSqm: Number(e.target.value) })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Exhibitor Fee Type *</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => setVendor({ ...vendor, isPaid: true })} className={`p-3 rounded-2xl border text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-2 ${vendor.isPaid !== false ? 'border-[#63474D] bg-[#63474D]/10 text-[#63474D] ring-2 ring-[#63474D]/20' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                <DollarSign className="w-4 h-4" /><span>Paid Exhibitor</span>
              </button>
              <button type="button" onClick={() => setVendor({ ...vendor, isPaid: false })} className={`p-3 rounded-2xl border text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-2 ${vendor.isPaid === false ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                <CheckCircle2 className="w-4 h-4" /><span>Unpaid / Complimentary</span>
              </button>
            </div>
          </div>

          {vendor.isPaid !== false && isPaid ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1">Base Rate per m² (ETB)</label>
                <input type="number" min={0} step={50} value={vendor.organizerPricePerSqm ?? (call?.pricePerSqm || 0)} onChange={(e) => setVendor({ ...vendor, organizerPricePerSqm: Number(e.target.value) })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
                <p className="text-[10px] text-gray-400 mt-1">
                  Exhibitor pays: {Math.round((vendor.organizerPricePerSqm ?? (call?.pricePerSqm || 0)) * (1 + (vendor.sheebaCutPercent || call?.sheebaCutPercent || 30) / 100)).toLocaleString()} ETB/m² (+30% fee)
                </p>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1">Payment Status</label>
                <select value={vendor.paymentStatus || 'unpaid'} onChange={(e) => setVendor({ ...vendor, paymentStatus: e.target.value as any })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]">
                  <option value="unpaid">Unpaid (Awaiting Payment)</option>
                  <option value="paid">Paid (Confirmed / Settled)</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl text-xs text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Complimentary Exhibitor: No payment is charged to or collected from this vendor.</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Status</label>
            <select value={vendor.status} onChange={(e) => setVendor({ ...vendor, status: e.target.value as any })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]">
              <option value="pending">Pending Review (Awaiting Organizer Decision)</option>
              <option value="accepted_awaiting_payment">Accepted - Awaiting Payment</option>
              <option value="confirmed" disabled={vendor.source === 'applied' && vendor.status === 'pending'}>Confirmed (Paid / Approved)</option>
              <option value="rejected">Rejected</option>
              <option value="cancelled">Cancelled</option>
            </select>
            {vendor.source === 'applied' && vendor.status === 'pending' && (
              <p className="text-[10px] text-amber-700 mt-1">* Applications submitted via Sheeba cannot be marked confirmed directly without payment. Accept them first so they can pay.</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Showcase Description</label>
            <textarea rows={2} value={vendor.showcaseDescription || ''} onChange={(e) => setVendor({ ...vendor, showcaseDescription: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] resize-none" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Special Requirements</label>
            <textarea rows={2} placeholder="e.g. 220V power, corner booth, high-traffic aisle" value={vendor.specialRequirements || ''} onChange={(e) => setVendor({ ...vendor, specialRequirements: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] resize-none" />
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button type="button" onClick={() => setVendor(null)} disabled={isUpdating} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
            <Button type="submit" isLoading={isUpdating} variant="primary" size="sm" icon={<Check className="w-4 h-4" />}>Save Changes</Button>
          </div>
        </form>
      </div>
    </div>
  );
};
