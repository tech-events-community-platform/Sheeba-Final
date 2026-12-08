import React from 'react';
import {
  Building,
  FileText,
  Briefcase,
  Globe,
} from 'lucide-react';
import { ORGANIZATION_TYPES } from '../../../schemas';
import { OrgLogoUploadField } from '../../shared/OrgLogoUploadField';

interface Props {
  applicantType: 'Individual Organizer' | 'Organization / Institution';
  setApplicantType: (v: 'Individual Organizer' | 'Organization / Institution') => void;
  personalIntroduction: string;
  setPersonalIntroduction: (v: string) => void;
  organization: string;
  setOrganization: (v: string) => void;
  organizationType: string;
  setOrganizationType: (v: string) => void;
  applicantPosition: string;
  setApplicantPosition: (v: string) => void;
  organizationDescription: string;
  setOrganizationDescription: (v: string) => void;
  organizationWebsite: string;
  setOrganizationWebsite: (v: string) => void;
  organizationLogo: string;
  setOrganizationLogo: (v: string) => void;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const OrganizerFormalizationFields: React.FC<Props> = ({
  applicantType, setApplicantType,
  personalIntroduction, setPersonalIntroduction,
  organization, setOrganization,
  organizationType, setOrganizationType,
  applicantPosition, setApplicantPosition,
  organizationDescription, setOrganizationDescription,
  organizationWebsite, setOrganizationWebsite,
  organizationLogo, setOrganizationLogo,
  isUploadingLogo,
  logoUploadError,
  onLogoUpload,
}) => (
  <div className="pt-2 border-t border-[#E8DDD7] space-y-3">
    <div>
      <label className="block text-xs font-semibold text-[#2D1F23] mb-1.5">
        Applicant Type <span className="text-red-500">*</span>
      </label>
      <div className="grid grid-cols-2 gap-2">
        {(['Individual Organizer', 'Organization / Institution'] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setApplicantType(type)}
            className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${applicantType === type
              ? 'bg-[#63474D]/10 border-[#63474D] text-[#63474D] font-bold shadow-xs'
              : 'bg-[#FAF7F5] border-[#E8DDD7] text-[#756366] hover:text-[#2D1F23]'
            }`}
          >
            {type}
          </button>
        ))}
      </div>
    </div>

    {applicantType === 'Individual Organizer' ? (
      <div>
        <label htmlFor="reg-personal-intro" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
          Short Personal Introduction <span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <FileText className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#756366] pointer-events-none select-none" />
          <textarea
            id="reg-personal-intro"
            name="personalIntroduction"
            rows={3}
            required
            placeholder="Briefly describe your event organizing background and interest..."
            value={personalIntroduction}
            onChange={(e) => setPersonalIntroduction(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all resize-none"
          />
        </div>
        <p className="text-[11px] text-[#756366] mt-0.5">Minimum 10 characters.</p>
      </div>
    ) : (
      <div className="space-y-2.5">
        <div>
          <label htmlFor="reg-org-name" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
            Organization Name <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Building className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none select-none" />
            <input
              id="reg-org-name"
              name="organization"
              type="text"
              required
              placeholder="e.g. Addis Tech Community"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-org-type" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
            Organization Type <span className="text-red-500">*</span>
          </label>
          <select
            id="reg-org-type"
            name="organizationType"
            value={organizationType}
            onChange={(e) => setOrganizationType(e.target.value)}
            className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all cursor-pointer"
          >
            {ORGANIZATION_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="reg-applicant-pos" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
            Your Position / Role in Organization <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Briefcase className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none select-none" />
            <input
              id="reg-applicant-pos"
              name="applicantPosition"
              type="text"
              required
              placeholder="e.g. Lead Organizer, Community Manager, Director"
              value={applicantPosition}
              onChange={(e) => setApplicantPosition(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
            />
          </div>
        </div>

        <div>
          <label htmlFor="reg-org-desc" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
            Short Organization Description <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <FileText className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#756366] pointer-events-none select-none" />
            <textarea
              id="reg-org-desc"
              name="organizationDescription"
              rows={2}
              required
              placeholder="Describe your organization's mission and event focus..."
              value={organizationDescription}
              onChange={(e) => setOrganizationDescription(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all resize-none"
            />
          </div>
          <p className="text-[11px] text-[#756366] mt-0.5">Minimum 10 characters.</p>
        </div>

        <div>
          <label htmlFor="reg-org-website" className="block text-xs font-semibold text-[#2D1F23] mb-1 cursor-pointer">
            Website or Social Link
          </label>
          <div className="relative">
            <Globe className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none select-none" />
            <input
              id="reg-org-website"
              name="organizationWebsite"
              type="url"
              placeholder="https://example.org or LinkedIn/X profile"
              value={organizationWebsite}
              onChange={(e) => setOrganizationWebsite(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs sm:text-sm text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] focus:bg-white transition-all"
            />
          </div>
        </div>
      </div>
    )}

    <OrgLogoUploadField
      label={
        applicantType === 'Individual Organizer'
          ? 'Organizer Logo / Profile Photo (PNG, JPG, WebP up to 5MB)'
          : 'Organization Logo (PNG, JPG, WebP up to 5MB)'
      }
      altText={applicantType === 'Individual Organizer' ? 'Organizer Logo' : 'Organization Logo'}
      logoUrl={organizationLogo}
      isUploading={isUploadingLogo}
      uploadError={logoUploadError}
      showVerifiedBadge
      onRemove={() => setOrganizationLogo('')}
      onUpload={onLogoUpload}
    />
  </div>
);
