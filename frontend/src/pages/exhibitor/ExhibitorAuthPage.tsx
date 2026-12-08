import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Building2, Eye, EyeOff, Lock, Mail, Phone, Store, User } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { formatPhoneInput } from '../../utils/phone';
import { CompanyLogoUploadField } from '../../components/exhibitor/CompanyLogoUploadField';
import { useExhibitorAuth } from '../../components/exhibitor/auth/useExhibitorAuth';
import { ExhibitorRoleUpgradeView } from '../../components/exhibitor/auth/ExhibitorRoleUpgradeView';

export const ExhibitorAuthPage: React.FC = () => {
  const navigate = useNavigate();
  const a = useExhibitorAuth();

  if (a.showRoleUpgrade) {
    return (
      <ExhibitorRoleUpgradeView
        user={a.user} companyName={a.companyName} category={a.category} phone={a.phone} email={a.email}
        companyLogo={a.companyLogo} isUploadingLogo={a.isUploadingLogo} logoUploadError={a.logoUploadError}
        password={a.password} showPassword={a.showPassword} loading={a.loading} error={a.error}
        successMessage={a.successMessage}
        onBackToRegister={() => { a.setShowAddRoleFlow(false); a.setWantsNewAccount(true); a.setIsLogin(false); a.setError(null); }}
        onCompanyNameChange={a.setCompanyName} onCategoryChange={a.setCategory} onPhoneChange={a.setPhone}
        onEmailChange={a.setEmail} onLogoUpload={a.handleLogoUpload} onRemoveLogo={() => a.setCompanyLogo('')}
        onPasswordChange={a.setPassword} onTogglePassword={() => a.setShowPassword(!a.showPassword)}
        onSubmit={a.handleAddExhibitorRole}
        onSwitchToNewAccount={async () => {
          if (a.user) await a.logout();
          a.setShowAddRoleFlow(false);
          a.setWantsNewAccount(true);
          a.setIsLogin(false);
          a.setError(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F5] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md space-y-4">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63474D] hover:underline">
          <ArrowLeft className="w-4 h-4" /><span>Back to Sheeba</span>
        </Link>
        <div className="text-center space-y-1">
          <div className="w-12 h-12 bg-[#63474D] rounded-2xl flex items-center justify-center text-white mx-auto shadow-md"><Store className="w-6 h-6" /></div>
          <h2 className="font-serif font-black text-2xl sm:text-3xl text-[#2D1F23]">{a.isLogin ? 'Sign In as Exhibitor' : 'Register Exhibitor Account'}</h2>
          <p className="text-xs text-gray-500">
            {a.isLogin ? 'Access your booth bookings, applications, and lead capture tools.' : 'Join Sheeba as an exhibitor to book physical booth spaces at top events.'}
          </p>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white py-8 px-6 sm:px-10 border border-[#E8DDD7] rounded-3xl shadow-xl space-y-6">
          <div className="grid grid-cols-2 p-1 bg-[#FAF7F5] rounded-2xl border border-gray-100">
            <button type="button" onClick={() => { a.setIsLogin(true); a.setShowAddRoleFlow(false); a.setError(null); }} className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${a.isLogin ? 'bg-[#63474D] text-white shadow-2xs' : 'text-gray-500 hover:text-black'}`}>
              Sign In
            </button>
            <button type="button" onClick={() => { a.setIsLogin(false); a.setShowAddRoleFlow(false); a.setWantsNewAccount(true); a.setError(null); }} className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${!a.isLogin ? 'bg-[#63474D] text-white shadow-2xs' : 'text-gray-500 hover:text-black'}`}>
              Register Company
            </button>
          </div>

          {a.error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
              <div>
                <span>{a.error}</span>
                {(a.error.includes('not currently registered as an exhibitor') || a.error.includes('EXHIBITOR_ROLE_NOT_ACTIVATED')) && (
                  <div className="mt-2">
                    <button type="button" onClick={() => { a.setShowAddRoleFlow(true); a.setError(null); }} className="text-[#63474D] font-bold hover:underline cursor-pointer">
                      Add Exhibitor Role to this Account →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={a.handleSubmit} className="space-y-4">
            {!a.isLogin && (
              <>
                <div>
                  <label className="block text-xs font-bold text-[#2D1F23] mb-1">Company / Organization Name *</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input type="text" required placeholder="e.g. Acme Tech Solutions" value={a.companyName} onChange={(e) => a.setCompanyName(e.target.value)} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#2D1F23] mb-1">Industry Category *</label>
                  <select value={a.category} onChange={(e) => a.setCategory(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]">
                    <option value="Tech & Software">Tech & Software</option><option value="AI & Robotics">AI & Robotics</option>
                    <option value="Fintech & Banking">Fintech & Banking</option><option value="Education & Training">Education & Training</option>
                    <option value="Retail & Hardware">Retail & Hardware</option><option value="Creative Agency & Media">Creative Agency & Media</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#2D1F23] mb-1">Contact Person Name *</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input type="text" required placeholder="e.g. Dawit Kebede" value={a.contactName} onChange={(e) => a.setContactName(e.target.value)} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#2D1F23] mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input type="tel" maxLength={10} placeholder="0912345678" value={a.phone} onChange={(e) => a.setPhone(formatPhoneInput(e.target.value))} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                  </div>
                </div>
                <CompanyLogoUploadField companyLogo={a.companyLogo} isUploading={a.isUploadingLogo} uploadError={a.logoUploadError} onUpload={a.handleLogoUpload} onRemove={() => a.setCompanyLogo('')} />
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Corporate Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type="email" required placeholder="contact@company.com" value={a.email} onChange={(e) => a.setEmail(e.target.value)} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input type={a.showPassword ? 'text' : 'password'} required placeholder="••••••••" value={a.password} onChange={(e) => a.setPassword(e.target.value)} className="w-full pl-9 pr-10 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                <button type="button" onClick={() => a.setShowPassword(!a.showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black cursor-pointer">
                  {a.showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" size="lg" isLoading={a.loading} className="w-full py-3 text-xs font-bold rounded-xl shadow-md cursor-pointer mt-2">
              {a.isLogin ? 'Enter Exhibitor Portal' : 'Create Exhibitor Account'}
            </Button>
          </form>

          <div className="pt-2 text-center text-[11px] text-gray-500 border-t border-gray-100">
            <span>Want to preview without typing? Click </span>
            <button type="button" onClick={() => navigate('/exhibitor')} className="text-[#63474D] font-bold hover:underline cursor-pointer">Direct Demo Preview →</button>
          </div>
        </div>
      </div>
    </div>
  );
};
