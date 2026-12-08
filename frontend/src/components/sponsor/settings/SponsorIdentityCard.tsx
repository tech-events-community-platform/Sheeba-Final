import React from 'react';
import { Building2, CheckCircle2, Globe, Image, Loader2, Phone, Upload, Users, X } from 'lucide-react';
import { formatPhoneInput } from '../../../utils/phone';
import { INDUSTRY_CATEGORIES } from './sponsorSettingsConstants';

interface SponsorIdentityCardProps {
  companyName: string;
  fullName: string;
  industryCategory: string;
  companyWebsite: string;
  companyPhone: string;
  companyLogo: string;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  companyDescription: string;
  onCompanyNameChange: (val: string) => void;
  onFullNameChange: (val: string) => void;
  onIndustryCategoryChange: (val: string) => void;
  onCompanyWebsiteChange: (val: string) => void;
  onCompanyPhoneChange: (val: string) => void;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveLogo: () => void;
  onDescriptionChange: (val: string) => void;
}

export const SponsorIdentityCard: React.FC<SponsorIdentityCardProps> = ({
  companyName, fullName, industryCategory, companyWebsite, companyPhone, companyLogo,
  isUploadingLogo, logoUploadError, companyDescription, onCompanyNameChange, onFullNameChange,
  onIndustryCategoryChange, onCompanyWebsiteChange, onCompanyPhoneChange, onLogoUpload,
  onRemoveLogo, onDescriptionChange,
}) => (
  <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-6">
    <div className="border-b border-gray-100 pb-3 flex items-center gap-2.5">
      <div className="w-8 h-8 rounded-xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center font-bold"><Building2 className="w-4 h-4" /></div>
      <div>
        <h2 className="text-lg font-serif font-bold text-gray-900">Company Identity</h2>
        <p className="text-xs text-gray-500">Public corporate details visible to event organizers upon approval.</p>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Company Name</label>
        <input type="text" required value={companyName} onChange={(e) => onCompanyNameChange(e.target.value)} placeholder="e.g. Acme Tech Ethiopia" className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none font-medium" />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-gray-400" />Contact Representative Name</label>
        <input type="text" value={fullName} onChange={(e) => onFullNameChange(e.target.value)} placeholder="Full name of representative" className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none font-medium" />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Industry Category</label>
        <select value={industryCategory} onChange={(e) => onIndustryCategoryChange(e.target.value)} className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none font-medium cursor-pointer">
          {INDUSTRY_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-gray-400" />Website URL</label>
        <input type="text" value={companyWebsite} onChange={(e) => onCompanyWebsiteChange(e.target.value)} placeholder="https://yourcompany.com" className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none" />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-gray-400" />Contact Phone</label>
        <input type="tel" maxLength={10} value={companyPhone} onChange={(e) => onCompanyPhoneChange(formatPhoneInput(e.target.value))} placeholder="0912345678" className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none" />
      </div>
    </div>

    <div className="space-y-2">
      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
        <Image className="w-3.5 h-3.5 text-gray-400" />Company Logo <span className="text-gray-400 font-normal lowercase">(PNG, JPG, WebP up to 5MB)</span>
      </label>
      {companyLogo ? (
        <div className="flex items-center gap-3 p-2.5 bg-stone-50 border border-gray-300 rounded-xl">
          <img src={companyLogo} alt="Company Logo Preview" onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} className="w-12 h-12 object-contain rounded-xl border border-gray-200 bg-white p-1 shadow-2xs" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-[#2D1F23] flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" /><span>Logo attached</span></p>
            <p className="text-[11px] text-[#756366] truncate">{companyLogo}</p>
          </div>
          <button type="button" onClick={onRemoveLogo} className="p-1.5 text-[#756366] hover:text-red-600 transition-colors cursor-pointer" title="Remove logo"><X className="w-4 h-4" /></button>
        </div>
      ) : (
        <label className="flex items-center justify-center gap-2 p-3 bg-stone-50 hover:bg-stone-100 border border-dashed border-gray-300 rounded-xl cursor-pointer transition-all">
          {isUploadingLogo ? <Loader2 className="w-4 h-4 animate-spin text-[#63474D]" /> : <Upload className="w-4 h-4 text-gray-500" />}
          <span className="text-xs font-medium text-gray-600">{isUploadingLogo ? 'Uploading logo to Cloudinary...' : 'Click to upload company logo from computer'}</span>
          <input type="file" accept="image/png,image/jpeg,image/jpg,image/webp" className="hidden" disabled={isUploadingLogo} onChange={onLogoUpload} />
        </label>
      )}
      {logoUploadError && <p className="text-[11px] text-red-600 mt-1">{logoUploadError}</p>}
    </div>

    <div>
      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Company Description &amp; Mission</label>
      <textarea rows={3} value={companyDescription} onChange={(e) => onDescriptionChange(e.target.value)} placeholder="Tell event organizers and developers about your mission, developer tools, or market focus..." className="w-full px-3.5 py-2.5 text-xs bg-stone-50 border border-gray-300 rounded-xl focus:border-[#63474D] focus:outline-none leading-relaxed" />
    </div>
  </div>
);
