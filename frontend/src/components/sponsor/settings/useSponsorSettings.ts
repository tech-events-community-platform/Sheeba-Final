import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import type { SponsorPreferences } from '../../../types/matching';
import { uploadToCloudinary } from '../../../utils/cloudinary';

export const useSponsorSettings = () => {
  const { user, refreshUser } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industryCategory, setIndustryCategory] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [companyLogo, setCompanyLogo] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [maxBudget, setMaxBudget] = useState<string>('');
  const [objectives, setObjectives] = useState<string[]>([]);
  const [targetAudience, setTargetAudience] = useState<string[]>([]);
  const [preferredCategories, setPreferredCategories] = useState<string[]>([]);
  const [skillsAndInterests, setSkillsAndInterests] = useState<string[]>([]);
  const [preferredLocations, setPreferredLocations] = useState<string[]>([]);
  const [preferredBenefits, setPreferredBenefits] = useState<string[]>([]);
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [customSkillInput, setCustomSkillInput] = useState('');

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
      setCompanyLogo(await uploadToCloudinary(file, { folder: 'sheeba_sponsor_logos' }));
    } catch (err: any) {
      setLogoUploadError(err.message || 'Failed to upload company logo.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage(null);
      const data = await api.sponsorship.getPreferences();
      setFullName((data as any).fullName || user?.name || '');
      setCompanyName(data.companyName || user?.companyName || user?.organization || '');
      setIndustryCategory(data.industryCategory || user?.industryCategory || 'Technology');
      setCompanyDescription(data.bio || user?.bio || '');
      const cleanAvatar =
        data.avatarUrl && !data.avatarUrl.includes('ui-avatars.com')
          ? data.avatarUrl
          : user?.avatarUrl && !user.avatarUrl.includes('ui-avatars.com')
          ? user.avatarUrl
          : '';
      setCompanyLogo(cleanAvatar || '');
      setCompanyWebsite(data.companyWebsite || user?.companyWebsite || '');
      setCompanyPhone(data.companyPhone || user?.companyPhone || user?.phone || '');

      const prefs: Partial<SponsorPreferences> = data.preferences || {};
      setObjectives(prefs.sponsorshipObjectives || []);
      setTargetAudience(prefs.targetAudience || []);
      setPreferredCategories(prefs.preferredEventCategories || prefs.preferredEventTypes || []);
      setSkillsAndInterests(prefs.targetSkills || prefs.targetInterests || []);
      setPreferredLocations(prefs.preferredLocations || []);
      setMaxBudget(prefs.maxBudget !== undefined && prefs.maxBudget !== null ? String(prefs.maxBudget) : '');
      setPreferredBenefits(prefs.preferredBenefits || []);
      setAdditionalNotes(prefs.additionalPreferences?.notes || prefs.additionalPreferences?.criteria || '');
    } catch (err: any) {
      console.error('Failed to load sponsor preferences', err);
      setErrorMessage(err.message || 'Failed to load sponsor preferences.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadSettings();
  }, []);

  const toggleArrayItem = (list: string[], setList: (val: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (trimmed && !skillsAndInterests.includes(trimmed)) {
      setSkillsAndInterests([...skillsAndInterests, trimmed]);
      setCustomSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    setSkillsAndInterests(skillsAndInterests.filter((s) => s !== skill));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMessage(null);
    setErrorMessage(null);

    if (companyLogo.trim()) {
      try { new URL(companyLogo.trim()); }
      catch { setErrorMessage('Company logo must be a valid URL (e.g. https://example.com/logo.png).'); setSaving(false); return; }
    }
    if (companyWebsite.trim()) {
      try { new URL(companyWebsite.trim().startsWith('http') ? companyWebsite.trim() : `https://${companyWebsite.trim()}`); }
      catch { setErrorMessage('Company website must be a valid URL.'); setSaving(false); return; }
    }

    try {
      await api.sponsorship.updatePreferences({
        fullName: fullName.trim() || undefined,
        companyName: companyName.trim() || undefined,
        industryCategory: industryCategory.trim() || undefined,
        companyDescription: companyDescription.trim(),
        companyLogo: companyLogo.trim() || null,
        companyWebsite: companyWebsite.trim() || null,
        companyPhone: companyPhone.trim() || null,
        sponsorshipObjectives: objectives,
        targetAudience,
        preferredEventCategories: preferredCategories,
        targetSkills: skillsAndInterests,
        targetInterests: Array.from(new Set([...skillsAndInterests, ...preferredCategories, industryCategory].filter(Boolean))),
        preferredLocations,
        maxBudget: maxBudget ? parseFloat(maxBudget) : null,
        preferredBenefits,
        additionalPreferences: additionalNotes.trim() ? { notes: additionalNotes.trim() } : {},
      });
      if (refreshUser) await refreshUser();
      setSuccessMessage('Sponsor settings and AI matching preferences updated successfully!');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err: any) {
      console.error('Failed to update sponsor preferences', err);
      setErrorMessage(err.message || 'Failed to update sponsor preferences.');
    } finally {
      setSaving(false);
    }
  };

  return {
    loading, saving, successMessage, errorMessage, fullName, setFullName, companyName, setCompanyName,
    industryCategory, setIndustryCategory, companyDescription, setCompanyDescription, companyLogo, setCompanyLogo,
    isUploadingLogo, logoUploadError, companyWebsite, setCompanyWebsite, companyPhone, setCompanyPhone,
    maxBudget, setMaxBudget, objectives, setObjectives, targetAudience, setTargetAudience,
    preferredCategories, setPreferredCategories, skillsAndInterests, setSkillsAndInterests,
    preferredLocations, setPreferredLocations, preferredBenefits, setPreferredBenefits,
    additionalNotes, setAdditionalNotes, customSkillInput, setCustomSkillInput,
    handleLogoUpload, toggleArrayItem, handleAddCustomSkill, handleRemoveSkill, handleSave,
  };
};
