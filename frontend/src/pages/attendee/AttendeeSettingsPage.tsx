 import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAttendeeProfileActions } from '../../components/attendee/settings/useAttendeeProfileActions';
import { useAttendeeRoleUpgrade } from '../../components/attendee/settings/useAttendeeRoleUpgrade';
import { useExhibitorAndSwitchRole } from '../../components/attendee/settings/useExhibitorAndSwitchRole';
import { AttendeeProfileSection } from '../../components/attendee/settings/AttendeeProfileSection';
import { OrganizerWorkspaceSection } from '../../components/attendee/settings/OrganizerWorkspaceSection';
import { ExhibitorRoleSection } from '../../components/attendee/settings/ExhibitorRoleSection';
import {
  AttendeeLogoutRow,
  AttendeePrivacyAlertsExportSection,
} from '../../components/attendee/settings/AttendeePrivacyAlertsExportSection';
import { AttendeeDangerZoneSection } from '../../components/attendee/settings/AttendeeDangerZoneSection';
import { AddExhibitorRoleModal } from '../../components/attendee/settings/AddExhibitorRoleModal';
import { SwitchWorkspaceModal } from '../../components/attendee/settings/SwitchWorkspaceModal';

export const AttendeeSettingsPage: React.FC = () => {
  const profile = useAttendeeProfileActions();
  const role = useAttendeeRoleUpgrade();
  const switchOrExhibitor = useExhibitorAndSwitchRole();

  if (!profile.user) return null;
  const user = profile.user;

  return (
    <div className="w-full max-w-4xl mx-auto py-4 px-2 sm:px-4 space-y-8 pb-20">
      <div className="space-y-1">
        <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">
          Attendee Account Settings
        </h1>
        <p className="text-xs text-[#756366]">
          Manage your personal attendee profile, verifiable credentials, and account preferences.
        </p>
      </div>

      {profile.saveMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2 animate-fade-in max-w-xl">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{profile.saveMsg}</span>
        </div>
      )}

      <AttendeeProfileSection
        user={user}
        name={profile.name}
        setName={profile.setName}
        email={profile.email}
        phone={profile.phone}
        setPhone={profile.setPhone}
        bio={profile.bio}
        setBio={profile.setBio}
        isSavingProfile={profile.isSavingProfile}
        onSubmit={profile.handleSaveProfile}
      />

      <OrganizerWorkspaceSection
        user={user}
        showApplyForm={role.showApplyForm}
        setShowApplyForm={role.setShowApplyForm}
        setApplyError={role.setApplyError}
        setApplySuccess={role.setApplySuccess}
        onLaunchWorkspace={() => {
          switchOrExhibitor.setTargetSwitchRole('ORGANIZER');
          switchOrExhibitor.setShowSwitchModal(true);
          switchOrExhibitor.setSwitchPassword('');
          switchOrExhibitor.setSwitchError(null);
        }}
        formProps={{
          applicantType: role.applicantType,
          setApplicantType: role.setApplicantType,
          personalIntro: role.personalIntro,
          setPersonalIntro: role.setPersonalIntro,
          orgName: role.orgName,
          setOrgName: role.setOrgName,
          orgType: role.orgType,
          setOrgType: role.setOrgType,
          applicantPosition: role.applicantPosition,
          setApplicantPosition: role.setApplicantPosition,
          orgDescription: role.orgDescription,
          setOrgDescription: role.setOrgDescription,
          orgWebsite: role.orgWebsite,
          setOrgWebsite: role.setOrgWebsite,
          orgLogo: role.orgLogo,
          setOrgLogo: role.setOrgLogo,
          isUploadingLogo: role.isUploadingLogo,
          logoUploadError: role.logoUploadError,
          onLogoUpload: role.handleLogoUpload,
          orgPhone: role.orgPhone,
          setOrgPhone: role.setOrgPhone,
          applyPassword: role.applyPassword,
          setApplyPassword: role.setApplyPassword,
          isApplying: role.isApplying,
          applyError: role.applyError,
          applySuccess: role.applySuccess,
          onSubmit: role.handleApplyOrganizer,
        }}
      />

      <ExhibitorRoleSection
        user={user}
        onLaunchWorkspace={() => {
          switchOrExhibitor.setTargetSwitchRole('EXHIBITOR');
          switchOrExhibitor.setShowSwitchModal(true);
          switchOrExhibitor.setSwitchPassword('');
          switchOrExhibitor.setSwitchError(null);
        }}
        onOpenRegisterModal={() => {
          switchOrExhibitor.setShowAddExhibitorModal(true);
          switchOrExhibitor.setAddExhibitorError(null);
          switchOrExhibitor.setAddExhibitorSuccess(null);
        }}
      />

      <AttendeePrivacyAlertsExportSection
        userId={user.id}
        visibility={profile.visibility}
        onVisibilityChange={profile.handleVisibilityChange}
        emailReminders={profile.emailReminders}
        setEmailReminders={profile.setEmailReminders}
        badgeAlerts={profile.badgeAlerts}
        setBadgeAlerts={profile.setBadgeAlerts}
        isExporting={profile.isExporting}
        onExport={profile.handleExport}
        onLogout={() => {
          profile.logout();
          profile.navigate('/login');
        }}
      />

      <AttendeeDangerZoneSection
        isDangerZoneOpen={profile.isDangerZoneOpen}
        setIsDangerZoneOpen={profile.setIsDangerZoneOpen}
        showDeleteConfirm={profile.showDeleteConfirm}
        setShowDeleteConfirm={profile.setShowDeleteConfirm}
        deleteConfirmText={profile.deleteConfirmText}
        setDeleteConfirmText={profile.setDeleteConfirmText}
        deleteError={profile.deleteError}
        setDeleteError={profile.setDeleteError}
        isDeleting={profile.isDeleting}
        onDeleteAccount={profile.handleDeleteAccount}
      />

      <AttendeeLogoutRow
        onLogout={() => {
          profile.logout();
          profile.navigate('/login');
        }}
      />

      <AddExhibitorRoleModal
        isOpen={switchOrExhibitor.showAddExhibitorModal}
        onClose={() => switchOrExhibitor.setShowAddExhibitorModal(false)}
        hasPassword={user.hasPassword !== false}
        exhibitorCompanyName={switchOrExhibitor.exhibitorCompanyName}
        setExhibitorCompanyName={switchOrExhibitor.setExhibitorCompanyName}
        exhibitorCategory={switchOrExhibitor.exhibitorCategory}
        setExhibitorCategory={switchOrExhibitor.setExhibitorCategory}
        exhibitorPhone={switchOrExhibitor.exhibitorPhone}
        setExhibitorPhone={switchOrExhibitor.setExhibitorPhone}
        exhibitorPassword={switchOrExhibitor.exhibitorPassword}
        setExhibitorPassword={switchOrExhibitor.setExhibitorPassword}
        isAddingExhibitor={switchOrExhibitor.isAddingExhibitor}
        addExhibitorError={switchOrExhibitor.addExhibitorError}
        addExhibitorSuccess={switchOrExhibitor.addExhibitorSuccess}
        onSubmit={switchOrExhibitor.handleAddExhibitorRole}
      />

      <SwitchWorkspaceModal
        isOpen={switchOrExhibitor.showSwitchModal}
        onClose={() => switchOrExhibitor.setShowSwitchModal(false)}
        targetSwitchRole={switchOrExhibitor.targetSwitchRole}
        hasPassword={user.hasPassword !== false}
        switchPassword={switchOrExhibitor.switchPassword}
        setSwitchPassword={switchOrExhibitor.setSwitchPassword}
        isSwitching={switchOrExhibitor.isSwitching}
        switchError={switchOrExhibitor.switchError}
        onSubmit={switchOrExhibitor.handleSwitchToWorkspace}
      />
    </div>
  );
};
