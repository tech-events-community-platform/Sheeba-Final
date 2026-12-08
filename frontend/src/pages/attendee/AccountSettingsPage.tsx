import React from 'react';
import { CheckCircle2, User, UserCheck } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ChangePasswordCard } from '../../components/settings/ChangePasswordCard';
import { OrganizerDefaultQuestionsSettings } from '../../components/organizer/OrganizerDefaultQuestionsSettings';
import { useAccountSettings } from '../../components/settings/account/useAccountSettings';
import { getAccountRoleCopy } from '../../components/settings/account/accountProfileHelpers';
import { OrganizerCapacityAndLogoSection } from '../../components/settings/account/OrganizerCapacityAndLogoSection';
import { OrganizerCoreFieldsSection } from '../../components/settings/account/OrganizerCoreFieldsSection';
import { SocialAccountsGrid } from '../../components/settings/account/SocialAccountsGrid';
import { NonOrganizerProfileForm } from '../../components/settings/account/NonOrganizerProfileForm';
import { AccountDangerAndModals } from '../../components/settings/account/AccountDangerAndModals';

export const AccountSettingsPage: React.FC = () => {
  const s = useAccountSettings();
  if (!s.user) return null;

  const isSponsor = s.user.role === 'SPONSOR';
  const isAdmin = s.user.role === 'ADMIN';
  const copy = getAccountRoleCopy(isSponsor, isAdmin);

  return (
    <div className="w-full max-w-5xl mx-auto py-6 px-2 sm:px-4 space-y-8 pb-20">
      <div className="space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">
          {copy.roleTitle}
        </h1>
        <p className="text-xs text-[#756366]">{copy.roleSubtitle}</p>
      </div>

      {s.saveMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2 animate-fade-in max-w-xl">
          <img src="/tick.webp" alt="Success" className="w-4 h-4 object-contain shrink-0" />
          <span>{s.saveMsg}</span>
        </div>
      )}

      <div className="space-y-6">
        <div>
          <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
            <User className="w-4 h-4 text-[#63474D]" />
            {copy.profileSectionTitle}
          </h2>
          <p className="text-xs text-[#756366] mt-0.5">{copy.profileSectionSubtitle}</p>
        </div>

        {s.user.role === 'ORGANIZER' ? (
          <form onSubmit={s.handleSaveProfile} className="space-y-6 max-w-3xl">
            <OrganizerCapacityAndLogoSection
              applicantType={s.applicantType}
              setApplicantType={s.setApplicantType}
              organization={s.organization}
              setOrganization={s.setOrganization}
              organizationLogo={s.organizationLogo}
              setOrganizationLogo={s.setOrganizationLogo}
              isUploadingLogo={s.isUploadingLogo}
              logoUploadError={s.logoUploadError}
              setLogoUploadError={s.setLogoUploadError}
              onLogoUpload={s.handleLogoUpload}
            />
            <OrganizerCoreFieldsSection
              applicantType={s.applicantType}
              organization={s.organization}
              setOrganization={s.setOrganization}
              organizationType={s.organizationType}
              setOrganizationType={s.setOrganizationType}
              applicantPosition={s.applicantPosition}
              setApplicantPosition={s.setApplicantPosition}
              name={s.name}
              setName={s.setName}
              phone={s.phone}
              setPhone={s.setPhone}
              organizationWebsite={s.organizationWebsite}
              setOrganizationWebsite={s.setOrganizationWebsite}
              bio={s.bio}
              setBio={s.setBio}
            />
            <div className="max-w-xs sm:max-w-sm">
              <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
                <img src="/mail-icon.webp" alt="Email" className="w-3.5 h-3.5 object-contain" />
                Account Email
              </label>
              <input
                type="email"
                readOnly
                value={s.email}
                className="w-full px-3.5 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-xs text-gray-500 cursor-not-allowed"
              />
              <p className="text-[10px] text-gray-400 mt-1">
                Contact Sheeba platform support to modify primary login email.
              </p>
            </div>
            <SocialAccountsGrid
              title="Community Channels & Social Accounts"
              subtitle="These channels will appear below your organizer badges and public event pages."
              telegramLabel="Telegram Channel / Group"
              youtubeLabel="YouTube Channel"
              telegram={s.telegram}
              setTelegram={s.setTelegram}
              xHandle={s.xHandle}
              setXHandle={s.setXHandle}
              tiktok={s.tiktok}
              setTiktok={s.setTiktok}
              youtube={s.youtube}
              setYoutube={s.setYoutube}
            />
            <div className="pt-2">
              <Button type="submit" variant="primary" size="md" isLoading={s.isSavingProfile} icon={<CheckCircle2 className="w-4 h-4" />}>
                Save Organizer Profile &amp; Onboarding Info
              </Button>
            </div>
          </form>
        ) : (
          <NonOrganizerProfileForm
            name={s.name}
            setName={s.setName}
            organization={s.organization}
            setOrganization={s.setOrganization}
            orgLabel={copy.orgLabel}
            orgPlaceholder={copy.orgPlaceholder}
            email={s.email}
            socialsSubtitle={copy.socialsSubtitle}
            telegram={s.telegram}
            setTelegram={s.setTelegram}
            xHandle={s.xHandle}
            setXHandle={s.setXHandle}
            tiktok={s.tiktok}
            setTiktok={s.setTiktok}
            youtube={s.youtube}
            setYoutube={s.setYoutube}
            isSavingProfile={s.isSavingProfile}
            onSubmit={s.handleSaveProfile}
          />
        )}
      </div>

      {!isSponsor && !isAdmin && s.user.role === 'ORGANIZER' && (
        <OrganizerDefaultQuestionsSettings user={s.user} />
      )}

      <div className="pt-6 border-t border-[#E8DDD7] space-y-4 max-w-3xl">
        <div>
          <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[#63474D]" />
            Personal Attendee Account
          </h2>
          <p className="text-xs text-[#756366] mt-0.5">
            {isSponsor
              ? 'Your single account includes corporate sponsor capabilities and a personal Attendee profile.'
              : isAdmin
              ? 'Your single account includes supervisory administration privileges and an Attendee profile.'
              : 'Your single account includes both Organizer capabilities and a personal Attendee profile.'}
          </p>
        </div>
        <div className="p-5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#2D1F23]">Personal Attendee Profile</span>
              <span className="text-[10px] font-bold text-[#2A7B5F] bg-[#2A7B5F]/10 px-2 py-0.5 rounded-full">
                Active
              </span>
            </div>
            <p className="text-[11px] text-[#756366] leading-relaxed max-w-lg">
              {isSponsor ? 'Want to browse events as a regular attendee, view your registered tickets, or earn attendance badges? Switch your active session to Attendee Workspace.' : isAdmin ? 'Audit ticket purchases, badge issuing, and live attendee check-in experience firsthand by switching to the Attendee Workspace.' : 'Want to attend community meetups, view your registered tickets, or earn verifiable attendance badges? Switch your active session to your Attendee Workspace.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              s.setShowSwitchModal(true);
              s.setSwitchPassword('');
              s.setSwitchError(null);
            }}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#63474D] hover:bg-[#4E373C] text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs"
          >
            <UserCheck className="w-3.5 h-3.5 text-[#FFA686]" />
            <span>Launch Attendee Workspace</span>
          </button>
        </div>
      </div>

      <div className="pt-6 border-t border-[#E8DDD7] max-w-3xl">
        <ChangePasswordCard />
      </div>

      <AccountDangerAndModals
        isSponsor={isSponsor}
        isAdmin={isAdmin}
        isDangerZoneOpen={s.isDangerZoneOpen}
        setIsDangerZoneOpen={s.setIsDangerZoneOpen}
        deleteError={s.deleteError}
        setDeleteError={s.setDeleteError}
        showDeleteConfirm={s.showDeleteConfirm}
        setShowDeleteConfirm={s.setShowDeleteConfirm}
        showSwitchModal={s.showSwitchModal}
        setShowSwitchModal={s.setShowSwitchModal}
        switchPassword={s.switchPassword}
        setSwitchPassword={s.setSwitchPassword}
        isSwitching={s.isSwitching}
        switchError={s.switchError}
        onLogout={s.handleLogout}
        onDeleteAccount={s.handleDeleteAccount}
        onSwitchToAttendee={s.handleSwitchToAttendee}
      />
    </div>
  );
};
