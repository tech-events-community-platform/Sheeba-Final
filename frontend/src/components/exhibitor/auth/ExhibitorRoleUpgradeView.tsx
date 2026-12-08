import React from 'react';
import { AlertCircle, ArrowLeft, Building2, CheckCircle2, Eye, EyeOff, Lock, Mail, Phone, UserPlus } from 'lucide-react';
import { Button } from '../../ui/Button';
import { formatPhoneInput } from '../../../utils/phone';
import { CompanyLogoUploadField } from '../CompanyLogoUploadField';

interface ExhibitorRoleUpgradeViewProps {
  user: any;
  companyName: string;
  category: string;
  phone: string;
  email: string;
  companyLogo: string;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  password: string;
  showPassword: boolean;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
  onBackToRegister: () => void;
  onCompanyNameChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onEmailChange: (val: string) => void;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveLogo: () => void;
  onPasswordChange: (val: string) => void;
  onTogglePassword: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onSwitchToNewAccount: () => void;
}

export const ExhibitorRoleUpgradeView: React.FC<ExhibitorRoleUpgradeViewProps> = ({
  user, companyName, category, phone, email, companyLogo, isUploadingLogo, logoUploadError,
  password, showPassword, loading, error, successMessage, onBackToRegister, onCompanyNameChange,
  onCategoryChange, onPhoneChange, onEmailChange, onLogoUpload, onRemoveLogo, onPasswordChange,
  onTogglePassword, onSubmit, onSwitchToNewAccount,
}) => (
  <div className="min-h-screen bg-[#FAF7F5] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4">
      <button type="button" onClick={onBackToRegister} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63474D] hover:underline cursor-pointer">
        <ArrowLeft className="w-4 h-4" /><span>Back to Registration</span>
      </button>

      <div className="text-center space-y-1">
        <div className="w-12 h-12 bg-[#63474D] rounded-2xl flex items-center justify-center text-white mx-auto shadow-md"><UserPlus className="w-6 h-6" /></div>
        <h2 className="font-serif font-black text-2xl sm:text-3xl text-[#2D1F23]">Add Exhibitor Role</h2>
        <p className="text-xs text-gray-500">
          {user ? (
            <>You are currently signed in as <span className="font-semibold text-[#2D1F23]">{user.email}</span>. Confirm your password below to add the Exhibitor role without losing your existing permissions.</>
          ) : (
            <>An account with this email already exists on Sheeba. Confirm your password below to add the Exhibitor role, or{' '}
              <button type="button" onClick={onBackToRegister} className="text-[#63474D] font-bold underline hover:text-black cursor-pointer">create a new account</button>.
            </>
          )}
        </p>
      </div>
    </div>

    <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
      <div className="bg-white py-8 px-6 sm:px-10 border border-[#E8DDD7] rounded-3xl shadow-xl space-y-6">
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" /><span>{error}</span>
          </div>
        )}
        {successMessage && (
          <div className="p-3.5 bg-green-50 border border-green-200 rounded-2xl text-xs text-green-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-green-600" /><span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Company / Organization Name *</label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="text" required placeholder="e.g. Acme Tech Solutions" value={companyName} onChange={(e) => onCompanyNameChange(e.target.value)} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Industry Category *</label>
            <select value={category} onChange={(e) => onCategoryChange(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]">
              <option value="Tech & Software">Tech & Software</option>
              <option value="AI & Robotics">AI & Robotics</option>
              <option value="Fintech & Banking">Fintech & Banking</option>
              <option value="Education & Training">Education & Training</option>
              <option value="Retail & Hardware">Retail & Hardware</option>
              <option value="Creative Agency & Media">Creative Agency & Media</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Phone Number</label>
            <div className="relative">
              <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="tel" maxLength={10} placeholder="0912345678" value={phone} onChange={(e) => onPhoneChange(formatPhoneInput(e.target.value))} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">Your Account Email *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input type="email" required placeholder="your@email.com" value={email} onChange={(e) => onEmailChange(e.target.value)} disabled={!!user} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] disabled:opacity-60" />
            </div>
          </div>

          <CompanyLogoUploadField companyLogo={companyLogo} isUploading={isUploadingLogo} uploadError={logoUploadError} onUpload={onLogoUpload} onRemove={onRemoveLogo} />

          {user?.hasPassword !== false ? (
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Account Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type={showPassword ? 'text' : 'password'} required placeholder="Your existing password" value={password} onChange={(e) => onPasswordChange(e.target.value)} className="w-full pl-9 pr-10 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                <button type="button" onClick={onTogglePassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[10px] text-gray-500 mt-1">Enter your existing account password to authorize adding the Exhibitor role.</p>
            </div>
          ) : (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
              You are authenticated via Google OAuth. Confirm below to activate your Exhibitor role without a separate password.
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" isLoading={loading} className="w-full py-3 text-xs font-bold rounded-xl shadow-md cursor-pointer mt-2">
            Add Exhibitor Role to My Account
          </Button>

          <div className="pt-3 text-center text-xs text-gray-500 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-center gap-1.5">
            <span>Want to create a brand new exhibitor account instead?</span>
            <button type="button" onClick={onSwitchToNewAccount} className="text-[#63474D] font-bold hover:underline cursor-pointer">Create New Account →</button>
          </div>
        </form>
      </div>
    </div>
  </div>
);
