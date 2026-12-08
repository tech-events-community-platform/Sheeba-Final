import React from 'react';
import { Award, CheckCircle2, DollarSign, FileText, MapPin } from 'lucide-react';
import { BENEFITS_OPTIONS, LOCATION_OPTIONS } from './sponsorSettingsConstants';

interface SponsorBudgetAndBenefitsSectionsProps {
  maxBudget: string;
  preferredLocations: string[];
  preferredBenefits: string[];
  additionalNotes: string;
  onMaxBudgetChange: (val: string) => void;
  onToggleLocation: (val: string) => void;
  onToggleBenefit: (val: string) => void;
  onAdditionalNotesChange: (val: string) => void;
}

export const SponsorBudgetAndBenefitsSections: React.FC<SponsorBudgetAndBenefitsSectionsProps> = ({
  maxBudget, preferredLocations, preferredBenefits, additionalNotes,
  onMaxBudgetChange, onToggleLocation, onToggleBenefit, onAdditionalNotesChange,
}) => (
  <>
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-6">
      <div className="border-b border-gray-100 pb-3 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center font-bold"><DollarSign className="w-4 h-4" /></div>
        <div>
          <h2 className="text-lg font-serif font-bold text-gray-900">Budget &amp; Geographic Scope</h2>
          <p className="text-xs text-gray-500">Helps AI filter events that fit within your budget and regional boundaries.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Maximum Sponsorship Budget per Event (ETB)</label>
          <div className="relative">
            <input type="number" min={0} value={maxBudget} onChange={(e) => onMaxBudgetChange(e.target.value)} placeholder="e.g. 250,000" className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none font-bold text-[#63474D]" />
            <span className="absolute right-3.5 top-2.5 text-xs font-bold text-gray-400">ETB</span>
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-gray-400" />Preferred Locations</label>
          <div className="flex flex-wrap gap-1.5">
            {LOCATION_OPTIONS.map((loc) => {
              const active = preferredLocations.includes(loc);
              return (
                <button type="button" key={loc} onClick={() => onToggleLocation(loc)} className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${active ? 'bg-[#63474D] text-white' : 'bg-stone-100 hover:bg-stone-200 text-gray-700'}`}>
                  {loc}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>

    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-6">
      <div className="border-b border-gray-100 pb-3 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center font-bold"><Award className="w-4 h-4" /></div>
        <div>
          <h2 className="text-lg font-serif font-bold text-gray-900">Benefits &amp; Custom Criteria</h2>
          <p className="text-xs text-gray-500">Deliverables and perks you prioritize in package negotiations.</p>
        </div>
      </div>

      <div className="space-y-2">
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Desired Sponsorship Deliverables</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {BENEFITS_OPTIONS.map((ben) => {
            const active = preferredBenefits.includes(ben);
            return (
              <button type="button" key={ben} onClick={() => onToggleBenefit(ben)} className={`p-3 rounded-xl text-xs font-semibold text-left transition-all cursor-pointer flex items-center justify-between border ${active ? 'bg-[#63474D]/5 border-[#63474D] text-[#63474D]' : 'bg-stone-50 border-gray-200 text-gray-700 hover:bg-stone-100'}`}>
                <span>{ben}</span>
                {active ? <CheckCircle2 className="w-4 h-4 text-[#63474D]" /> : <div className="w-4 h-4 rounded-full border border-gray-300" />}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-gray-400" />Additional Custom Criteria or Requirements</label>
        <textarea rows={2} value={additionalNotes} onChange={(e) => onAdditionalNotesChange(e.target.value)} placeholder="e.g. Prefer events with over 200 software developers, must have verified door check-in..." className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none leading-relaxed" />
      </div>
    </div>
  </>
);
