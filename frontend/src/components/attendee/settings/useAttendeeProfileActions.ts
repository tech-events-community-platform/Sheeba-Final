import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import type { ProfileVisibility } from '../../../types/user';
import {
  attendeeProfileFormSchema,
  updateVisibilityFormSchema,
  validateForm,
} from '../../../schemas';

export function useAttendeeProfileActions() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [visibility, setVisibility] = useState<ProfileVisibility>(user?.visibility || 'public');

  const [emailReminders, setEmailReminders] = useState(true);
  const [badgeAlerts, setBadgeAlerts] = useState(true);

  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isDangerZoneOpen, setIsDangerZoneOpen] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setBio(user.bio || '');
      setVisibility(user.visibility || 'public');
    }

    if ((location.state as any)?.successMessage) {
      setSaveMsg((location.state as any).successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [user, location.state]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const profileData = {
      name: name.trim(),
      phone: phone.trim(),
      bio: bio.trim(),
      visibility,
    };

    const validation = validateForm(attendeeProfileFormSchema, profileData);
    if (!validation.success) {
      const firstError = Object.values(validation.errors)[0] || 'Invalid profile data.';
      alert(firstError);
      return;
    }

    setIsSavingProfile(true);
    setSaveMsg(null);
    try {
      await api.userAccount.updateProfile(user.id, profileData);
      if (refreshUser) await refreshUser();
      setSaveMsg('Your attendee profile has been updated successfully.');
      setTimeout(() => setSaveMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to update profile.');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleVisibilityChange = async (newVisibility: ProfileVisibility) => {
    const validation = validateForm(updateVisibilityFormSchema, { visibility: newVisibility });
    if (!validation.success) {
      console.warn('Invalid visibility:', validation.errors);
      return;
    }

    setVisibility(newVisibility);
    if (!user) return;
    try {
      await api.userAccount.updateVisibility(user.id, newVisibility);
      if (refreshUser) await refreshUser();
      setSaveMsg(`Profile visibility set to ${newVisibility}.`);
      setTimeout(() => setSaveMsg(null), 3000);
    } catch (err: any) {
      console.error('Failed to update visibility:', err);
    }
  };

  const handleExport = async (format: 'json' | 'csv') => {
    if (!user) return;
    setIsExporting(true);
    try {
      await api.userAccount.exportFullUserData(user.id, format);
      setSaveMsg(`Downloaded your attendance and badge data (${format.toUpperCase()}).`);
      setTimeout(() => setSaveMsg(null), 3500);
    } catch (err: any) {
      alert('Failed to export data: ' + err.message);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    if (deleteConfirmText.trim().toUpperCase() !== 'DELETE') {
      setDeleteError('Please type DELETE to confirm account removal.');
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);
    try {
      await api.userAccount.deleteAccount(user.id);
      await logout();
      navigate('/');
    } catch (err: any) {
      setDeleteError(err.message || 'Failed to delete account. Please try again.');
      setIsDeleting(false);
    }
  };

  return {
    user,
    logout,
    navigate,
    name,
    setName,
    email,
    phone,
    setPhone,
    bio,
    setBio,
    visibility,
    emailReminders,
    setEmailReminders,
    badgeAlerts,
    setBadgeAlerts,
    saveMsg,
    isSavingProfile,
    isExporting,
    isDangerZoneOpen,
    setIsDangerZoneOpen,
    showDeleteConfirm,
    setShowDeleteConfirm,
    deleteConfirmText,
    setDeleteConfirmText,
    deleteError,
    setDeleteError,
    isDeleting,
    handleSaveProfile,
    handleVisibilityChange,
    handleExport,
    handleDeleteAccount,
  };
}
