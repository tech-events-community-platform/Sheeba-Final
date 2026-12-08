import React from 'react';
import { Calendar, CheckCircle2, ChevronDown, ChevronUp, Code2, DollarSign, MapPin, Plus, Sparkles, Target, Users, X } from 'lucide-react';
import { PREFERRED_EVENT_CATEGORIES, PREDEFINED_SKILLS_INTERESTS, SPONSORSHIP_OBJECTIVES, TARGET_AUDIENCES } from '../../../schemas';
import { PREDEFINED_LOCATIONS } from './useSponsorAuth';

interface SponsorPreferencesSectionProps {
  sponsorshipObjectives: string[];
  targetAudience: string[];
  preferredEventCategories: string[];
  skillsAndInterests: string[];
  customSkillInput: string;
  showOptionalPreferences: boolean;
  preferredLocations: string[];
  budgetRange: string;
  onToggleObjective: (val: string) => void;
  onToggleAudience: (val: string) => void;
  onToggleCategory: (val: string) => void;
  onToggleSkill: (val: string) => void;
  onCustomSkillInputChange: (val: string) => void;
  onAddCustomSkill: () => void;
  onRemoveSkill: (val: string) => void;
  onToggleOptional: () => void;
  onToggleLocation: (val: string) => void;
  onBudgetRangeChange: (val: string) => void;
}

const ChipGroup: React.FC<{
  label: string;
  hint: string;
  icon: React.ReactNode;
  options: readonly string[];
  selected: string[];
  onToggle: (val: string) => void;
}> = ({ label, hint, icon, options, selected, onToggle }) => (
  <div>
    <div className="flex items-center justify-between mb-1.5">
      <label className="text-xs font-bold text-[#2D1F23] flex items-center gap-1">{icon}<span>{label} <span className="text-red-500">*</span></span></label>
      <span className="text-[10px] text-gray-500 font-medium">{hint}</span>
    </div>
    <div className="flex flex-wrap gap-1.5">
      {options.map((item) => {
        const active = selected.includes(item);
        return (
          <button key={item} type="button" onClick={() => onToggle(item)} className={`px-2.5 py-1 text-xs rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${active ? 'bg-[#63474D] text-white border-[#63474D] shadow-2xs font-bold' : 'bg-[#FAF7F5] text-gray-700 border-[#E8DDD7] hover:border-gray-400'}`}>
            {active && <CheckCircle2 className="w-3 h-3 text-[#FFA686]" />}<span>{item}</span>
          </button>
        );
      })}
    </div>
  </div>
);

export const SponsorPreferencesSection: React.FC<SponsorPreferencesSectionProps> = ({
  sponsorshipObjectives, targetAudience, preferredEventCategories, skillsAndInterests,
  customSkillInput, showOptionalPreferences, preferredLocations, budgetRange,
  onToggleObjective, onToggleAudience, onToggleCategory, onToggleSkill,
  onCustomSkillInputChange, onAddCustomSkill, onRemoveSkill, onToggleOptional,
  onToggleLocation, onBudgetRangeChange,
}) => (
  <div className="pt-1 pb-1 border-b border-gray-100 space-y-3.5">
    <p className="text-[11px] font-bold uppercase tracking-wider text-[#63474D] flex items-center gap-1.5">
      <Sparkles className="w-3.5 h-3.5 text-[#FFA686]" /><span>Sponsorship Objectives &amp; AI Matching</span>
    </p>

    <ChipGroup label="Sponsorship Objectives" hint="Select all that apply" icon={<Target className="w-3.5 h-3.5 text-gray-400" />} options={SPONSORSHIP_OBJECTIVES} selected={sponsorshipObjectives} onToggle={onToggleObjective} />
    <ChipGroup label="Target Audience" hint="Select all that apply" icon={<Users className="w-3.5 h-3.5 text-gray-400" />} options={TARGET_AUDIENCES} selected={targetAudience} onToggle={onToggleAudience} />
    <ChipGroup label="Preferred Event Categories" hint="Select formats" icon={<Calendar className="w-3.5 h-3.5 text-gray-400" />} options={PREFERRED_EVENT_CATEGORIES} selected={preferredEventCategories} onToggle={onToggleCategory} />

    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-bold text-[#2D1F23] flex items-center gap-1"><Code2 className="w-3.5 h-3.5 text-gray-400" /><span>Skills and Interests <span className="text-red-500">*</span></span></label>
        <span className="text-[10px] text-gray-500 font-medium">Select or add custom</span>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-2">
        {PREDEFINED_SKILLS_INTERESTS.map((skill) => {
          const active = skillsAndInterests.includes(skill);
          return (
            <button key={skill} type="button" onClick={() => onToggleSkill(skill)} className={`px-2.5 py-1 text-xs rounded-lg border transition-all flex items-center gap-1.5 cursor-pointer ${active ? 'bg-[#63474D] text-white border-[#63474D] shadow-2xs font-bold' : 'bg-[#FAF7F5] text-gray-700 border-[#E8DDD7] hover:border-gray-400'}`}>
              {active && <CheckCircle2 className="w-3 h-3 text-[#FFA686]" />}<span>{skill}</span>
            </button>
          );
        })}
        {skillsAndInterests
          .filter((s) => !PREDEFINED_SKILLS_INTERESTS.includes(s as any))
          .map((customSkill) => (
            <span key={customSkill} className="px-2.5 py-1 text-xs rounded-lg bg-[#63474D] text-white border border-[#63474D] font-bold flex items-center gap-1">
              <span>{customSkill}</span>
              <button type="button" onClick={() => onRemoveSkill(customSkill)} className="text-white/70 hover:text-white cursor-pointer ml-1"><X className="w-3 h-3" /></button>
            </span>
          ))}
      </div>

      <div className="flex items-center gap-2">
        <input
          type="text" value={customSkillInput} onChange={(e) => onCustomSkillInputChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onAddCustomSkill(); } }}
          placeholder="Add custom skill (e.g. Flutter, Rust)..."
          className="flex-1 px-3 py-1.5 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]"
        />
        <button type="button" onClick={onAddCustomSkill} className="px-3 py-1.5 text-xs font-bold bg-[#FAF7F5] hover:bg-gray-200 text-[#2D1F23] border border-[#E8DDD7] rounded-xl flex items-center gap-1 cursor-pointer">
          <Plus className="w-3.5 h-3.5" /><span>Add</span>
        </button>
      </div>
    </div>

    <div className="pt-2">
      <button type="button" onClick={onToggleOptional} className="text-xs font-semibold text-[#63474D] hover:underline flex items-center gap-1.5 cursor-pointer">
        {showOptionalPreferences ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        <span>{showOptionalPreferences ? 'Hide optional preferences' : 'Add preferred locations & budget range (Optional)'}</span>
      </button>

      {showOptionalPreferences && (
        <div className="mt-3 p-3.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl space-y-3 animate-fade-in">
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1.5 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-gray-400" /><span>Preferred Event Locations</span></label>
            <div className="flex flex-wrap gap-1.5">
              {PREDEFINED_LOCATIONS.map((loc) => {
                const active = preferredLocations.includes(loc);
                return (
                  <button key={loc} type="button" onClick={() => onToggleLocation(loc)} className={`px-2 py-0.5 text-xs rounded-lg border transition-all cursor-pointer ${active ? 'bg-[#63474D] text-white border-[#63474D] font-bold' : 'bg-white text-gray-700 border-[#E8DDD7] hover:border-gray-400'}`}>
                    {loc}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1"><DollarSign className="w-3.5 h-3.5 text-gray-400" /><span>Approximate Sponsorship Budget (ETB)</span></label>
            <input type="number" min={0} step={5000} value={budgetRange} onChange={(e) => onBudgetRangeChange(e.target.value)} placeholder="e.g. 100000" className="w-full px-3 py-1.5 text-xs bg-white border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] text-[#2D1F23]" />
            <p className="text-[10.5px] text-gray-500 mt-1">You can always tune these preferences later from your Sponsor Settings.</p>
          </div>
        </div>
      )}
    </div>
  </div>
);
