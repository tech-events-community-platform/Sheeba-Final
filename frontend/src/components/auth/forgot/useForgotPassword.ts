import { useState, useEffect } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { api } from '../../../services/api';
import {
  forgotOtpStep1Schema,
  forgotOtpStep2Schema,
  resetPasswordStep3Schema,
  validateForm,
} from '../../../schemas';

export const formatCountdownTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
};

export function useForgotPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const tokenFromUrl = searchParams.get('token') || '';
  const emailFromUrl = searchParams.get('email') || (location.state as any)?.email || '';

  const [step, setStep] = useState<1 | 2 | 3>(tokenFromUrl ? 3 : 1);
  const resetToken = tokenFromUrl;
  const [email, setEmail] = useState<string>(emailFromUrl);
  const [otp, setOtp] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState<boolean>(false);

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(180);
  const [resendCooldown, setResendCooldown] = useState<number>(0);

  useEffect(() => {
    let timer: any = null;
    if (step === 2 && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [step, timeLeft]);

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

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const validation = validateForm(forgotOtpStep1Schema, { email });
    if (!validation.success) {
      setErrorMsg(validation.errors.email || 'Please enter a valid email address.');
      return;
    }

    const cleanEmail = email.trim();
    setIsLoading(true);
    try {
      const res = await api.auth.forgotPassword(cleanEmail);
      setSuccessMsg(res.message || `A 6-digit verification code has been dispatched to ${cleanEmail}.`);
      setStep(2);
      setTimeLeft(180);
      setResendCooldown(60);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to dispatch verification code. Please check your email and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await api.auth.forgotPassword(email.trim());
      setSuccessMsg(res.message || 'A fresh 6-digit verification code has been dispatched.');
      setTimeLeft(180);
      setResendCooldown(60);
      setOtp('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to resend verification code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (timeLeft <= 0) {
      setErrorMsg('Verification code has expired (3-minute limit). Please click "Resend Code".');
      return;
    }

    const validation = validateForm(forgotOtpStep2Schema, { otp });
    if (!validation.success) {
      setErrorMsg(validation.errors.otp || 'Please enter the complete 6-digit verification code.');
      return;
    }

    const cleanOtp = otp.trim();
    setIsLoading(true);
    try {
      const res = await api.auth.verifyOtp(email.trim(), cleanOtp);
      setSuccessMsg(res.message || 'Code verified successfully! Enter your new password below.');
      setStep(3);
    } catch (err: any) {
      setErrorMsg(err.message || 'Invalid or expired verification code. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const validation = validateForm(resetPasswordStep3Schema, { newPassword, confirmPassword });
    if (!validation.success) {
      setErrorMsg(validation.errors.newPassword || validation.errors.confirmPassword || 'Invalid password.');
      return;
    }

    setIsLoading(true);
    try {
      if (resetToken) {
        const res = await api.auth.resetPassword(resetToken, newPassword);
        setSuccessMsg(res.message || 'Your password has been set successfully! Redirecting to sign in...');
      } else {
        const res = await api.auth.resetPasswordWithOtp({
          email: email.trim(),
          otp: otp.trim(),
          newPassword,
        });
        setSuccessMsg(res.message || 'Your password has been changed successfully! Redirecting to sign in...');
      }

      setTimeout(() => {
        navigate('/login', {
          state: {
            successMessage: 'Your password has been set successfully. You may now sign in with your password to view your event details and QR code.',
          },
        });
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to set password. The link may have expired or is invalid.');
    } finally {
      setIsLoading(false);
    }
  };

  return {
    step, setStep,
    resetToken,
    email, setEmail,
    otp, setOtp,
    newPassword, setNewPassword,
    confirmPassword, setConfirmPassword,
    showPassword, setShowPassword,
    showConfirmPassword, setShowConfirmPassword,
    isLoading,
    errorMsg,
    successMsg,
    timeLeft,
    resendCooldown,
    handleSendOtp,
    handleResendOtp,
    handleVerifyOtp,
    handleResetPassword,
  };
}
