import React from 'react';
import { AlertCircle, CheckCircle2, Save, Sparkles } from 'lucide-react';
import { ChangePasswordCard } from '../../components/settings/ChangePasswordCard';
import { useSponsorSettings } from '../../components/sponsor/settings/useSponsorSettings';
import { SponsorIdentityCard } from '../../components/sponsor/settings/SponsorIdentityCard';
import { SponsorMatchingCriteriaSections } from '../../components/sponsor/settings/SponsorMatchingCriteriaSections';
import { SponsorBudgetAndBenefitsSections } from '../../components/sponsor/settings/SponsorBudgetAndBenefitsSections';

export const SponsorSettingsPage: React.FC = () => {
  const s = useSponsorSettings();

  if (s.loading) {
    return (
      <div className="p-16 text-center text-gray-500 bg-white rounded-3xl border border-gray-100 max-w-4xl mx-auto">
        <div className="animate-spin w-10 h-10 border-3 border-[#63474D] border-t-transparent rounded-full mx-auto mb-4" />
        <p className="text-sm font-medium">Loading sponsor settings &amp; preferences...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 animate-fade-in">
      <div className="bg-gradient-to-r from-[#2D1F23] via-[#4A3238] to-[#63474D] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-[#FFA686] text-xs font-semibold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" />AI Partner Settings
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">Company Profile &amp; Sponsorship Preferences</h1>
          <p className="text-white/80 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
            Customize your corporate presence and matching criteria. The Sheeba AI matching engine continuously analyzes verified event telemetry against these preferences to surface the highest-fit tech communities for your brand.
          </p>
        </div>
      </div>

      {s.successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-3 animate-fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /><span>{s.successMessage}</span>
        </div>
      )}

      {s.errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-sm flex items-center gap-3 animate-fade-in">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" /><span>{s.errorMessage}</span>
        </div>
      )}

      <form onSubmit={s.handleSave} className="space-y-8">
        <SponsorIdentityCard
          companyName={s.companyName} fullName={s.fullName} industryCategory={s.industryCategory}
          companyWebsite={s.companyWebsite} companyPhone={s.companyPhone} companyLogo={s.companyLogo}
          isUploadingLogo={s.isUploadingLogo} logoUploadError={s.logoUploadError} companyDescription={s.companyDescription}
          onCompanyNameChange={s.setCompanyName} onFullNameChange={s.setFullName}
          onIndustryCategoryChange={s.setIndustryCategory} onCompanyWebsiteChange={s.setCompanyWebsite}
          onCompanyPhoneChange={s.setCompanyPhone} onLogoUpload={s.handleLogoUpload}
          onRemoveLogo={() => s.setCompanyLogo('')} onDescriptionChange={s.setCompanyDescription}
        />

        <SponsorMatchingCriteriaSections
          objectives={s.objectives} targetAudience={s.targetAudience}
          preferredCategories={s.preferredCategories} skillsAndInterests={s.skillsAndInterests}
          customSkillInput={s.customSkillInput}
          onToggleObjective={(v) => s.toggleArrayItem(s.objectives, s.setObjectives, v)}
          onToggleAudience={(v) => s.toggleArrayItem(s.targetAudience, s.setTargetAudience, v)}
          onToggleCategory={(v) => s.toggleArrayItem(s.preferredCategories, s.setPreferredCategories, v)}
          onToggleSkill={(v) => s.toggleArrayItem(s.skillsAndInterests, s.setSkillsAndInterests, v)}
          onCustomSkillInputChange={s.setCustomSkillInput} onAddCustomSkill={s.handleAddCustomSkill}
          onRemoveSkill={s.handleRemoveSkill}
        />

        <SponsorBudgetAndBenefitsSections
          maxBudget={s.maxBudget} preferredLocations={s.preferredLocations}
          preferredBenefits={s.preferredBenefits} additionalNotes={s.additionalNotes}
          onMaxBudgetChange={s.setMaxBudget}
          onToggleLocation={(v) => s.toggleArrayItem(s.preferredLocations, s.setPreferredLocations, v)}
          onToggleBenefit={(v) => s.toggleArrayItem(s.preferredBenefits, s.setPreferredBenefits, v)}
          onAdditionalNotesChange={s.setAdditionalNotes}
        />

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="submit" disabled={s.saving} className="px-6 py-3 rounded-2xl bg-[#63474D] hover:bg-[#4E373C] text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50">
            <Save className="w-4 h-4 text-[#FFA686]" /><span>{s.saving ? 'Saving Preferences...' : 'Save Settings & Preferences'}</span>
          </button>
        </div>
      </form>

      <ChangePasswordCard />
    </div>
  );
};
