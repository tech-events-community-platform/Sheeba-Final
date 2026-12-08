import React from 'react';
import { CheckCircle2, Layers, Plus, Sparkles, Tag, Target, X } from 'lucide-react';
import { AUDIENCE_OPTIONS, CATEGORIES_OPTIONS, OBJECTIVES_OPTIONS, PREDEFINED_SKILLS } from './sponsorSettingsConstants';

interface SponsorMatchingCriteriaSectionsProps {
  objectives: string[];
  targetAudience: string[];
  preferredCategories: string[];
  skillsAndInterests: string[];
  customSkillInput: string;
  onToggleObjective: (val: string) => void;
  onToggleAudience: (val: string) => void;
  onToggleCategory: (val: string) => void;
  onToggleSkill: (val: string) => void;
  onCustomSkillInputChange: (val: string) => void;
  onAddCustomSkill: () => void;
  onRemoveSkill: (val: string) => void;
}

const PillSectionCard: React.FC<{
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  options: string[];
  selected: string[];
  onToggle: (val: string) => void;
}> = ({ title, subtitle, icon, options, selected, onToggle }) => (
  <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-4">
    <div className="border-b border-gray-100 pb-3 flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center font-bold">{icon}</div>
      <div>
        <h2 className="text-lg font-serif font-bold text-gray-900">{title}</h2>
        <p className="text-xs text-gray-500">{subtitle}</p>
      </div>
    </div>
    <div className="flex flex-wrap gap-2.5 pt-1">
      {options.map((opt) => {
        const active = selected.includes(opt);
        return (
          <button
            type="button" key={opt} onClick={() => onToggle(opt)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              active ? 'bg-[#63474D] text-white shadow-xs' : 'bg-stone-50 hover:bg-stone-100 text-gray-700 border border-gray-200'
            }`}
          >
            {active && <CheckCircle2 className="w-3.5 h-3.5 text-[#FFA686]" />}<span>{opt}</span>
          </button>
        );
      })}
    </div>
  </div>
);

export const SponsorMatchingCriteriaSections: React.FC<SponsorMatchingCriteriaSectionsProps> = ({
  objectives, targetAudience, preferredCategories, skillsAndInterests, customSkillInput,
  onToggleObjective, onToggleAudience, onToggleCategory, onToggleSkill,
  onCustomSkillInputChange, onAddCustomSkill, onRemoveSkill,
}) => (
  <>
    <PillSectionCard title="Sponsorship Objectives" subtitle="What does your company aim to achieve through event sponsorships?" icon={<Target className="w-4 h-4" />} options={OBJECTIVES_OPTIONS} selected={objectives} onToggle={onToggleObjective} />
    <PillSectionCard title="Target Audience Demographics" subtitle="Whom do you wish to engage at sponsored events?" icon={<Layers className="w-4 h-4" />} options={AUDIENCE_OPTIONS} selected={targetAudience} onToggle={onToggleAudience} />
    <PillSectionCard title="Preferred Event Formats" subtitle="Event types that best align with your marketing & recruitment strategy." icon={<Tag className="w-4 h-4" />} options={CATEGORIES_OPTIONS} selected={preferredCategories} onToggle={onToggleCategory} />

    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-4">
      <div className="border-b border-gray-100 pb-3 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center font-bold"><Sparkles className="w-4 h-4" /></div>
        <div>
          <h2 className="text-lg font-serif font-bold text-gray-900">Target Skills &amp; Technical Interests</h2>
          <p className="text-xs text-gray-500">Technologies and skills the AI engine looks for in attendee rosters and event tracks.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        {PREDEFINED_SKILLS.map((sk) => {
          const active = skillsAndInterests.includes(sk);
          return (
            <button type="button" key={sk} onClick={() => onToggleSkill(sk)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${active ? 'bg-[#63474D] text-white' : 'bg-stone-100 hover:bg-stone-200 text-gray-700'}`}>
              {sk}
            </button>
          );
        })}
        {skillsAndInterests
          .filter((sk) => !PREDEFINED_SKILLS.includes(sk))
          .map((custom) => (
            <span key={custom} className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FFA686]/20 text-[#63474D] border border-[#FFA686]/40 flex items-center gap-1.5">
              <span>{custom}</span>
              <button type="button" onClick={() => onRemoveSkill(custom)} className="hover:text-red-600 cursor-pointer"><X className="w-3 h-3" /></button>
            </span>
          ))}
      </div>

      <div className="flex items-center gap-2 pt-2 max-w-sm">
        <input
          type="text" value={customSkillInput} onChange={(e) => onCustomSkillInputChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onAddCustomSkill(); } }}
          placeholder="Add specialized skill or tag (e.g. Flutter)..."
          className="flex-1 px-3 py-1.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none"
        />
        <button type="button" onClick={onAddCustomSkill} className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold transition-colors cursor-pointer flex items-center gap-1">
          <Plus className="w-3.5 h-3.5" /><span>Add</span>
        </button>
      </div>
    </div>
  </>
);
