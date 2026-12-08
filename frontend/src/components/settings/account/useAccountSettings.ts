import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import { switchRoleSchema, validateForm } from '../../../schemas';
import { uploadToCloudinary } from '../../../utils/cloudinary';
import { buildAccountProfilePayload, loadStoredSocials } from './accountProfileHelpers';

export function useAccountSettings() {
  const { user, logout, switchRole, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState(user?.name || '');
  const [organization, setOrganization] = useState(user?.organization || '');
  const [email] = useState(user?.email || '');
  const [applicantType, setApplicantType] = useState<'Organization / Institution' | 'Individual Organizer'>('Organization / Institution');
  const [organizationType, setOrganizationType] = useState('Company / Business');
  const [applicantPosition, setApplicantPosition] = useState('');
  const [phone, setPhone] = useState('');
  const [bio, setBio] = useState('');
  const [organizationWebsite, setOrganizationWebsite] = useState('');
  const [organizationLogo, setOrganizationLogo] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);

  const [telegram, setTelegram] = useState('');
  const [xHandle, setXHandle] = useState('');
  const [tiktok, setTiktok] = useState('');
  const [youtube, setYoutube] = useState('');
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isDangerZoneOpen, setIsDangerZoneOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [switchPassword, setSwitchPassword] = useState('');
  const [isSwitching, setIsSwitching] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setOrganization(user.organization || '');
      const rawType = (user.applicantType || '').toLowerCase();
      setApplicantType(rawType.includes('individual') ? 'Individual Organizer' : 'Organization / Institution');
      setOrganizationType(user.organizationType || 'Company / Business');
      setApplicantPosition(user.applicantPosition || '');
      setPhone(user.phone || '');
      setBio(user.organizationDescription || user.bio || user.personalIntroduction || '');
      setOrganizationWebsite(user.organizationWebsite || '');
      setOrganizationLogo(user.organizationLogo || (user.avatarUrl && !user.avatarUrl.includes('ui-avatars.com') ? user.avatarUrl : '') || '');

      const s = user.organizerSocials || user.socials || loadStoredSocials(user.id);
      if (s) {
        setTelegram(s.telegram || '');
        setXHandle(s.x || '');
        setTiktok(s.tiktok || '');
        setYoutube(s.youtube || '');
      }
    }
    if ((location.state as any)?.successMessage) {
      setSaveMsg((location.state as any).successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [user, location.state]);

  const handleSwitchToAttendee = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateForm(switchRoleSchema, { switchPassword });
    if (!validation.success) {
      setSwitchError(validation.errors.switchPassword || 'Please enter your account password.');
      return;
    }
    setIsSwitching(true);
    setSwitchError(null);
    try {
      await switchRole('ATTENDEE', switchPassword);
      setShowSwitchModal(false);
      navigate('/app');
    } catch (err: any) {
      setSwitchError(err.message || 'Authentication failed. Please verify your password.');
    } finally {
      setIsSwitching(false);
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      setLogoUploadError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLogoUploadError('Logo file size must not exceed 5MB.');
      return;
    }
    setIsUploadingLogo(true);
    setLogoUploadError(null);
    try {
      setOrganizationLogo(await uploadToCloudinary(file, { folder: 'sheeba_organization_logos' }));
    } catch (err: any) {
      setLogoUploadError(err.message || 'Failed to upload organization logo.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const isOrgUser = user.role === 'ORGANIZER';
    const isIndividual = applicantType === 'Individual Organizer';

    if (!name.trim()) { alert('Full Name is required.'); return; }
    if (!isIndividual && !organization.trim()) { alert('Organization Name is required.'); return; }
    if (organizationWebsite && organizationWebsite.trim()) {
      try {
        new URL(organizationWebsite.trim().startsWith('http') ? organizationWebsite.trim() : `https://${organizationWebsite.trim()}`);
      } catch {
        alert('Please enter a valid website URL.');
        return;
      }
    }

    setIsSavingProfile(true);
    setSaveMsg(null);
    try {
      const socialsData = { telegram: telegram.trim(), x: xHandle.trim(), tiktok: tiktok.trim(), youtube: youtube.trim() };
      const payload = buildAccountProfilePayload({
        isOrgUser, isIndividual, name, organization, applicantType, organizationType,
        applicantPosition, phone, bio, organizationWebsite, organizationLogo, socialsData,
      });
      await api.account.updateProfile(user.id, payload);
      localStorage.setItem(`sheeba_organizer_socials_${user.id}`, JSON.stringify(socialsData));
      localStorage.setItem('sheeba_organizer_socials', JSON.stringify(socialsData));
      if (refreshUser) await refreshUser();
      setSaveMsg(isOrgUser ? 'Organizer profile & onboarding information updated successfully!' : 'Profile & socials updated successfully.');
      setTimeout(() => setSaveMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    setDeleteError(null);
    try {
      await api.account.deleteAccount(user.id);
      logout();
      navigate('/');
    } catch (err: any) {
      setDeleteError(err.message || 'Cannot delete account: You have upcoming or ongoing events. Complete or cancel them first.');
    }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  return {
    user, name, setName, organization, setOrganization, email, applicantType, setApplicantType,
    organizationType, setOrganizationType, applicantPosition, setApplicantPosition, phone, setPhone,
    bio, setBio, organizationWebsite, setOrganizationWebsite, organizationLogo, setOrganizationLogo,
    isUploadingLogo, logoUploadError, setLogoUploadError, telegram, setTelegram, xHandle, setXHandle,
    tiktok, setTiktok, youtube, setYoutube, saveMsg, deleteError, setDeleteError, isSavingProfile,
    isDangerZoneOpen, setIsDangerZoneOpen, showDeleteConfirm, setShowDeleteConfirm, showSwitchModal,
    setShowSwitchModal, switchPassword, setSwitchPassword, isSwitching, switchError, setSwitchError,
    handleSwitchToAttendee, handleLogoUpload, handleSaveProfile, handleDeleteAccount, handleLogout,
  };
}
