import React from 'react';
import { useLoginAuth } from '../../components/auth/login/useLoginAuth';
import { useLoginForgotPasswordModal } from '../../components/auth/login/useLoginForgotPasswordModal';
import { LoginFormCard } from '../../components/auth/login/LoginFormCard';
import { LoginForgotPasswordModal } from '../../components/auth/login/LoginForgotPasswordModal';

export const LoginPage: React.FC = () => {
  const auth = useLoginAuth();
  const forgot = useLoginForgotPasswordModal((msg) => auth.setErrorMsg(msg));

  const title =
    auth.authMode === 'login'
      ? auth.loginRole === 'ORGANIZER'
        ? 'Organizer Portal'
        : 'Attendee Portal'
      : auth.loginRole === 'ORGANIZER'
      ? 'Create Organizer Account'
      : 'Create Attendee Account';

  const subtitle = auth.redirectTarget
    ? 'Sign in or create your account to proceed with your registration.'
    : auth.authMode === 'login'
    ? auth.loginRole === 'ORGANIZER'
      ? 'Sign in to access your event dashboard and check-ins.'
      : 'Sign in to view your events and verifiable badges.'
    : auth.loginRole === 'ORGANIZER'
    ? 'Host community events and issue verifiable badges in Ethiopia.'
    : 'Verifiable credentials and tech events in Ethiopia.';

  return (
    <div className="w-full max-w-[420px] mx-auto px-4 py-2 sm:py-3 space-y-2.5">
      <div className="text-center space-y-1">
        <h1 className="font-serif text-2xl sm:text-[26px] font-extrabold text-[#2D1F23] tracking-tight leading-tight">
          {title}
        </h1>
        <p className="text-xs text-[#756366] max-w-xs mx-auto leading-snug">{subtitle}</p>
      </div>

      <div className="flex items-center justify-center gap-8 text-xs sm:text-sm font-semibold pt-0.5">
        <button
          type="button"
          onClick={() => {
            auth.setAuthMode('login');
            auth.setErrorMsg(null);
          }}
          className={`pb-1 cursor-pointer transition-all ${
            auth.authMode === 'login'
              ? 'text-[#63474D] font-bold border-b-2 border-[#63474D]'
              : 'text-[#756366] hover:text-[#2D1F23]'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            auth.navigate(
              `/register${
                auth.redirectTarget
                  ? `?redirect=${encodeURIComponent(auth.redirectTarget)}`
                  : ''
              }`
            );
          }}
          className="pb-1 cursor-pointer transition-all text-[#756366] hover:text-[#2D1F23]"
        >
          Create Account
        </button>
      </div>

      <LoginFormCard
        authMode={auth.authMode}
        setAuthMode={auth.setAuthMode}
        loginRole={auth.loginRole}
        setLoginRole={auth.setLoginRole}
        redirectTarget={auth.redirectTarget}
        email={auth.email}
        setEmail={auth.setEmail}
        password={auth.password}
        setPassword={auth.setPassword}
        showPassword={auth.showPassword}
        setShowPassword={auth.setShowPassword}
        fullName={auth.fullName}
        setFullName={auth.setFullName}
        organization={auth.organization}
        setOrganization={auth.setOrganization}
        isLoading={auth.isLoading}
        errorMsg={auth.errorMsg}
        setErrorMsg={auth.setErrorMsg}
        successMsg={auth.successMsg}
        isPendingNotice={auth.isPendingNotice}
        setIsPendingNotice={auth.setIsPendingNotice}
        onSubmit={auth.handleSubmit}
        onGoogleSuccess={auth.handleGoogleSuccess}
      />

      <LoginForgotPasswordModal
        isOpen={forgot.showForgotModal}
        forgotStep={forgot.forgotStep}
        setForgotStep={forgot.setForgotStep}
        forgotEmail={forgot.forgotEmail}
        setForgotEmail={forgot.setForgotEmail}
        forgotOtp={forgot.forgotOtp}
        setForgotOtp={forgot.setForgotOtp}
        forgotNewPassword={forgot.forgotNewPassword}
        setForgotNewPassword={forgot.setForgotNewPassword}
        forgotConfirmPassword={forgot.forgotConfirmPassword}
        setForgotConfirmPassword={forgot.setForgotConfirmPassword}
        showNewPassword={forgot.showNewPassword}
        setShowNewPassword={forgot.setShowNewPassword}
        forgotLoading={forgot.forgotLoading}
        forgotError={forgot.forgotError}
        forgotSuccess={forgot.forgotSuccess}
        forgotTimeLeft={forgot.forgotTimeLeft}
        forgotResendCooldown={forgot.forgotResendCooldown}
        onClose={forgot.resetForgotModal}
        onStep1={forgot.handleForgotStep1}
        onStep2={forgot.handleForgotStep2}
        onResend={forgot.handleForgotResend}
        onStep3={forgot.handleForgotStep3}
      />
    </div>
  );
};
