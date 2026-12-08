import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import { api } from '../../../services/api';
import { verifyRegistrationOtpSchema, validateForm } from '../../../schemas';

export const formatOtpCountdown = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export function useVerifyOtp() {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyRegistrationOtp } = useAuth();

  const stateEmail =
    location.state?.email ||
    (typeof window !== 'undefined' ? sessionStorage.getItem('sheeba_pending_otp_email') || '' : '');
  const redirectTarget =
    location.state?.redirect ||
    (typeof window !== 'undefined' ? sessionStorage.getItem('sheeba_pending_otp_redirect') || '/app' : '/app');

  const [email, setEmail] = useState<string>(stateEmail);
  const [otp, setOtp] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(180);
  const [resendCooldown, setResendCooldown] = useState<number>(60);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let cooldownTimer: any = null;
    if (resendCooldown > 0) {
      cooldownTimer = setInterval(() => {
        setResendCooldown((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => {
      if (cooldownTimer) clearInterval(cooldownTimer);
    };
  }, [resendCooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (timeLeft <= 0) {
      setErrorMsg('Your verification code has expired (3-minute limit). Please click "Resend Code" to receive a fresh code.');
      return;
    }

    const validation = validateForm(verifyRegistrationOtpSchema, { email, otp });
    if (!validation.success) {
      setErrorMsg(validation.errors.otp || validation.errors.email || 'Please enter the complete 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    try {
      await verifyRegistrationOtp(email.trim(), otp.trim());
      sessionStorage.removeItem('sheeba_pending_otp_email');
      sessionStorage.removeItem('sheeba_pending_otp_redirect');
      setSuccessMsg('Account verified successfully! Redirecting...');
      setTimeout(() => {
        navigate(redirectTarget, { replace: true });
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Verification failed. Please check the code and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;
    if (!email) {
      setErrorMsg('Please provide your email address to resend the code.');
      return;
    }

    setErrorMsg(null);
    setIsLoading(true);
    try {
      const res = await api.auth.resendRegistrationOtp(email.trim());
      setSuccessMsg(res.message || 'A fresh 6-digit verification code has been dispatched to your email.');
      setTimeLeft(180);
      setResendCooldown(60);
      setOtp('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to resend verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    stateEmail,
    email, setEmail,
    otp, setOtp,
    isLoading,
    errorMsg,
    successMsg,
    timeLeft,
    resendCooldown,
    handleVerify,
    handleResend,
  };
}
