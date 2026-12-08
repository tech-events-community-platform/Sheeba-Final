import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, KeyRound, Lock, Mail } from 'lucide-react';
import { useForgotPassword } from '../../components/auth/forgot/useForgotPassword';
import {
  ForgotStep1EmailForm,
  ForgotStep2OtpForm,
  ForgotStep3ResetForm,
} from '../../components/auth/forgot/ForgotPasswordStepForms';

export const ForgotPasswordPage: React.FC = () => {
  const f = useForgotPassword();

  return (
    <div className="w-full max-w-[430px] mx-auto px-4 py-8 space-y-4">
      <div className="text-center space-y-1.5">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#63474D]/10 text-[#63474D] mb-1">
          {f.step === 3 ? <Lock className="w-6 h-6" /> : f.step === 2 ? <KeyRound className="w-6 h-6" /> : <Mail className="w-6 h-6" />}
        </div>
        <h1 className="font-serif text-2xl font-extrabold text-[#2D1F23] tracking-tight">
          {f.resetToken && f.step === 3
            ? 'Set Your Password'
            : f.step === 1
            ? 'Reset Your Password'
            : f.step === 2
            ? 'Enter Verification Code'
            : 'Set New Password'}
        </h1>
        <p className="text-xs text-[#756366] max-w-xs mx-auto leading-relaxed">
          {f.resetToken && f.step === 3
            ? 'Choose a secure password for your Sheeba account to access your event details and QR ticket.'
            : f.step === 1
            ? 'Enter your account email to receive a 6-digit verification code.'
            : f.step === 2
            ? `Enter the 6-digit code dispatched to ${f.email}.`
            : 'Choose a strong new password for your Sheeba account.'}
        </p>
      </div>

      <div className="flex items-center justify-center gap-2 pt-1">
        <span className={`h-1.5 rounded-full transition-all duration-300 ${f.step >= 1 ? 'w-8 bg-[#63474D]' : 'w-2 bg-[#E8DDD7]'}`} />
        <span className={`h-1.5 rounded-full transition-all duration-300 ${f.step >= 2 ? 'w-8 bg-[#63474D]' : 'w-2 bg-[#E8DDD7]'}`} />
        <span className={`h-1.5 rounded-full transition-all duration-300 ${f.step === 3 ? 'w-8 bg-[#63474D]' : 'w-2 bg-[#E8DDD7]'}`} />
      </div>

      <div className="bg-white border border-[#E8DDD7] rounded-3xl p-6 shadow-sm space-y-4">
        {f.errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700 animate-fadeIn">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="flex-1">{f.errorMsg}</p>
          </div>
        )}

        {f.successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start gap-2.5 text-xs text-emerald-800 animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <p className="flex-1">{f.successMsg}</p>
          </div>
        )}

        {f.step === 1 && (
          <ForgotStep1EmailForm
            email={f.email}
            setEmail={f.setEmail}
            isLoading={f.isLoading}
            onSubmit={f.handleSendOtp}
          />
        )}

        {f.step === 2 && (
          <ForgotStep2OtpForm
            otp={f.otp}
            setOtp={f.setOtp}
            timeLeft={f.timeLeft}
            resendCooldown={f.resendCooldown}
            isLoading={f.isLoading}
            onSubmit={f.handleVerifyOtp}
            onChangeEmail={() => f.setStep(1)}
            onResendOtp={f.handleResendOtp}
          />
        )}

        {f.step === 3 && (
          <ForgotStep3ResetForm
            newPassword={f.newPassword}
            setNewPassword={f.setNewPassword}
            confirmPassword={f.confirmPassword}
            setConfirmPassword={f.setConfirmPassword}
            showPassword={f.showPassword}
            setShowPassword={f.setShowPassword}
            showConfirmPassword={f.showConfirmPassword}
            setShowConfirmPassword={f.setShowConfirmPassword}
            isLoading={f.isLoading}
            onSubmit={f.handleResetPassword}
          />
        )}

        <div className="pt-2 text-center border-t border-[#E8DDD7]">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63474D] hover:underline">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
