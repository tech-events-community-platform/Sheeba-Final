import React from 'react';
import { Briefcase, DollarSign, Layers, Sparkles, Tag, Target, Users } from 'lucide-react';
import type { SponsorRecord } from './adminUserTypes';

interface SponsorPreferencesCardProps {
  prefs: SponsorRecord['sponsorPreferences'];
}

export const SponsorPreferencesCard: React.FC<SponsorPreferencesCardProps> = ({ prefs }) => {
  const skills = [...(prefs?.targetSkills || []), ...(prefs?.targetInterests || [])];
  const categories = [...(prefs?.preferredEventCategories || []), ...(prefs?.preferredEventTypes || [])];

  return (
    <div className="space-y-3 pt-1">
      <label className="text-[11px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1.5">
        <Sparkles className="w-3.5 h-3.5 text-[#FFA686]" />
        Sponsorship Questionnaire & Targeting Preferences
      </label>

      <div className="p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] space-y-4">
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1">
            <Target className="w-3 h-3 text-[#63474D]" />Sponsorship Objectives
          </span>
          <div className="flex flex-wrap gap-1.5">
            {prefs?.sponsorshipObjectives?.length ? (
              prefs.sponsorshipObjectives.map((obj, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl bg-white border border-[#E8DDD7] text-[11px] font-semibold text-[#2D1F23]">
                  {obj}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-[#756366] italic">None specified</span>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1">
            <Users className="w-3 h-3 text-[#63474D]" />Target Audience
          </span>
          <div className="flex flex-wrap gap-1.5">
            {prefs?.targetAudience?.length ? (
              prefs.targetAudience.map((aud, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl bg-white border border-[#E8DDD7] text-[11px] font-semibold text-[#2D1F23]">
                  {aud}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-[#756366] italic">General audience</span>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1">
            <Tag className="w-3 h-3 text-[#63474D]" />Target Skills & Technologies
          </span>
          <div className="flex flex-wrap gap-1.5">
            {skills.length ? (
              skills.map((skill, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl bg-white border border-[#E8DDD7] text-[11px] font-semibold text-[#63474D]">
                  {skill}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-[#756366] italic">All tech domains</span>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1">
            <Layers className="w-3 h-3 text-[#63474D]" />Preferred Event Formats & Categories
          </span>
          <div className="flex flex-wrap gap-1.5">
            {categories.length ? (
              categories.map((cat, i) => (
                <span key={i} className="px-2.5 py-1 rounded-xl bg-white border border-[#E8DDD7] text-[11px] font-semibold text-[#2D1F23]">
                  {cat}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-[#756366] italic">Any event format</span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1 mb-1">
              <DollarSign className="w-3 h-3 text-[#63474D]" />Target Budget Range
            </span>
            <span className="font-bold text-xs text-[#2D1F23]">
              {prefs?.maxBudget
                ? `Up to ETB ${prefs.maxBudget.toLocaleString()}`
                : prefs?.minBudget
                ? `From ETB ${prefs.minBudget.toLocaleString()}`
                : 'Flexible / Negotiable'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1 mb-1">
              <Briefcase className="w-3 h-3 text-[#63474D]" />Preferred Locations
            </span>
            <span className="font-semibold text-xs text-[#2D1F23]">
              {prefs?.preferredLocations?.length ? prefs.preferredLocations.join(', ') : 'Addis Ababa / All Ethiopia'}
            </span>
          </div>
        </div>

        {prefs?.additionalPreferences && (
          <div className="space-y-1 pt-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] block">
              Additional Requirements / Custom Notes
            </span>
            <div className="p-3 rounded-xl bg-white border border-[#E8DDD7] text-xs text-[#2D1F23] whitespace-pre-wrap">
              {typeof prefs.additionalPreferences === 'string'
                ? prefs.additionalPreferences
                : (prefs.additionalPreferences as any).notes || JSON.stringify(prefs.additionalPreferences, null, 2)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
