import React from 'react';
import { DollarSign, Edit2, HelpCircle, Sparkles, Check } from 'lucide-react';
import type { ExhibitorPricingMode, IExhibitorPaymentConfig } from '../../../types/exhibitor';
import type { RegistrationQuestion } from '../../../types/event';
import { Button } from '../../ui/Button';
import { ExhibitorPaymentConfigSection } from './ExhibitorPaymentConfigSection';

interface ExhibitorCallConfigFormProps {
  isPaid: boolean;
  setIsPaid: (v: boolean) => void;
  callStatus: 'draft' | 'open' | 'closed';
  setCallStatus: (v: 'draft' | 'open' | 'closed') => void;
  pricingMode: ExhibitorPricingMode;
  setPricingMode: (v: ExhibitorPricingMode) => void;
  totalSpaceSqm: number;
  setTotalSpaceSqm: (v: number) => void;
  pricePerSqm: number;
  setPricePerSqm: (v: number) => void;
  fixedFee: number;
  setFixedFee: (v: number) => void;
  sheebaCutPercent: number;
  maxExhibitors: number;
  setMaxExhibitors: (v: number) => void;
  description: string;
  setDescription: (v: string) => void;
  specifications: string;
  setSpecifications: (v: string) => void;
  applicationDeadline: string;
  setApplicationDeadline: (v: string) => void;
  hasBoothNumbers: boolean;
  setHasBoothNumbers: (v: boolean) => void;
  hasVendorCheckin: boolean;
  setHasVendorCheckin: (v: boolean) => void;
  customQuestions: RegistrationQuestion[];
  paymentConfig: IExhibitorPaymentConfig;
  setPaymentConfig: React.Dispatch<React.SetStateAction<IExhibitorPaymentConfig>>;
  isSavingCall: boolean;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onOpenQuestionsModal: () => void;
}

export const ExhibitorCallConfigForm: React.FC<ExhibitorCallConfigFormProps> = (props) => {
  const {
    isPaid, setIsPaid, callStatus, setCallStatus, pricingMode, setPricingMode,
    totalSpaceSqm, setTotalSpaceSqm, pricePerSqm, setPricePerSqm, fixedFee, setFixedFee,
    sheebaCutPercent, maxExhibitors, setMaxExhibitors, description, setDescription,
    specifications, setSpecifications, applicationDeadline, setApplicationDeadline,
    hasBoothNumbers, setHasBoothNumbers, hasVendorCheckin, setHasVendorCheckin,
    customQuestions, paymentConfig, setPaymentConfig, isSavingCall, onCancel, onSubmit, onOpenQuestionsModal,
  } = props;

  const cutPerSqm = pricePerSqm * (sheebaCutPercent / 100);
  const cutFixed = fixedFee * (sheebaCutPercent / 100);

  return (
    <form onSubmit={onSubmit} className="space-y-6 animate-fade-in pt-2">
      <div className="bg-[#FAF7F5] border border-[#E8DDD7] p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <label className="block text-xs font-bold text-[#2D1F23]">Exhibitor Fee Type *</label>
          <p className="text-[11px] text-gray-500">
            {isPaid ? 'Paid Exhibition: Exhibitors pay for their booth space. Pricing and payment collection are enabled.' : 'Unpaid / Free Exhibition: Booth space is complimentary.'}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-white border border-[#E8DDD7] rounded-xl shrink-0">
          <button type="button" onClick={() => setIsPaid(true)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${isPaid ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-600'}`}>
            <DollarSign className="w-3.5 h-3.5" /><span>Paid Exhibitor</span>
          </button>
          <button type="button" onClick={() => setIsPaid(false)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${!isPaid ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-600'}`}>
            <Sparkles className="w-3.5 h-3.5" /><span>Unpaid / Free</span>
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${isPaid ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Call Status *</label>
          <select value={callStatus} onChange={(e) => setCallStatus(e.target.value as any)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs font-semibold text-[#2D1F23]">
            <option value="draft">Draft (Hidden from exhibitors)</option>
            <option value="open">Open (Publicly open to applications)</option>
            <option value="closed">Closed (No new applications accepted)</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Total Space Available (m²) *</label>
          <input type="number" min={0} step="0.5" required value={totalSpaceSqm} onChange={(e) => setTotalSpaceSqm(Number(e.target.value))} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
        </div>
        {isPaid && (
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Pricing Mode *</label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl">
              <button type="button" onClick={() => setPricingMode('per_sqm')} className={`py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${pricingMode === 'per_sqm' ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-600'}`}>Per m²</button>
              <button type="button" onClick={() => setPricingMode('fixed')} className={`py-1.5 px-2 rounded-lg text-xs font-bold cursor-pointer ${pricingMode === 'fixed' ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-600'}`}>Fixed Fee</button>
            </div>
          </div>
        )}
      </div>

      {!isPaid ? (
        <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl flex items-center gap-3">
          <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl shrink-0"><Sparkles className="w-5 h-5" /></div>
          <div>
            <h5 className="text-xs font-bold text-emerald-950">Free / Complimentary Exhibition Active</h5>
            <p className="text-[11px] text-emerald-800">Booth spaces are free of charge. Pricing and bank accounts are disabled.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">{pricingMode === 'per_sqm' ? 'Organizer Price per m² (ETB) *' : 'Organizer Flat Exhibitor Fee (ETB) *'}</label>
              <input type="number" min={0} step={pricingMode === 'per_sqm' ? 10 : 100} required value={pricingMode === 'per_sqm' ? pricePerSqm : fixedFee} onChange={(e) => (pricingMode === 'per_sqm' ? setPricePerSqm(Number(e.target.value)) : setFixedFee(Number(e.target.value)))} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Maximum Exhibitors Wanted</label>
              <input type="number" min={1} value={maxExhibitors} onChange={(e) => setMaxExhibitors(Number(e.target.value))} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
            </div>
          </div>
          <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-2xl space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
              <DollarSign className="w-4 h-4 text-emerald-700" />
              <span>{pricingMode === 'per_sqm' ? 'Per-m² Pricing Breakdown' : 'Fixed Fee Pricing Breakdown'} (with Sheeba 30% Platform Cut)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-emerald-800">
              <div><span className="text-[10px] uppercase font-bold block">Organizer Receives</span><strong className="text-sm">{(pricingMode === 'per_sqm' ? pricePerSqm : fixedFee).toLocaleString()} ETB</strong></div>
              <div><span className="text-[10px] uppercase font-bold block">Sheeba Cut (+30%)</span><strong className="text-sm">{Math.round(pricingMode === 'per_sqm' ? cutPerSqm : cutFixed).toLocaleString()} ETB</strong></div>
              <div><span className="text-[10px] uppercase font-bold block">Exhibitor Pays (Final)</span><strong className="text-sm text-emerald-950 font-serif">{Math.round(pricingMode === 'per_sqm' ? pricePerSqm + cutPerSqm : fixedFee + cutFixed).toLocaleString()} ETB</strong></div>
            </div>
          </div>
        </>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Application Deadline (Optional)</label>
          <input type="date" value={applicationDeadline} onChange={(e) => setApplicationDeadline(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23]" />
        </div>
        <div className="flex items-end gap-4 pt-1">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#2D1F23] cursor-pointer">
            <input type="checkbox" checked={hasBoothNumbers} onChange={(e) => setHasBoothNumbers(e.target.checked)} className="w-4 h-4 rounded text-[#63474D]" /><span>Enable Booth Numbering</span>
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#2D1F23] cursor-pointer">
            <input type="checkbox" checked={hasVendorCheckin} onChange={(e) => setHasVendorCheckin(e.target.checked)} className="w-4 h-4 rounded text-[#63474D]" /><span>Enable Vendor Check-in</span>
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Space &amp; Venue Layout Description</label>
        <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] resize-none" />
      </div>
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Exhibitor Specifications &amp; Guidelines</label>
        <textarea rows={2} value={specifications} onChange={(e) => setSpecifications(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] resize-none" />
      </div>

      <div className="p-4 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#2D1F23]"><HelpCircle className="w-4 h-4 text-[#63474D]" /><span>Exhibitor Application Questionnaire</span></div>
          <p className="text-[11px] text-gray-500 mt-0.5">{customQuestions.length} custom question(s) configured.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={onOpenQuestionsModal} icon={<Edit2 className="w-3.5 h-3.5" />}>
          Configure Questions ({customQuestions.length})
        </Button>
      </div>

      {isPaid && <ExhibitorPaymentConfigSection paymentConfig={paymentConfig} setPaymentConfig={setPaymentConfig} />}

      <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
        <Button type="button" variant="outline" size="sm" onClick={onCancel}>Cancel</Button>
        <Button type="submit" variant="primary" size="sm" isLoading={isSavingCall} icon={<Check className="w-3.5 h-3.5" />}>Save Specifications</Button>
      </div>
    </form>
  );
};
