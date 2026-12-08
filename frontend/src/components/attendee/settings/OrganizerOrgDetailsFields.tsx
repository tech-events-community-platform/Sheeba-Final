import React from 'react';
import { Building2, Upload, User } from 'lucide-react';
import { ORGANIZATION_TYPES } from '../../../schemas/auth.schema';

interface OrganizerOrgDetailsFieldsProps {
  applicantType: 'Individual Organizer' | 'Organization / Institution';
  orgName: string;
  setOrgName: (v: string) => void;
  orgType: string;
  setOrgType: (v: string) => void;
  applicantPosition: string;
  setApplicantPosition: (v: string) => void;
  orgDescription: string;
  setOrgDescription: (v: string) => void;
  orgWebsite: string;
  setOrgWebsite: (v: string) => void;
  orgLogo: string;
  setOrgLogo: (v: string) => void;
  isUploadingLogo: boolean;
  logoUploadError: string | null;
  onLogoUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const OrganizerOrgDetailsFields: React.FC<OrganizerOrgDetailsFieldsProps> = ({
  applicantType,
  orgName,
  setOrgName,
  orgType,
  setOrgType,
  applicantPosition,
  setApplicantPosition,
  orgDescription,
  setOrgDescription,
  orgWebsite,
  setOrgWebsite,
  orgLogo,
  setOrgLogo,
  isUploadingLogo,
  logoUploadError,
  onLogoUpload,
}) => (
  <>
    {applicantType === 'Organization / Institution' && (
      <div className="space-y-3 pt-2 border-t border-[#E8DDD7]">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#63474D] block">
          2. Organization / Institution Details
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Organization Name *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Addis Tech Hub, GDG Addis, Sheba Labs"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Organization Type *
            </label>
            <select
              required
              value={orgType}
              onChange={(e) => setOrgType(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            >
              {ORGANIZATION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Applicant's Position or Role *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. President, Community Lead, Program Coordinator, Director"
              value={applicantPosition}
              onChange={(e) => setApplicantPosition(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Short Organization Description *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Briefly describe your organization's mission, focus area, and community activities..."
              value={orgDescription}
              onChange={(e) => setOrgDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Organization Website or Social Media Link (Optional)
            </label>
            <input
              type="url"
              placeholder="https://yourorganization.org or https://t.me/yourcommunity"
              value={orgWebsite}
              onChange={(e) => setOrgWebsite(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
            />
          </div>
        </div>
      </div>
    )}

    <div className="pt-2 border-t border-[#E8DDD7]">
      <label className="block text-xs font-bold text-[#2D1F23] mb-2">
        {applicantType === 'Individual Organizer'
          ? 'Organizer Logo / Profile Photo'
          : 'Organization Logo'}{' '}
        (Optional)
      </label>
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-white border border-[#E8DDD7] rounded-2xl">
        <div className="w-16 h-16 rounded-full border-2 border-[#E8DDD7] overflow-hidden bg-[#FAF7F5] flex items-center justify-center shrink-0 shadow-xs relative">
          {orgLogo ? (
            <img
              src={orgLogo}
              alt={
                applicantType === 'Individual Organizer' ? 'Organizer Logo' : 'Organization Logo'
              }
              className="w-full h-full object-cover"
            />
          ) : applicantType === 'Individual Organizer' ? (
            <User className="w-8 h-8 text-[#63474D]/40" />
          ) : (
            <Building2 className="w-8 h-8 text-[#63474D]/40" />
          )}
        </div>

        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-3">
            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#63474D]/10 hover:bg-[#63474D]/20 text-[#63474D] text-xs font-bold cursor-pointer transition-all">
              <Upload className="w-3.5 h-3.5" />
              <span>
                {isUploadingLogo ? 'Uploading...' : orgLogo ? 'Change Logo' : 'Upload Logo'}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onLogoUpload}
                disabled={isUploadingLogo}
                className="hidden"
              />
            </label>

            {orgLogo && (
              <button
                type="button"
                onClick={() => setOrgLogo('')}
                className="text-xs text-rose-600 hover:text-rose-700 font-semibold"
              >
                Remove
              </button>
            )}
          </div>

          {logoUploadError && <p className="text-[11px] text-red-600 font-medium">{logoUploadError}</p>}

          <p className="text-[11px] text-[#756366] leading-relaxed">
            PNG, JPG, or WebP up to 5MB. Uploaded via Cloudinary. Displayed on public event pages and organizer listings.
          </p>
        </div>
      </div>
    </div>
  </>
);
