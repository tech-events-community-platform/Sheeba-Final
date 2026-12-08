import React from 'react';
import { Building2, Check, Globe, Mail, Phone, Tag } from 'lucide-react';
import { Button } from '../../ui/Button';
import { formatPhoneInput } from '../../../utils/phone';
import { CompanyLogoUploadField } from '../CompanyLogoUploadField';

interface ExhibitorProfileFormProps {
  companyLogo: string;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  companyName: string;
  industryCategory: string;
  contactName: string;
  phone: string;
  email: string;
  website: string;
  bio: string;
  saving: boolean;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemoveLogo: () => void;
  onCompanyNameChange: (val: string) => void;
  onIndustryCategoryChange: (val: string) => void;
  onContactNameChange: (val: string) => void;
  onPhoneChange: (val: string) => void;
  onWebsiteChange: (val: string) => void;
  onBioChange: (val: string) => void;
  onSave: (e: React.FormEvent) => void;
}

export const ExhibitorProfileForm: React.FC<ExhibitorProfileFormProps> = ({
  companyLogo, isUploadingLogo, logoUploadError, companyName, industryCategory, contactName,
  phone, email, website, bio, saving, onLogoUpload, onRemoveLogo, onCompanyNameChange,
  onIndustryCategoryChange, onContactNameChange, onPhoneChange, onWebsiteChange, onBioChange, onSave,
}) => (
  <form onSubmit={onSave} className="bg-white border border-[#E8DDD7] rounded-3xl p-6 sm:p-8 shadow-2xs space-y-5">
    <CompanyLogoUploadField
      variant="settings"
      companyLogo={companyLogo}
      isUploading={isUploadingLogo}
      uploadError={logoUploadError}
      onUpload={onLogoUpload}
      onRemove={onRemoveLogo}
    />

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Company Name</label>
        <div className="relative">
          <Building2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={companyName} onChange={(e) => onCompanyNameChange(e.target.value)} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Industry Category</label>
        <div className="relative">
          <Tag className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="text" value={industryCategory} onChange={(e) => onIndustryCategoryChange(e.target.value)} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Contact Representative Name</label>
        <input type="text" value={contactName} onChange={(e) => onContactNameChange(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
      </div>
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Contact Phone</label>
        <div className="relative">
          <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="tel" maxLength={10} placeholder="0912345678" value={phone} onChange={(e) => onPhoneChange(formatPhoneInput(e.target.value))} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Corporate Email</label>
        <div className="relative">
          <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="email" value={email} readOnly disabled className="w-full pl-9 pr-3.5 py-2.5 bg-gray-100 border border-[#E8DDD7] rounded-xl text-xs text-gray-500 cursor-not-allowed" />
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1">Website URL</label>
        <div className="relative">
          <Globe className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input type="url" value={website} onChange={(e) => onWebsiteChange(e.target.value)} className="w-full pl-9 pr-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
        </div>
      </div>
    </div>

    <div>
      <label className="block text-xs font-bold text-[#2D1F23] mb-1">Company Overview / Description</label>
      <textarea rows={3} value={bio} onChange={(e) => onBioChange(e.target.value)} className="w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] resize-none" />
    </div>

    <div className="pt-3 border-t border-gray-100 flex justify-end">
      <Button type="submit" variant="primary" size="sm" isLoading={saving} disabled={saving} icon={<Check className="w-3.5 h-3.5" />}>
        {saving ? 'Saving...' : 'Save Changes'}
      </Button>
    </div>
  </form>
);
