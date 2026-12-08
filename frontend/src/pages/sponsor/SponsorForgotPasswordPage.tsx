import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Building2, CheckCircle2, KeyRound } from 'lucide-react';
import { useSponsorForgotPassword } from '../../components/sponsor/forgot-password/useSponsorForgotPassword';
import { ForgotPasswordSteps } from '../../components/sponsor/forgot-password/ForgotPasswordSteps';

export const SponsorForgotPasswordPage: React.FC = () => {
  const {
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
  } = useSponsorForgotPassword();

  const stepperItems = [
    { num: 1, label: 'Email' },
    { num: 2, label: 'Verify OTP' },
    { num: 3, label: 'New Password' },
  ];

  return (
    <div className="min-h-[85vh] flex flex-col justify-center max-w-md mx-auto pt-24 sm:pt-28 pb-20 px-4 space-y-6">
      <div className="text-center space-y-2">
        <div className="w-14 h-14 rounded-2xl bg-[#63474D] flex items-center justify-center text-[#FFA686] mx-auto shadow-md border border-[#FFA686]/30">
          <KeyRound className="w-7 h-7" />
        </div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#63474D]/10 text-[#63474D] text-xs font-bold">
          <Building2 className="w-3.5 h-3.5 text-[#FFA686]" />
          <span>Sponsor Account Security</span>
        </div>
        <h1 className="font-serif text-3xl font-extrabold text-[#2D1F23]">
          {step === 3 ? 'Set New Password' : 'Reset Password'}
        </h1>
        <p className="text-xs text-[#756366]">
          {step === 1 &&
            'Enter your registered corporate work email to receive a 6-digit OTP code.'}
          {step === 2 && `Enter the 6-digit verification code sent to ${email}.`}
          {step === 3 &&
            'OTP authenticated! Choose a strong new password for your sponsor account.'}
        </p>
      </div>

      {/* Progress Stepper Indicator */}
      <div className="flex items-center justify-center gap-2 max-w-xs mx-auto">
        {stepperItems.map((item, idx) => (
          <React.Fragment key={item.num}>
            {idx > 0 && (
              <div className={`h-0.5 w-6 ${step >= item.num ? 'bg-[#63474D]' : 'bg-gray-200'}`} />
            )}
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${
                  step >= item.num ? 'bg-[#63474D] text-white' : 'bg-gray-200 text-gray-500'
                }`}
              >
                {step > item.num ? '✓' : item.num}
              </span>
              <span
                className={step === item.num ? 'text-[#63474D] font-bold' : 'text-gray-400 font-normal'}
              >
                {item.label}
              </span>
            </div>
          </React.Fragment>
        ))}
      </div>

      {/* Main Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8DDD7] shadow-sm space-y-4">
        {errorMsg && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start gap-2.5 animate-fade-in">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
            <span className="font-medium leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-start gap-2.5 animate-fade-in">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-emerald-600" />
            <span className="font-medium leading-relaxed">{successMsg}</span>
          </div>
        )}

        <ForgotPasswordSteps
          step={step}
          email={email}
          setEmail={setEmail}
          otp={otp}
          setOtp={setOtp}
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          confirmPassword={confirmPassword}
          setConfirmPassword={setConfirmPassword}
          showPassword={showPassword}
          setShowPassword={setShowPassword}
          showConfirmPassword={showConfirmPassword}
          setShowConfirmPassword={setShowConfirmPassword}
          isLoading={isLoading}
          resendCooldown={resendCooldown}
          onSendOtp={handleSendOtp}
          onResendOtp={handleResendOtp}
          onVerifyOtp={handleVerifyOtp}
          onResetPassword={handleResetPassword}
          onChangeEmail={resetToEmailStep}
        />
      </div>

      <div className="text-center text-xs">
        <Link
          to="/sponsor/auth"
          className="inline-flex items-center gap-1.5 text-gray-600 hover:text-[#63474D] font-medium transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sponsor Sign In</span>
        </Link>
      </div>
    </div>
  );
};
