import React from 'react';
import { AlertCircle, Check } from 'lucide-react';
import { ChangePasswordCard } from '../../components/settings/ChangePasswordCard';
import { useExhibitorSettings } from '../../components/exhibitor/settings/useExhibitorSettings';
import { ExhibitorProfileForm } from '../../components/exhibitor/settings/ExhibitorProfileForm';
import { ExhibitorWorkspaceSwitcher } from '../../components/exhibitor/settings/ExhibitorWorkspaceSwitcher';

export const ExhibitorSettingsPage: React.FC = () => {
  const s = useExhibitorSettings();

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl pb-16">
      <div>
        <span className="text-[10px] uppercase font-bold text-[#63474D] tracking-wider block">Company Settings</span>
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-[#2D1F23]">Exhibitor Profile</h1>
        <p className="text-xs text-gray-500">This profile information is pre-filled when you apply for event booth floor space.</p>
      </div>

      {s.isSaved && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" /><span>Exhibitor profile details updated successfully!</span>
        </div>
      )}

      {s.error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" /><span>{s.error}</span>
        </div>
      )}

      <ExhibitorProfileForm
        companyLogo={s.companyLogo} isUploadingLogo={s.isUploadingLogo} logoUploadError={s.logoUploadError}
        companyName={s.companyName} industryCategory={s.industryCategory} contactName={s.contactName}
        phone={s.phone} email={s.email} website={s.website} bio={s.bio} saving={s.saving}
        onLogoUpload={s.handleLogoUpload} onRemoveLogo={() => s.setCompanyLogo('')}
        onCompanyNameChange={s.setCompanyName} onIndustryCategoryChange={s.setIndustryCategory}
        onContactNameChange={s.setContactName} onPhoneChange={s.setPhone} onWebsiteChange={s.setWebsite}
        onBioChange={s.setBio} onSave={s.handleSave}
      />

      <ChangePasswordCard />

      <ExhibitorWorkspaceSwitcher
        user={s.user}
        switchTargetRole={s.switchTargetRole}
        showSwitchModal={s.showSwitchModal}
        switchPassword={s.switchPassword}
        isSwitching={s.isSwitching}
        switchError={s.switchError}
        onOpenSwitchModal={s.openSwitchModal}
        onCloseSwitchModal={() => s.setShowSwitchModal(false)}
        onSwitchPasswordChange={s.setSwitchPassword}
        onConfirmSwitch={s.handleSwitchWorkspace}
      />
    </div>
  );
};
