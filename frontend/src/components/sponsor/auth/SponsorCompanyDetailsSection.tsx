import React from 'react';
import { Building2, Globe, Tag, User as UserIcon } from 'lucide-react';
import { formatPhoneInput } from '../../../utils/phone';
import { CompanyLogoUploadField } from '../../exhibitor/CompanyLogoUploadField';
import { INDUSTRY_OPTIONS } from './useSponsorAuth';

interface SponsorCompanyDetailsSectionProps {
  fullName: string;
  companyName: string;
  industryCategory: string;
  companyPhone: string;
  companyWebsite: string;
  companyLogo: string;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  companyDescription: string;
  onFullNameChange: (val: string) => void;
  onCompanyNameChange: (val: string) => void;
  onIndustryCategoryChange: (val: string) => void;
  onCompanyPhoneChange: (val: string) => void;
  onCompanyWebsiteChange: (val: string) => void;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveLogo: () => void;
  onDescriptionChange: (val: string) => void;
}

export const SponsorCompanyDetailsSection: React.FC<SponsorCompanyDetailsSectionProps> = ({
  fullName, companyName, industryCategory, companyPhone, companyWebsite, companyLogo,
  isUploadingLogo, logoUploadError, companyDescription, onFullNameChange, onCompanyNameChange,
  onIndustryCategoryChange, onCompanyPhoneChange, onCompanyWebsiteChange, onLogoUpload,
  onRemoveLogo, onDescriptionChange,
}) => (
  <div className="pt-1 pb-1 border-b border-gray-100">
    <p className="text-[11px] font-bold uppercase tracking-wider text-[#63474D] mb-3 flex items-center gap-1.5">
      <Building2 className="w-3.5 h-3.5" /><span>Company &amp; Contact Details</span>
    </p>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Representative Full Name <span className="text-red-500">*</span></label>
        <div className="relative">
          <UserIcon className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input type="text" required value={fullName} onChange={(e) => onFullNameChange(e.target.value)} placeholder="e.g. Sara Tadesse" className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Company / Brand Name <span className="text-red-500">*</span></label>
        <div className="relative">
          <Building2 className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input type="text" required value={companyName} onChange={(e) => onCompanyNameChange(e.target.value)} placeholder="e.g. Telebirr / Chapa" className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]" />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Industry / Category <span className="text-red-500">*</span></label>
        <div className="relative">
          <Tag className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
          <select value={industryCategory} onChange={(e) => onIndustryCategoryChange(e.target.value)} className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]">
            {INDUSTRY_OPTIONS.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Company Phone Number <span className="text-red-500">*</span></label>
        <div className="relative">
          <img src="/phone-icon.webp" alt="Phone" className="w-4 h-4 object-contain absolute left-3 top-3" />
          <input type="tel" required maxLength={10} value={companyPhone} onChange={(e) => onCompanyPhoneChange(formatPhoneInput(e.target.value))} placeholder="0912345678" className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]" />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Company Website <span className="text-gray-400 font-normal">(Optional)</span></label>
        <div className="relative">
          <Globe className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          <input type="url" value={companyWebsite} onChange={(e) => onCompanyWebsiteChange(e.target.value)} placeholder="https://yourcompany.com" className="w-full pl-9 pr-3 py-2 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]" />
        </div>
      </div>
      <CompanyLogoUploadField
        companyLogo={companyLogo}
        isUploading={isUploadingLogo}
        uploadError={logoUploadError}
        onUpload={onLogoUpload}
        onRemove={onRemoveLogo}
      />
    </div>

    <div className="mt-3 mb-2">
      <label className="block text-xs font-bold text-[#2D1F23] mb-1">Company Description <span className="text-red-500">*</span></label>
      <textarea
        required rows={2} value={companyDescription} onChange={(e) => onDescriptionChange(e.target.value)}
        placeholder="Tell organizers and attendees about your company mission, technology focus, and sponsorship goals..."
        className="w-full p-2.5 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]"
      />
    </div>
  </div>
);
