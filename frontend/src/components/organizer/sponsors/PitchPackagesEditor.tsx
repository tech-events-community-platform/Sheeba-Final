import React from 'react';
import { PlusCircle, Trash2 } from 'lucide-react';
import type { ISponsorshipPackage } from '../../../types/sponsorship';

interface PitchPackagesEditorProps {
  fundingGoal: number;
  currency: string;
  packages: ISponsorshipPackage[];
  onChangeFundingGoal: (val: number) => void;
  onChangeCurrency: (val: string) => void;
  onAddPackage: () => void;
  onRemovePackage: (idx: number) => void;
  onChangePackage: (idx: number, field: keyof ISponsorshipPackage, value: any) => void;
}

export const PitchPackagesEditor: React.FC<PitchPackagesEditorProps> = ({
  fundingGoal, currency, packages, onChangeFundingGoal, onChangeCurrency,
  onAddPackage, onRemovePackage, onChangePackage,
}) => (
  <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#AA767C]/15 shadow-xl shadow-stone-900/10 space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
      <div>
        <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-3">
          <img src="/packages-icon.webp" alt="Sponsorship Packages" className="w-10 h-10 object-contain shrink-0" />
          <span>2. Sponsorship Packages &amp; Tiers</span>
        </h2>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">Define tiered contribution options so sponsors know what deliverables they will receive.</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-xl">
          <span className="text-xs font-bold text-gray-600">Total Goal:</span>
          <input type="number" min="0" value={fundingGoal} onChange={(e) => onChangeFundingGoal(Number(e.target.value))} className="w-24 bg-white px-2 py-1 text-xs font-bold rounded border border-gray-200" />
          <select value={currency} onChange={(e) => onChangeCurrency(e.target.value)} className="text-xs font-bold bg-transparent cursor-pointer text-[#63474D]">
            <option value="ETB">ETB</option>
            <option value="USD">USD</option>
          </select>
        </div>

        <button type="button" onClick={onAddPackage} className="px-3 py-1.5 rounded-xl bg-[#63474D]/10 hover:bg-[#63474D]/20 text-[#63474D] text-xs font-bold flex items-center gap-1.5 cursor-pointer">
          <PlusCircle className="w-3.5 h-3.5" />Add Tier
        </button>
      </div>
    </div>

    <div className="space-y-4">
      {packages.map((pkg, idx) => (
        <div key={idx} className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80 hover:border-[#AA767C]/40 transition-colors">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
            <div className="sm:col-span-5">
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Package Tier Name</label>
              <input type="text" required placeholder="e.g. Gold Partner" value={pkg.name} onChange={(e) => onChangePackage(idx, 'name', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg border border-gray-200 text-xs font-medium" />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Amount ({currency})</label>
              <input type="number" min="0" required value={pkg.amount} onChange={(e) => onChangePackage(idx, 'amount', Number(e.target.value))} className="w-full px-3 py-2 bg-white rounded-lg border border-gray-200 text-xs font-medium" />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">Key Perks &amp; Deliverables</label>
              <input type="text" required placeholder="e.g. Booth, logo, 5 VIP passes" value={pkg.perks} onChange={(e) => onChangePackage(idx, 'perks', e.target.value)} className="w-full px-3 py-2 bg-white rounded-lg border border-gray-200 text-xs font-medium" />
            </div>
            <div className="sm:col-span-1 flex justify-end pt-5">
              {packages.length > 1 && (
                <button type="button" onClick={() => onRemovePackage(idx)} className="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 cursor-pointer" title="Remove package">
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);
