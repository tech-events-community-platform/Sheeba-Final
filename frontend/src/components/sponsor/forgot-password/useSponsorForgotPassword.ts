import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../../services/api';
import {
  sponsorForgotOtpStep1Schema,
  sponsorForgotOtpStep2Schema,
  sponsorResetPasswordStep3Schema,
  validateForm,
} from '../../../schemas';

export function useSponsorForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;
    if (resendCooldown > 0) {
      interval = setInterval(() => {
        setResendCooldown((prev) => Math.max(0, prev - 1));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [resendCooldown]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const validation = validateForm(sponsorForgotOtpStep1Schema, { email });
    if (!validation.success) {
      setErrorMsg(validation.errors.email || 'Please enter your corporate work email.');
      return;
    }

    const cleanEmail = email.trim();
    setIsLoading(true);
    try {
      const res = await api.auth.sponsor.sendOtp(cleanEmail);
      setSuccessMsg(
        res.message || `A 6-digit verification code has been dispatched to ${cleanEmail}.`
      );
      setStep(2);
      setResendCooldown(60);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          'Failed to dispatch verification code. Please check the email and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isLoading) return;
    setErrorMsg(null);
    setIsLoading(true);

    try {
      const res = await api.auth.sponsor.sendOtp(email.trim());
      setSuccessMsg(res.message || 'A fresh 6-digit verification code has been sent.');
      setResendCooldown(60);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to resend code.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const validation = validateForm(sponsorForgotOtpStep2Schema, { otp });
    if (!validation.success) {
      setErrorMsg(
        validation.errors.otp || 'Please enter the complete 6-digit verification code.'
      );
      return;
    }

    const cleanOtp = otp.trim();
    setIsLoading(true);
    try {
      const res = await api.auth.sponsor.verifyOtp(email.trim(), cleanOtp);
      setSuccessMsg(res.message || 'Code verified successfully! Please enter your new password.');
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

    const validation = validateForm(sponsorResetPasswordStep3Schema, {
      newPassword,
      confirmPassword,
    });
    if (!validation.success) {
      setErrorMsg(
        validation.errors.newPassword ||
          validation.errors.confirmPassword ||
          'Invalid password.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.auth.sponsor.resetPassword(email.trim(), otp.trim(), newPassword);
      setSuccessMsg(
        res.message || 'Your password has been reset successfully! Redirecting to sign in...'
      );
      setTimeout(() => {
        navigate('/sponsor/auth');
      }, 1800);
    } catch (err: any) {
      setErrorMsg(
        err.message ||
          'Failed to update password. Please check the code or request a fresh OTP.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const resetToEmailStep = () => {
    setStep(1);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  return {
    step,
    email,
    setEmail,
    otp,
    setOtp,
    newPassword,
    setNewPassword,
    confirmPassword,
    setConfirmPassword,
    showPassword,
    setShowPassword,
    showConfirmPassword,
    setShowConfirmPassword,
    isLoading,
    errorMsg,
    successMsg,
    resendCooldown,
    handleSendOtp,
    handleResendOtp,
    handleVerifyOtp,
    handleResetPassword,
    resetToEmailStep,
  };
}
