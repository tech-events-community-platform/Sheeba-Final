import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Users, Briefcase, ArrowLeft } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { useRegisterForm } from '../../components/auth/register/useRegisterForm';
import {
  RegisterContactFields,
  RegisterPasswordAndSubmit,
} from '../../components/auth/register/RegisterCredentialsFields';
import { OrganizerFormalizationFields } from '../../components/auth/register/OrganizerFormalizationFields';

export const RegisterPage: React.FC = () => {
  const f = useRegisterForm();
  const loginLink = `/login${f.redirectTarget ? `?redirect=${encodeURIComponent(f.redirectTarget)}` : ''}`;

  return (
    <div className="w-full max-w-[480px] mx-auto px-4 py-2 sm:py-3 space-y-2.5">
      <div className="text-center space-y-1">
        <h1 className="font-serif text-2xl sm:text-[26px] font-extrabold text-[#2D1F23] tracking-tight leading-tight">
          Create Your Account
        </h1>
        <p className="text-xs text-[#756366] max-w-xs mx-auto leading-snug">
          Join Ethiopia&apos;s premier event community and earn verifiable credentials.
        </p>
      </div>

      <div className="flex items-center justify-center gap-8 text-xs sm:text-sm font-semibold pt-0.5">
        <Link to={loginLink} className="pb-1 text-[#756366] hover:text-[#2D1F23] transition-all">
          Sign In
        </Link>
        <span className="pb-1 text-[#63474D] font-bold border-b-2 border-[#63474D]">
          Create Account
        </span>
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E8DDD7] shadow-sm space-y-3 sm:space-y-3.5">
        <div className="grid grid-cols-2 bg-[#FAF7F5] p-1 rounded-xl border border-[#E8DDD7] gap-1.5">
          <button
            type="button"
            onClick={() => { f.setSelectedRole('ATTENDEE'); f.setErrorMsg(null); }}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${f.selectedRole === 'ATTENDEE'
              ? 'bg-[#63474D] text-white shadow-xs'
              : 'text-[#756366] hover:text-[#2D1F23]'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Attendee</span>
          </button>
          <button
            type="button"
            onClick={() => { f.setSelectedRole('ORGANIZER'); f.setErrorMsg(null); }}
            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${f.selectedRole === 'ORGANIZER'
              ? 'bg-[#63474D] text-white shadow-xs'
              : 'text-[#756366] hover:text-[#2D1F23]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Organizer</span>
          </button>
        </div>

        {f.selectedRole === 'ORGANIZER' && (
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 text-amber-700 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-800 leading-snug">
              Admin verification is required for organizers before hosting events. Pending applicants retain full attendee capabilities.
            </p>
          </div>
        )}

        {f.errorMsg && (
          <div className="p-2.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            <span>{f.errorMsg}</span>
          </div>
        )}

        <form onSubmit={f.handleRegister} className="space-y-3">
          <RegisterContactFields
            selectedRole={f.selectedRole}
            fullName={f.fullName}
            setFullName={f.setFullName}
            email={f.email}
            setEmail={f.setEmail}
            phone={f.phone}
            setPhone={f.setPhone}
          />

          {f.selectedRole === 'ORGANIZER' && (
            <OrganizerFormalizationFields
              applicantType={f.applicantType}
              setApplicantType={f.setApplicantType}
              personalIntroduction={f.personalIntroduction}
              setPersonalIntroduction={f.setPersonalIntroduction}
              organization={f.organization}
              setOrganization={f.setOrganization}
              organizationType={f.organizationType}
              setOrganizationType={f.setOrganizationType}
              applicantPosition={f.applicantPosition}
              setApplicantPosition={f.setApplicantPosition}
              organizationDescription={f.organizationDescription}
              setOrganizationDescription={f.setOrganizationDescription}
              organizationWebsite={f.organizationWebsite}
              setOrganizationWebsite={f.setOrganizationWebsite}
              organizationLogo={f.organizationLogo}
              setOrganizationLogo={f.setOrganizationLogo}
              isUploadingLogo={f.isUploadingLogo}
              logoUploadError={f.logoUploadError}
              onLogoUpload={f.handleLogoUpload}
            />
          )}

          <RegisterPasswordAndSubmit
            selectedRole={f.selectedRole}
            password={f.password}
            setPassword={f.setPassword}
            confirmPassword={f.confirmPassword}
            setConfirmPassword={f.setConfirmPassword}
            showPassword={f.showPassword}
            setShowPassword={f.setShowPassword}
            showConfirmPassword={f.showConfirmPassword}
            setShowConfirmPassword={f.setShowConfirmPassword}
            isLoading={f.isLoading}
          />
        </form>

        <div className="space-y-2.5 pt-1">
          <div className="relative text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E8DDD7]" />
            </div>
            <span className="relative bg-white px-2.5 text-[11px] text-[#756366] uppercase font-bold tracking-wider">
              Or continue with
            </span>
          </div>

          <div className="flex justify-center w-full">
            <GoogleLogin
              onSuccess={(credentialResponse) => f.handleGoogleSuccess(credentialResponse.credential)}
              onError={() => f.setErrorMsg('Google registration was cancelled or failed.')}
              text="signup_with"
              shape="pill"
              width="100%"
            />
          </div>
        </div>

        <div className="pt-3 text-center border-t border-[#E8DDD7] space-y-1.5">
          <p className="text-xs text-[#756366]">
            Already have an account?{' '}
            <Link to={loginLink} className="font-bold text-[#63474D] hover:underline">
              Sign in here
            </Link>
          </p>
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-[#756366] hover:text-[#2D1F23] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
