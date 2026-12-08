import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import type { UserRole } from '../../../types/user';
import { registerSchema, validateForm } from '../../../schemas';
import { uploadToCloudinary } from '../../../utils/cloudinary';
import { buildRegisterPayloads } from './registerHelpers';

export function useRegisterForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect');
  const roleParam = searchParams.get('role');
  const { user, isAuthenticated, loginWithGoogle, register } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>(
    roleParam?.toUpperCase() === 'ORGANIZER' ? 'ORGANIZER' : 'ATTENDEE'
  );
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [applicantType, setApplicantType] = useState<'Individual Organizer' | 'Organization / Institution'>('Individual Organizer');
  const [personalIntroduction, setPersonalIntroduction] = useState('');
  const [organization, setOrganization] = useState('');
  const [organizationType, setOrganizationType] = useState<string>('University / Educational Institution');
  const [applicantPosition, setApplicantPosition] = useState('');
  const [organizationDescription, setOrganizationDescription] = useState('');
  const [organizationWebsite, setOrganizationWebsite] = useState('');
  const [organizationLogo, setOrganizationLogo] = useState('');
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && user) {
      if (redirectTarget) navigate(redirectTarget, { replace: true });
      else if (user.role === 'ORGANIZER') navigate('/organizer', { replace: true });
      else if (user.role === 'ADMIN') navigate('/admin', { replace: true });
      else navigate('/app', { replace: true });
    }
  }, [isAuthenticated, user, navigate, redirectTarget]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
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
      const url = await uploadToCloudinary(file, { folder: 'sheeba_organization_logos' });
      setOrganizationLogo(url);
    } catch (err: any) {
      setLogoUploadError(err.message || 'Failed to upload organization logo.');
    } finally {
      setIsUploadingLogo(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const { isOrg, trimmedOrg, validationPayload, apiPayload } = buildRegisterPayloads({
      fullName, email, phone, password, confirmPassword, selectedRole,
      applicantType, personalIntroduction, organization, organizationType,
      applicantPosition, organizationDescription, organizationWebsite, organizationLogo,
    });

    const validation = validateForm(registerSchema, validationPayload);
    if (!validation.success) {
      const firstError = Object.values(validation.errors || {})[0] || 'Please complete all required fields.';
      setErrorMsg(firstError);
      return;
    }

    setIsLoading(true);
    try {
      const res = await register(apiPayload);
      if (res.isPendingApproval || selectedRole === 'ORGANIZER') {
        navigate('/pending-approval', {
          state: {
            email: email.trim(),
            name: fullName.trim(),
            organization: isOrg ? trimmedOrg : fullName.trim(),
          },
        });
      } else {
        sessionStorage.setItem('sheeba_pending_otp_email', email.trim());
        if (redirectTarget) sessionStorage.setItem('sheeba_pending_otp_redirect', redirectTarget);
        navigate('/verify-otp', { state: { email: email.trim(), redirect: redirectTarget } });
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    if (!credential) return;
    try {
      setIsLoading(true);
      setErrorMsg(null);
      await loginWithGoogle(credential, selectedRole, 'register');
      if (selectedRole === 'ORGANIZER') {
        navigate('/app/settings', {
          state: {
            infoMessage: 'Welcome to Sheeba! Your account is active. To become an Event Organizer, please complete the Organizer Application below.',
          },
        });
      } else {
        navigate(redirectTarget || '/app');
      }
    } catch (err: any) {
      console.error('Google Registration Error:', err);
      setErrorMsg(err.message || 'Google registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    redirectTarget, selectedRole, setSelectedRole, fullName, setFullName,
    email, setEmail, phone, setPhone, password, setPassword,
    confirmPassword, setConfirmPassword, showPassword, setShowPassword,
    showConfirmPassword, setShowConfirmPassword, applicantType, setApplicantType,
    personalIntroduction, setPersonalIntroduction, organization, setOrganization,
    organizationType, setOrganizationType, applicantPosition, setApplicantPosition,
    organizationDescription, setOrganizationDescription,
    organizationWebsite, setOrganizationWebsite,
    organizationLogo, setOrganizationLogo, isUploadingLogo, logoUploadError,
    isLoading, errorMsg, setErrorMsg, handleLogoUpload, handleRegister, handleGoogleSuccess,
  };
}
