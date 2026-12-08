import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import { uploadToCloudinary } from '../../../utils/cloudinary';

export const useExhibitorSettings = () => {
  const { user, refreshUser, switchRole } = useAuth();
  const navigate = useNavigate();

  const [switchTargetRole, setSwitchTargetRole] = useState<'ATTENDEE' | 'ORGANIZER'>('ATTENDEE');
  const [showSwitchModal, setShowSwitchModal] = useState(false);
  const [switchPassword, setSwitchPassword] = useState('');
  const [isSwitching, setIsSwitching] = useState(false);
  const [switchError, setSwitchError] = useState<string | null>(null);

  const [companyName, setCompanyName] = useState(user?.companyName || user?.organization || '');
  const [industryCategory, setIndustryCategory] = useState(user?.industryCategory || 'Tech & Software');
  const [contactName, setContactName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.companyPhone || user?.phone || '');
  const [website, setWebsite] = useState(user?.companyWebsite || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [companyLogo, setCompanyLogo] = useState(user?.avatarUrl || '');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      if (user.companyName || user.organization) setCompanyName(user.companyName || user.organization || '');
      if (user.industryCategory) setIndustryCategory(user.industryCategory);
      if (user.name) setContactName(user.name);
      if (user.companyPhone || user.phone) setPhone(user.companyPhone || user.phone || '');
      if (user.companyWebsite) setWebsite(user.companyWebsite);
      if (user.bio) setBio(user.bio);
      if (user.avatarUrl) setCompanyLogo(user.avatarUrl);
    }
  }, [user]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      return setLogoUploadError('Please select a valid image file (PNG, JPG, or WebP).');
    }
    if (file.size > 5 * 1024 * 1024) return setLogoUploadError('Logo file size must not exceed 5MB.');
    setIsUploadingLogo(true);
    setLogoUploadError(null);
    try {
      setCompanyLogo(await uploadToCloudinary(file, { folder: 'sheeba_exhibitor_logos' }));
    } catch (err: any) {
      setLogoUploadError(err.message || 'Failed to upload company logo.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleSwitchWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (user.hasPassword !== false && !switchPassword) return setSwitchError('Please enter your account password.');
    setIsSwitching(true);
    setSwitchError(null);
    try {
      await switchRole(switchTargetRole, switchPassword || undefined);
      setShowSwitchModal(false);
      navigate(switchTargetRole === 'ORGANIZER' ? '/organizer' : '/attendee/events');
    } catch (err: any) {
      setSwitchError(err.message || 'Authentication failed. Please verify your password.');
    } finally {
      setIsSwitching(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.users.updateProfile({
        name: contactName.trim(), phone: phone.trim(), bio: bio.trim(),
        companyName: companyName.trim(), organization: companyName.trim(),
        industryCategory: industryCategory.trim(), companyPhone: phone.trim(),
        companyWebsite: website.trim(),
        avatarUrl: companyLogo.trim() || undefined,
        avatar_url: companyLogo.trim() || undefined,
      });
      if (refreshUser) await refreshUser();
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to update exhibitor profile.');
    } finally {
      setSaving(false);
    }
  };

  const openSwitchModal = (role: 'ATTENDEE' | 'ORGANIZER') => {
    setSwitchTargetRole(role);
    setShowSwitchModal(true);
    setSwitchPassword('');
    setSwitchError(null);
  };

  return {
    user, switchTargetRole, showSwitchModal, setShowSwitchModal, switchPassword, setSwitchPassword,
    isSwitching, switchError, companyName, setCompanyName, industryCategory, setIndustryCategory,
    contactName, setContactName, email, phone, setPhone, website, setWebsite, bio, setBio,
    companyLogo, setCompanyLogo, isUploadingLogo, logoUploadError, isSaved, saving, error,
    handleLogoUpload, handleSwitchWorkspace, handleSave, openSwitchModal,
  };
};
