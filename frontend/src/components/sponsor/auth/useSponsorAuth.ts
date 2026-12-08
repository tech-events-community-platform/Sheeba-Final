import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { loginSchema, sponsorRegisterSchema, validateForm } from '../../../schemas';
import { uploadToCloudinary } from '../../../utils/cloudinary';

export const INDUSTRY_OPTIONS = [
  'Fintech & Financial Services',
  'Software & Cloud Infrastructure',
  'AI, Data & Machine Learning',
  'Edtech & Youth Skills',
  'Telecom & Connectivity',
  'Venture Capital & Innovation Funds',
  'Healthtech & Biotech',
  'Agritech & Supply Chain',
  'Creative Agency & Media',
  'Other',
];

export const PREDEFINED_LOCATIONS = [
  'Addis Ababa',
  'Hawassa',
  'Dire Dawa',
  'Bahir Dar',
  'Mekelle',
  'Adama',
  'Remote / Virtual',
];

export const useSponsorAuth = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const { user, isAuthenticated, loginSponsor, registerSponsor, loginSponsorWithGoogle } = useAuth();

  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [industryCategory, setIndustryCategory] = useState(INDUSTRY_OPTIONS[0]);
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [companyLogo, setCompanyLogo] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);

  const [sponsorshipObjectives, setSponsorshipObjectives] = useState<string[]>([]);
  const [targetAudience, setTargetAudience] = useState<string[]>([]);
  const [preferredEventCategories, setPreferredEventCategories] = useState<string[]>([]);
  const [skillsAndInterests, setSkillsAndInterests] = useState<string[]>([]);
  const [customSkillInput, setCustomSkillInput] = useState('');
  const [showOptionalPreferences, setShowOptionalPreferences] = useState(false);
  const [preferredLocations, setPreferredLocations] = useState<string[]>([]);
  const [budgetRange, setBudgetRange] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPendingReview, setIsPendingReview] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === 'SPONSOR') navigate('/sponsor', { replace: true });
      else if (user.role === 'ORGANIZER') navigate('/organizer', { replace: true });
      else if (user.role === 'ADMIN') navigate('/admin', { replace: true });
      else navigate('/app', { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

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

  const toggleSelection = (setter: React.Dispatch<React.SetStateAction<string[]>>, item: string) => {
    setter((prev) => (prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]));
  };

  const handleAddCustomSkill = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = customSkillInput.trim();
    if (!clean) return;
    if (clean.length > 50) return setErrorMsg('Skill tag must not exceed 50 characters.');
    if (!skillsAndInterests.includes(clean)) setSkillsAndInterests((prev) => [...prev, clean]);
    setCustomSkillInput('');
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkillsAndInterests((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setIsPendingReview(false);
    setIsLoading(true);
    try {
      if (authMode === 'login') {
        const validation = validateForm(loginSchema, { email, password, role: 'SPONSOR' });
        if (!validation.success) {
          setErrorMsg(Object.values(validation.errors || {})[0] || 'Invalid credentials.');
          return;
        }
        const loggedUser = await loginSponsor(email.trim(), password);
        navigate(loggedUser.role === 'SPONSOR' ? '/sponsor' : '/app');
      } else {
        const validation = validateForm(sponsorRegisterSchema, {
          fullName, email, password, companyName, industryCategory, companyPhone,
          companyWebsite: companyWebsite.trim() || undefined,
          companyDescription: companyDescription.trim(),
          companyLogo: companyLogo.trim() || undefined,
          sponsorshipObjectives, targetAudience, preferredEventCategories, skillsAndInterests,
          preferredLocations: preferredLocations.length > 0 ? preferredLocations : undefined,
          budgetRange: budgetRange ? Number(budgetRange) : undefined,
        });
        if (!validation.success) {
          setErrorMsg(Object.values(validation.errors || {})[0] || 'Please complete all required company and sponsorship preference fields.');
          return;
        }
        await registerSponsor({
          full_name: fullName.trim(), email: email.trim(), password, company_name: companyName.trim(),
          industry_category: industryCategory, company_phone: companyPhone.trim(),
          company_website: companyWebsite.trim() || undefined, company_description: companyDescription.trim(),
          company_logo: companyLogo.trim() || undefined, sponsorship_objectives: sponsorshipObjectives,
          target_audience: targetAudience, preferred_event_categories: preferredEventCategories,
          skills_and_interests: skillsAndInterests, preferred_locations: preferredLocations,
          budget_range: budgetRange ? Number(budgetRange) : undefined,
        });
        setIsPendingReview(true);
      }
    } catch (err: any) {
      const message = err.message || 'Authentication failed. Please verify your credentials.';
      if (err.isPendingApproval || message.toLowerCase().includes('reviewed shortly') || message.toLowerCase().includes('pending')) {
        setIsPendingReview(true);
      } else {
        setErrorMsg(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLoginSuccess = async (credential?: string) => {
    if (!credential) return;
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const loggedUser = await loginSponsorWithGoogle(credential, authMode === 'signup' ? 'register' : 'login', {
        company_name: companyName || fullName || 'Corporate Sponsor',
        industry_category: industryCategory,
        company_phone: companyPhone || undefined,
        company_website: companyWebsite || undefined,
        company_description: companyDescription || undefined,
        sponsorship_objectives: sponsorshipObjectives.length > 0 ? sponsorshipObjectives : undefined,
        target_audience: targetAudience.length > 0 ? targetAudience : undefined,
        preferred_event_categories: preferredEventCategories.length > 0 ? preferredEventCategories : undefined,
        skills_and_interests: skillsAndInterests.length > 0 ? skillsAndInterests : undefined,
      });
      if (loggedUser.role === 'SPONSOR') navigate('/sponsor');
    } catch (err: any) {
      if (err.isPendingApproval || err.message?.includes('reviewed shortly')) setIsPendingReview(true);
      else setErrorMsg(err.message || 'Google authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    authMode, setAuthMode, email, setEmail, password, setPassword, showPassword, setShowPassword,
    fullName, setFullName, companyName, setCompanyName, industryCategory, setIndustryCategory,
    companyPhone, setCompanyPhone, companyWebsite, setCompanyWebsite, companyDescription, setCompanyDescription,
    companyLogo, setCompanyLogo, isUploadingLogo, logoUploadError, sponsorshipObjectives, setSponsorshipObjectives,
    targetAudience, setTargetAudience, preferredEventCategories, setPreferredEventCategories,
    skillsAndInterests, setSkillsAndInterests, customSkillInput, setCustomSkillInput,
    showOptionalPreferences, setShowOptionalPreferences, preferredLocations, setPreferredLocations,
    budgetRange, setBudgetRange, isLoading, errorMsg, setErrorMsg, isPendingReview, setIsPendingReview,
    handleLogoUpload, toggleSelection, handleAddCustomSkill, handleRemoveSkill, handleSubmit, handleGoogleLoginSuccess,
  };
};
