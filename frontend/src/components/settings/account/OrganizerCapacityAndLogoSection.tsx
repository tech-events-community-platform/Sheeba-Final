import React from 'react';
import { Building, Image, Loader2, Trash2, Upload, User } from 'lucide-react';

interface OrganizerCapacityAndLogoSectionProps {
  applicantType: 'Organization / Institution' | 'Individual Organizer';
  setApplicantType: (v: 'Organization / Institution' | 'Individual Organizer') => void;
  organization: string;
  setOrganization: (v: string) => void;
  organizationLogo: string;
  setOrganizationLogo: (v: string) => void;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  setLogoUploadError: (v: string | null) => void;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const OrganizerCapacityAndLogoSection: React.FC<
  OrganizerCapacityAndLogoSectionProps
> = ({
  applicantType,
  setApplicantType,
  organization,
  setOrganization,
  organizationLogo,
  setOrganizationLogo,
  isUploadingLogo,
  logoUploadError,
  setLogoUploadError,
  onLogoUpload,
}) => (
  <>
    <div>
      <label className="block text-xs font-bold text-[#2D1F23] mb-2 uppercase tracking-wider">
        Organizer Capacity &amp; Type
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            setApplicantType('Organization / Institution');
            if (organization === 'Individual Organizer') setOrganization('');
          }}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
            applicantType === 'Organization / Institution'
              ? 'border-[#63474D] bg-[#63474D]/5 ring-2 ring-[#63474D]/20'
              : 'border-[#E8DDD7] bg-[#FAF7F5] hover:border-gray-400'
          }`}
        >
          <div
            className={`p-2 rounded-xl shrink-0 ${
              applicantType === 'Organization / Institution'
                ? 'bg-[#63474D] text-white'
                : 'bg-gray-200 text-gray-600'
            }`}
          >
            <Building className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-xs font-bold text-[#2D1F23]">
              Organization / Institution
            </span>
            <span className="text-[11px] text-[#756366] leading-tight block mt-0.5">
              Company, tech community, university club, or registered NGO.
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setApplicantType('Individual Organizer')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-start gap-3 ${
            applicantType === 'Individual Organizer'
              ? 'border-[#63474D] bg-[#63474D]/5 ring-2 ring-[#63474D]/20'
              : 'border-[#E8DDD7] bg-[#FAF7F5] hover:border-gray-400'
          }`}
        >
          <div
            className={`p-2 rounded-xl shrink-0 ${
              applicantType === 'Individual Organizer'
                ? 'bg-[#63474D] text-white'
                : 'bg-gray-200 text-gray-600'
            }`}
          >
            <User className="w-4 h-4" />
          </div>
          <div>
            <span className="block text-xs font-bold text-[#2D1F23]">Individual Organizer</span>
            <span className="text-[11px] text-[#756366] leading-tight block mt-0.5">
              Independent organizer hosting events under your personal name.
            </span>
          </div>
        </button>
      </div>
    </div>

    <div className="p-4 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl space-y-3">
      <label className="block text-xs font-bold text-[#2D1F23] flex items-center gap-1.5 uppercase tracking-wider">
        <Image className="w-3.5 h-3.5 text-[#63474D]" />
        {applicantType === 'Individual Organizer'
          ? 'Organizer Profile Photo'
          : 'Organization Brand Logo'}
        <span className="text-gray-400 font-normal lowercase">
          (Optional - PNG, JPG, WebP up to 5MB)
        </span>
      </label>

      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="w-16 h-16 rounded-2xl bg-white border border-[#E8DDD7] overflow-hidden shrink-0 flex items-center justify-center shadow-2xs">
          {organizationLogo ? (
            <img
              src={organizationLogo}
              alt="Logo preview"
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          ) : applicantType === 'Individual Organizer' ? (
            <User className="w-8 h-8 text-gray-400" />
          ) : (
            <Building className="w-8 h-8 text-gray-400" />
          )}
        </div>

        <div className="space-y-1.5 flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#63474D] hover:bg-[#52393F] text-white rounded-xl text-xs font-semibold cursor-pointer transition-colors shadow-2xs">
              {isUploadingLogo ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Upload className="w-3.5 h-3.5" />
              )}
              <span>
                {isUploadingLogo
                  ? 'Uploading...'
                  : organizationLogo
                  ? 'Replace Logo'
                  : 'Upload Logo'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp"
                onChange={onLogoUpload}
                disabled={isUploadingLogo}
                className="hidden"
              />
            </label>

            {organizationLogo ? (
              <button
                type="button"
                onClick={() => {
                  setOrganizationLogo('');
                  setLogoUploadError(null);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 bg-red-50/50 hover:bg-red-50 text-red-600 rounded-xl text-xs font-semibold transition-colors cursor-pointer shadow-2xs"
                title="Remove logo"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove Logo</span>
              </button>
            ) : null}
          </div>

          {logoUploadError && <p className="text-[11px] text-red-600 font-medium">{logoUploadError}</p>}
          <p className="text-[10px] text-gray-400">
            {organizationLogo
              ? 'Current logo is displayed. Click Replace Logo to change it or Remove Logo to clear it.'
              : 'Upload a brand logo or profile photo. Appears on event posters and attendee certificates.'}
          </p>
        </div>
      </div>
    </div>
  </>
);
