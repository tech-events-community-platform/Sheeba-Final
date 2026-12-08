import React from 'react';
import { AlertCircle, CheckCircle2, DollarSign, Plus, X } from 'lucide-react';
import type { IManualVendorPayload } from '../../../types/exhibitor';
import { formatPhoneInput } from '../../../utils/phone';
import { Button } from '../../ui/Button';
import { VendorLogoField } from './VendorLogoField';

interface AddManualVendorModalProps {
  isOpen: boolean;
  isSubmitting: boolean;
  error: string | null;
  manualForm: IManualVendorPayload;
  setManualForm: React.Dispatch<React.SetStateAction<IManualVendorPayload>>;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const AddManualVendorModal: React.FC<AddManualVendorModalProps> = ({
  isOpen, isSubmitting, error, manualForm, setManualForm, onClose, onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={() => !isSubmitting && onClose()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />

      <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in">
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">Vendor Roster</span>
            <h3 className="font-serif font-bold text-xl text-[#2D1F23]">Add Vendor Manually</h3>
            <p className="text-xs text-gray-500">Add an existing exhibitor or a sponsor with booth allocation (no Sheeba platform fee).</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-black rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0" /><span>{error}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <VendorLogoField logoUrl={manualForm.logoUrl} onChangeUrl={(logoUrl) => setManualForm((prev) => ({ ...prev, logoUrl }))} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Business Name *</label>
              <input type="text" required placeholder="e.g. Acme Innovations" value={manualForm.businessName} onChange={(e) => setManualForm({ ...manualForm, businessName: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Category</label>
              <input type="text" placeholder="e.g. Hardware, EdTech, SaaS" value={manualForm.category || ''} onChange={(e) => setManualForm({ ...manualForm, category: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Contact Person Name *</label>
              <input type="text" required placeholder="e.g. Helen Tadesse" value={manualForm.contactName} onChange={(e) => setManualForm({ ...manualForm, contactName: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Contact Email *</label>
              <input type="email" required placeholder="e.g. contact@acme.et" value={manualForm.contactEmail} onChange={(e) => setManualForm({ ...manualForm, contactEmail: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Phone Number</label>
              <input type="tel" maxLength={10} placeholder="0912345678" value={manualForm.contactPhone || ''} onChange={(e) => setManualForm({ ...manualForm, contactPhone: formatPhoneInput(e.target.value) })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Space (m²) *</label>
              <input type="number" min={0.5} step={0.5} required value={manualForm.spaceSqm} onChange={(e) => setManualForm({ ...manualForm, spaceSqm: Number(e.target.value) })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Booth Number</label>
              <input type="text" placeholder="e.g. B-04" value={manualForm.boothNumber || ''} onChange={(e) => setManualForm({ ...manualForm, boothNumber: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Exhibitor Fee Type *</label>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => setManualForm({ ...manualForm, isPaid: true })} className={`p-3 rounded-2xl border text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-2 ${manualForm.isPaid !== false ? 'border-[#63474D] bg-[#63474D]/10 text-[#63474D] ring-2 ring-[#63474D]/20' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                <DollarSign className="w-4 h-4" /><span>Paid Exhibitor</span>
              </button>
              <button type="button" onClick={() => setManualForm({ ...manualForm, isPaid: false })} className={`p-3 rounded-2xl border text-xs font-bold cursor-pointer transition-all flex items-center justify-center gap-2 ${manualForm.isPaid === false ? 'border-emerald-600 bg-emerald-50 text-emerald-800 ring-2 ring-emerald-500/20' : 'border-gray-200 text-gray-500 hover:bg-gray-50'}`}>
                <CheckCircle2 className="w-4 h-4" /><span>Unpaid / Complimentary</span>
              </button>
            </div>
            {manualForm.isPaid === false && (
              <p className="text-[11px] text-emerald-700 bg-emerald-50/70 border border-emerald-200 p-2.5 rounded-xl mt-2 leading-relaxed">
                ✨ <strong>Complimentary Exhibitor:</strong> All pricing and payment collection will be completely omitted for this exhibitor.
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Source Type *</label>
            <div className="grid grid-cols-2 gap-2.5">
              <label className={`p-3 rounded-2xl border text-xs font-semibold cursor-pointer flex items-center gap-2 ${manualForm.source === 'manual' ? 'border-[#63474D] bg-[#63474D]/10 text-[#63474D]' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                <input type="radio" name="vendor_source" checked={manualForm.source === 'manual'} onChange={() => setManualForm({ ...manualForm, source: 'manual' })} className="sr-only" />
                <span>Added Manually (Direct)</span>
              </label>
              <label className={`p-3 rounded-2xl border text-xs font-semibold cursor-pointer flex items-center gap-2 ${manualForm.source === 'sponsorship' ? 'border-purple-600 bg-purple-50 text-purple-800' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                <input type="radio" name="vendor_source" checked={manualForm.source === 'sponsorship'} onChange={() => setManualForm({ ...manualForm, source: 'sponsorship' })} className="sr-only" />
                <span>Via Sponsorship Package</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Showcase Description</label>
            <textarea rows={2} placeholder="What will they be demonstrating or selling at their booth?" value={manualForm.showcaseDescription || ''} onChange={(e) => setManualForm({ ...manualForm, showcaseDescription: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] resize-none" />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Special Requirements</label>
            <textarea rows={2} placeholder="Any power, equipment, or booth location requirements..." value={manualForm.specialRequirements || ''} onChange={(e) => setManualForm({ ...manualForm, specialRequirements: e.target.value })} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] resize-none" />
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button type="button" onClick={onClose} disabled={isSubmitting} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
            <Button type="submit" isLoading={isSubmitting} variant="primary" size="sm" icon={<Plus className="w-4 h-4" />}>Add to Roster</Button>
          </div>
        </form>
      </div>
    </div>
  );
};
