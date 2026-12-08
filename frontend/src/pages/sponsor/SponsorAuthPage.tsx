import React from 'react';
import { Link } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { useSponsorAuth } from '../../components/sponsor/auth/useSponsorAuth';
import { SponsorPendingReviewCard } from '../../components/sponsor/auth/SponsorPendingReviewCard';
import { SponsorCompanyDetailsSection } from '../../components/sponsor/auth/SponsorCompanyDetailsSection';
import { SponsorPreferencesSection } from '../../components/sponsor/auth/SponsorPreferencesSection';

export const SponsorAuthPage: React.FC = () => {
  const s = useSponsorAuth();

  return (
    <div className={`min-h-[85vh] flex flex-col justify-center ${s.authMode === 'signup' ? 'max-w-2xl' : 'max-w-lg'} mx-auto pt-24 sm:pt-28 pb-20 px-4 space-y-6 transition-all duration-300`}>
      <div className="text-center space-y-2">
        <img src="/logo.webp" alt="Sheeba Logo" className="h-14 sm:h-16 w-auto object-contain mx-auto" />
        <h1 className="font-serif text-3xl font-extrabold text-[#2D1F23]">
          {s.authMode === 'login' ? 'Sponsor Sign In' : 'Partner with Tech Events'}
        </h1>
        <p className="text-xs text-[#756366] max-w-md mx-auto">
          {s.authMode === 'login'
            ? 'Sign in to access your corporate sponsorship dashboard, audience analytics, and perk deliverables.'
            : 'Register your organization to sponsor verified hackathons, developer workshops, and tech meetups in Ethiopia.'}
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-[#E8DDD7] shadow-sm space-y-6">
        <div className="flex bg-[#FAF7F5] p-1.5 rounded-2xl border border-[#E8DDD7]">
          <button
            type="button"
            onClick={() => { s.setAuthMode('login'); s.setErrorMsg(null); s.setIsPendingReview(false); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${s.authMode === 'login' ? 'bg-white text-[#2D1F23] shadow-xs' : 'text-[#756366] hover:text-[#2D1F23]'}`}
          >
            Sponsor Sign In
          </button>
          <button
            type="button"
            onClick={() => { s.setAuthMode('signup'); s.setErrorMsg(null); s.setIsPendingReview(false); }}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${s.authMode === 'signup' ? 'bg-white text-[#2D1F23] shadow-xs' : 'text-[#756366] hover:text-[#2D1F23]'}`}
          >
            Apply to Sponsor
          </button>
        </div>

        {s.isPendingReview ? (
          <SponsorPendingReviewCard onReturnToLogin={() => { s.setIsPendingReview(false); s.setAuthMode('login'); }} />
        ) : (
          <>
            {s.errorMsg && (
              <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 flex items-start gap-2.5 animate-fade-in">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-red-600" />
                <div className="flex-1 space-y-1">
                  <span className="font-medium">{s.errorMsg}</span>
                  {s.errorMsg.includes('Attendee or Organizer') && (
                    <div className="pt-1">
                      <Link to="/login" className="text-xs font-bold text-[#63474D] underline hover:text-[#2D1F23]">
                        Switch to Attendee / Organizer Login →
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="flex justify-center w-full">
                <GoogleLogin
                  onSuccess={(cred) => s.handleGoogleLoginSuccess(cred.credential)}
                  onError={() => s.setErrorMsg('Google login was cancelled or failed.')}
                  text={s.authMode === 'login' ? 'signin_with' : 'signup_with'}
                  shape="pill"
                  width="100%"
                />
              </div>
              <p className="text-[10.5px] text-center text-gray-500">Corporate Google accounts supported</p>
            </div>

            <div className="relative my-4 text-center">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#E8DDD7]" /></div>
              <span className="relative bg-white px-3 text-[11px] text-[#756366] uppercase font-bold tracking-wider">Or with work credentials</span>
            </div>

            <form onSubmit={s.handleSubmit} className="space-y-4">
              {s.authMode === 'signup' && (
                <>
                  <SponsorCompanyDetailsSection
                    fullName={s.fullName} companyName={s.companyName} industryCategory={s.industryCategory}
                    companyPhone={s.companyPhone} companyWebsite={s.companyWebsite} companyLogo={s.companyLogo}
                    isUploadingLogo={s.isUploadingLogo} logoUploadError={s.logoUploadError}
                    companyDescription={s.companyDescription} onFullNameChange={s.setFullName}
                    onCompanyNameChange={s.setCompanyName} onIndustryCategoryChange={s.setIndustryCategory}
                    onCompanyPhoneChange={s.setCompanyPhone} onCompanyWebsiteChange={s.setCompanyWebsite}
                    onLogoUpload={s.handleLogoUpload} onRemoveLogo={() => s.setCompanyLogo('')}
                    onDescriptionChange={s.setCompanyDescription}
                  />
                  <SponsorPreferencesSection
                    sponsorshipObjectives={s.sponsorshipObjectives} targetAudience={s.targetAudience}
                    preferredEventCategories={s.preferredEventCategories} skillsAndInterests={s.skillsAndInterests}
                    customSkillInput={s.customSkillInput} showOptionalPreferences={s.showOptionalPreferences}
                    preferredLocations={s.preferredLocations} budgetRange={s.budgetRange}
                    onToggleObjective={(v) => s.toggleSelection(s.setSponsorshipObjectives, v)}
                    onToggleAudience={(v) => s.toggleSelection(s.setTargetAudience, v)}
                    onToggleCategory={(v) => s.toggleSelection(s.setPreferredEventCategories, v)}
                    onToggleSkill={(v) => s.toggleSelection(s.setSkillsAndInterests, v)}
                    onCustomSkillInputChange={s.setCustomSkillInput}
                    onAddCustomSkill={() => s.handleAddCustomSkill()}
                    onRemoveSkill={s.handleRemoveSkill}
                    onToggleOptional={() => s.setShowOptionalPreferences(!s.showOptionalPreferences)}
                    onToggleLocation={(v) => s.toggleSelection(s.setPreferredLocations, v)}
                    onBudgetRangeChange={s.setBudgetRange}
                  />
                </>
              )}

              <div>
                <label className="block text-xs font-bold text-[#2D1F23] mb-1">Corporate Work Email <span className="text-red-500">*</span></label>
                <div className="relative">
                  <img src="/mail-icon.webp" alt="Email" className="w-4 h-4 object-contain absolute left-3 top-3" />
                  <input type="email" required value={s.email} onChange={(e) => s.setEmail(e.target.value)} placeholder="partner@company.com" className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold text-[#2D1F23]">Password <span className="text-red-500">*</span></label>
                  {s.authMode === 'login' && (
                    <Link to="/sponsor/forgot-password" className="text-[11px] font-semibold text-[#63474D] hover:underline">Forgot password?</Link>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input type={s.showPassword ? 'text' : 'password'} required minLength={6} value={s.password} onChange={(e) => s.setPassword(e.target.value)} placeholder="••••••••" className="w-full pl-9 pr-10 py-2 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]" />
                  <button type="button" onClick={() => s.setShowPassword(!s.showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-1 focus:outline-none cursor-pointer" aria-label={s.showPassword ? 'Hide password' : 'Show password'} title={s.showPassword ? 'Hide password' : 'Show password'}>
                    {s.showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" fullWidth size="md" variant="primary" disabled={s.isLoading || s.isUploadingLogo} className="mt-2 font-bold py-3 shadow-md">
                {s.isLoading || s.isUploadingLogo ? <span>{s.isUploadingLogo ? 'Uploading Logo...' : 'Processing...'}</span> : s.authMode === 'login' ? <span>Sign In to Sponsor Dashboard</span> : <span>Submit Sponsor Application</span>}
              </Button>
            </form>
          </>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-gray-500 px-2">
        <Link to="/" className="inline-flex items-center gap-1.5 hover:text-[#63474D] transition-colors"><ArrowLeft className="w-3.5 h-3.5" /><span>Back to Sheeba Landing Page</span></Link>
        <Link to="/login" className="hover:text-[#63474D] transition-colors">Attendee / Organizer Login →</Link>
      </div>
    </div>
  );
};
