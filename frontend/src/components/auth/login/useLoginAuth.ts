import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { loginSchema, registerSchema, validateForm } from '../../../schemas';

export function getSafeRedirectUrl(target: string | null | undefined): string | null {
  if (!target || typeof target !== 'string') return null;
  const trimmed = target.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.startsWith('/\\')) {
    try {
      const dummyUrl = new URL(trimmed, 'http://localhost');
      return dummyUrl.pathname + dummyUrl.search + dummyUrl.hash;
    } catch {
      return null;
    }
  }
  return null;
}

export function useLoginAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { user, isAuthenticated, login, loginWithGoogle, register } = useAuth();

  const fromState = (location.state as any)?.from;
  const statePath =
    typeof fromState === 'string'
      ? fromState
      : fromState?.pathname
      ? `${fromState.pathname}${fromState.search || ''}`
      : null;

  const rawRedirect =
    searchParams.get('redirect') ||
    statePath ||
    (searchParams.get('role') === 'scanner' ? '/scanner' : null);
  const redirectTarget = getSafeRedirectUrl(rawRedirect);

  const isRegisterRoute = location.pathname === '/register';
  const initialMode =
    searchParams.get('mode') === 'signup' || isRegisterRoute ? 'signup' : 'login';
  const initialRole =
    searchParams.get('role')?.toUpperCase() === 'ORGANIZER' ||
    searchParams.get('portal') === 'organizer'
      ? 'ORGANIZER'
      : 'ATTENDEE';

  const [authMode, setAuthMode] = useState<'login' | 'signup'>(initialMode);
  const [loginRole, setLoginRole] = useState<'ATTENDEE' | 'ORGANIZER'>(initialRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [organization, setOrganization] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isPendingNotice, setIsPendingNotice] = useState(false);

  const routeAfterAuth = (loggedUser: { role: string; mustChangePassword?: boolean }, replace = false) => {
    if (loggedUser.mustChangePassword) {
      navigate('/app/change-password', { replace });
      return;
    }
    if (redirectTarget) navigate(redirectTarget, { replace });
    else if (loggedUser.role === 'ORGANIZER') navigate('/organizer', { replace });
    else if (loggedUser.role === 'ADMIN') navigate('/admin', { replace });
    else navigate('/app', { replace });
  };

  useEffect(() => {
    const mode = searchParams.get('mode');
    if (mode === 'signup' || location.pathname === '/register') setAuthMode('signup');
    else if (mode === 'login') setAuthMode('login');

    const roleParam = searchParams.get('role');
    if (roleParam?.toUpperCase() === 'ORGANIZER' || searchParams.get('portal') === 'organizer') {
      setLoginRole('ORGANIZER');
    }

    if ((location.state as any)?.error) setErrorMsg((location.state as any).error);
    if ((location.state as any)?.successMessage) {
      setSuccessMsg((location.state as any).successMessage);
      window.history.replaceState({}, document.title);
    }
  }, [searchParams, location.pathname, location.state]);

  useEffect(() => {
    if (isAuthenticated && user) {
      routeAfterAuth(user, true);
    }
  }, [isAuthenticated, user, navigate, redirectTarget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setIsPendingNotice(false);
    setIsLoading(true);

    try {
      if (authMode === 'login') {
        const validation = validateForm(loginSchema, { email, password, role: loginRole });
        if (!validation.success) {
          setErrorMsg(Object.values(validation.errors || {})[0] || 'Invalid credentials.');
          setIsLoading(false);
          return;
        }
        const loggedUser = await login(email.trim(), password, loginRole);
        routeAfterAuth(loggedUser);
      } else {
        const validation = validateForm(registerSchema, {
          email,
          password,
          fullName,
          full_name: fullName,
          role: loginRole,
          organization: loginRole === 'ORGANIZER' ? organization.trim() || undefined : undefined,
        });
        if (!validation.success) {
          setErrorMsg(
            Object.values(validation.errors || {})[0] || 'Please complete all required fields.'
          );
          setIsLoading(false);
          return;
        }

        const res = await register({
          email: email.trim(),
          password,
          full_name: fullName.trim(),
          role: loginRole,
          organization: loginRole === 'ORGANIZER' ? organization.trim() || undefined : undefined,
        });

        if (res?.isPendingApproval || loginRole === 'ORGANIZER') {
          navigate('/pending-approval', {
            state: { email: email.trim(), name: fullName.trim(), organization: organization.trim() },
          });
        } else {
          sessionStorage.setItem('sheeba_pending_otp_email', email.trim());
          if (redirectTarget) sessionStorage.setItem('sheeba_pending_otp_redirect', redirectTarget);
          navigate('/verify-otp', { state: { email: email.trim(), redirect: redirectTarget } });
        }
      }
    } catch (err: any) {
      const message = err.message || 'Authentication failed. Please verify your credentials.';
      if (
        err.isPendingApproval ||
        (message.toLowerCase().includes('1 hour') &&
          !message.toLowerCase().includes('password') &&
          !message.toLowerCase().includes('incorrect'))
      ) {
        setIsPendingNotice(true);
        setErrorMsg('Your organizer registration is pending admin approval.');
      } else {
        setIsPendingNotice(false);
        setErrorMsg(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    if (!credential) return;
    try {
      setIsLoading(true);
      setErrorMsg(null);
      const loggedUser = await loginWithGoogle(
        credential,
        loginRole,
        authMode === 'signup' ? 'register' : 'login'
      );
      routeAfterAuth(loggedUser);
    } catch (err: any) {
      console.error('Google Auth Error:', err);
      setErrorMsg(err.message || 'Google authentication failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    navigate, redirectTarget, authMode, setAuthMode, loginRole, setLoginRole,
    email, setEmail, password, setPassword, showPassword, setShowPassword,
    fullName, setFullName, organization, setOrganization, isLoading,
    errorMsg, setErrorMsg, successMsg, isPendingNotice, setIsPendingNotice,
    handleSubmit, handleGoogleSuccess,
  };
}
