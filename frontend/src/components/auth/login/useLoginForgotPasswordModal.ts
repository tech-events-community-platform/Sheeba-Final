import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import {
  forgotOtpStep1Schema,
  forgotOtpStep2Schema,
  resetPasswordStep3Schema,
  validateForm,
} from '../../../schemas';

export function useLoginForgotPasswordModal(onResetSuccess: (msg: string) => void) {
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2 | 3>(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);
  const [forgotTimeLeft, setForgotTimeLeft] = useState<number>(180);
  const [forgotResendCooldown, setForgotResendCooldown] = useState<number>(0);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | null = null;
    if (showForgotModal && forgotStep === 2 && forgotTimeLeft > 0) {
      timer = setInterval(() => setForgotTimeLeft((prev) => Math.max(0, prev - 1)), 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [showForgotModal, forgotStep, forgotTimeLeft]);

  useEffect(() => {
    let cooldownTimer: ReturnType<typeof setInterval> | null = null;
    if (forgotResendCooldown > 0) {
      cooldownTimer = setInterval(
        () => setForgotResendCooldown((prev) => Math.max(0, prev - 1)),
        1000
      );
    }
    return () => {
      if (cooldownTimer) clearInterval(cooldownTimer);
    };
  }, [forgotResendCooldown]);

  const resetForgotModal = () => {
    setShowForgotModal(false);
    setForgotStep(1);
    setForgotEmail('');
    setForgotOtp('');
    setForgotNewPassword('');
    setForgotConfirmPassword('');
    setForgotError(null);
    setForgotSuccess(null);
    setForgotTimeLeft(180);
    setForgotResendCooldown(0);
  };

  const handleForgotStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);
    const validation = validateForm(forgotOtpStep1Schema, { email: forgotEmail });
    if (!validation.success) {
      setForgotError(validation.errors.email || 'Please enter a valid email address.');
      return;
    }
    setForgotLoading(true);
    try {
      const res = await api.auth.forgotPassword(forgotEmail.trim());
      setForgotSuccess(
        res.message || 'A 6-digit verification code has been dispatched to your email.'
      );
      setForgotStep(2);
      setForgotTimeLeft(180);
      setForgotResendCooldown(60);
    } catch (err: any) {
      setForgotError(err.message || 'Failed to dispatch verification code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);
    if (forgotTimeLeft <= 0) {
      setForgotError('Verification code has expired (3-minute limit). Please click Resend Code.');
      return;
    }
    const validation = validateForm(forgotOtpStep2Schema, { otp: forgotOtp });
    if (!validation.success) {
      setForgotError(validation.errors.otp || 'Please enter the complete 6-digit verification code.');
      return;
    }
    setForgotLoading(true);
    try {
      const res = await api.auth.verifyOtp(forgotEmail.trim(), forgotOtp.trim());
      setForgotSuccess(
        res.message || 'Code verified successfully! Enter your new password below.'
      );
      setForgotStep(3);
    } catch (err: any) {
      setForgotError(err.message || 'Invalid or expired verification code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotResend = async () => {
    if (forgotResendCooldown > 0 || forgotLoading) return;
    setForgotError(null);
    setForgotLoading(true);
    try {
      const res = await api.auth.forgotPassword(forgotEmail.trim());
      setForgotSuccess(
        res.message || 'A fresh 6-digit verification code has been dispatched.'
      );
      setForgotTimeLeft(180);
      setForgotResendCooldown(60);
      setForgotOtp('');
    } catch (err: any) {
      setForgotError(err.message || 'Failed to resend code.');
    } finally {
      setForgotLoading(false);
    }
  };

  const handleForgotStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);
    const validation = validateForm(resetPasswordStep3Schema, {
      newPassword: forgotNewPassword,
      confirmPassword: forgotConfirmPassword,
    });
    if (!validation.success) {
      setForgotError(
        validation.errors.confirmPassword ||
          validation.errors.newPassword ||
          'Please verify your password inputs.'
      );
      return;
    }
    setForgotLoading(true);
    try {
      const res = await api.auth.resetPasswordWithOtp({
        email: forgotEmail.trim(),
        otp: forgotOtp.trim(),
        newPassword: forgotNewPassword,
      });
      setForgotSuccess(
        res.message || 'Your password has been changed successfully! Redirecting to sign in...'
      );
      setTimeout(() => {
        resetForgotModal();
        onResetSuccess(
          'Your password has been changed successfully. You may now sign in with your new password.'
        );
      }, 1500);
    } catch (err: any) {
      setForgotError(err.message || 'Failed to reset password.');
    } finally {
      setForgotLoading(false);
    }
  };

  return {
    showForgotModal,
    forgotStep,
    setForgotStep,
    forgotEmail,
    setForgotEmail,
    forgotOtp,
    setForgotOtp,
    forgotNewPassword,
    setForgotNewPassword,
    forgotConfirmPassword,
    setForgotConfirmPassword,
    showNewPassword,
    setShowNewPassword,
    forgotLoading,
    forgotError,
    forgotSuccess,
    forgotTimeLeft,
    forgotResendCooldown,
    resetForgotModal,
    handleForgotStep1,
    handleForgotStep2,
    handleForgotResend,
    handleForgotStep3,
  };
}
