import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { uploadToCloudinary } from '../../../utils/cloudinary';

export const useExhibitorAuth = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { login, register, user, addExhibitorRole, logout } = useAuth();
  const initialMode = searchParams.get('mode');
  const [isLogin, setIsLogin] = useState(initialMode !== 'register' && initialMode !== 'signup');
  const [showPassword, setShowPassword] = useState(false);
  const [wantsNewAccount, setWantsNewAccount] = useState(false);

  const [companyName, setCompanyName] = useState(user?.companyName || user?.organization || '');
  const [category, setCategory] = useState(user?.industryCategory || 'Tech & Software');
  const [contactName, setContactName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || user?.companyPhone || '');
  const [password, setPassword] = useState('');
  const [companyLogo, setCompanyLogo] = useState(user?.avatarUrl || '');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showAddRoleFlow, setShowAddRoleFlow] = useState(false);

  const getSafeReturnDestination = useCallback((): string => {
    const rawReturn = (location.state as any)?.returnTo || searchParams.get('returnTo');
    const rawEventId = (location.state as any)?.eventId || searchParams.get('eventId');
    let targetPath = '/exhibitor';
    if (rawReturn && typeof rawReturn === 'string' && rawReturn.startsWith('/') && !rawReturn.startsWith('//')) {
      targetPath = rawReturn;
    }
    if (rawEventId && typeof rawEventId === 'string' && /^[a-zA-Z0-9_-]+$/.test(rawEventId)) {
      const separator = targetPath.includes('?') ? '&' : '?';
      return `${targetPath}${separator}applyEventId=${encodeURIComponent(rawEventId)}`;
    }
    return targetPath;
  }, [location.state, searchParams]);

  useEffect(() => {
    if (user && (user.isExhibitor || user.roles?.includes('EXHIBITOR'))) {
      navigate(getSafeReturnDestination(), { replace: true });
    }
  }, [user]);

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'register' || mode === 'signup') {
      setIsLogin(false);
      setShowAddRoleFlow(false);
      setWantsNewAccount(true);
    } else if (mode === 'login') {
      setIsLogin(true);
      setShowAddRoleFlow(false);
    }
  }, [searchParams]);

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

  const handleAddExhibitorRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      if (!companyName.trim()) return setError('Company / Organization name is required.');
      if (!companyLogo && !user?.avatarUrl) return setError('Company logo is required. Please upload your company logo.');
      if (user?.hasPassword !== false && (!password || password.length < 6)) return setError('Password must be at least 6 characters.');

      if (!user) {
        try {
          await login(email.trim().toLowerCase(), password, 'attendee');
        } catch {
          return setError('Incorrect email or password for existing account. If you are creating a brand new account, please click "Create New Exhibitor Account" below.');
        }
      }

      await addExhibitorRole({
        companyName: companyName.trim(),
        industryCategory: category,
        companyPhone: phone.trim() || undefined,
        password: password || undefined,
        companyLogo: companyLogo || user?.avatarUrl,
        logoUrl: companyLogo || user?.avatarUrl,
      });

      if (password) {
        try { await login(email.trim().toLowerCase(), password, 'exhibitor'); } catch { /* noop */ }
      }

      setSuccessMessage('Exhibitor role successfully activated! Redirecting to Exhibitor Workspace...');
      setTimeout(() => navigate(getSafeReturnDestination(), { replace: true }), 1200);
    } catch (err: any) {
      setError(err.message || 'Failed to add exhibitor role. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      if (isLogin) {
        await login(email.trim(), password, 'exhibitor');
        navigate(getSafeReturnDestination(), { replace: true });
        return;
      }
      if (!companyName.trim()) return setError('Company / Organization name is required.');
      if (!contactName.trim()) return setError('Representative contact name is required.');
      if (!companyLogo) return setError('Company logo is required. Please upload your company logo.');
      if (!password || password.length < 6) return setError('Password must be at least 6 characters.');

      const res = await register({
        email: email.trim().toLowerCase(),
        password,
        full_name: contactName.trim(),
        organization: companyName.trim(),
        phone: phone.trim() || undefined,
        role: 'EXHIBITOR',
        industry_category: category,
        avatar_url: companyLogo,
        companyLogo,
        company_logo: companyLogo,
        organization_logo: companyLogo,
      } as any);

      if (res.requireOtp) {
        sessionStorage.setItem('sheeba_pending_otp_email', email.trim().toLowerCase());
        sessionStorage.setItem('sheeba_pending_otp_redirect', getSafeReturnDestination());
        return navigate(`/verify-otp?email=${encodeURIComponent(email.trim().toLowerCase())}`);
      }
      if (res.isPendingApproval) return navigate('/pending-approval');
      navigate(getSafeReturnDestination(), { replace: true });
    } catch (err: any) {
      const errCode = err.code || err.data?.code || err.data?.error;
      if (errCode === 'EXHIBITOR_EMAIL_EXISTS' || err.requiresExhibitorRoleAdd || err.data?.requiresExhibitorRoleAdd) {
        setShowAddRoleFlow(true);
        return setError(null);
      }
      if (errCode === 'EXHIBITOR_ROLE_NOT_ACTIVATED' || err.requiresExhibitorRegistration || err.data?.requiresExhibitorRegistration) {
        return setError('Your account is not currently registered as an exhibitor. Please add the Exhibitor role to access the Exhibitor Workspace.');
      }
      setError(err.message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const isExistingUserWithoutExhibitor = !!user && !user.isExhibitor && !user.roles?.includes('EXHIBITOR');

  return {
    user, logout, isLogin, setIsLogin, showPassword, setShowPassword, setWantsNewAccount,
    companyName, setCompanyName, category, setCategory, contactName, setContactName,
    email, setEmail, phone, setPhone, password, setPassword, companyLogo, setCompanyLogo,
    isUploadingLogo, logoUploadError, loading, error, setError, successMessage,
    showAddRoleFlow, setShowAddRoleFlow,
    showRoleUpgrade: showAddRoleFlow || (isExistingUserWithoutExhibitor && !wantsNewAccount),
    handleLogoUpload, handleAddExhibitorRole, handleSubmit,
  };
};
