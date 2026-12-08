import React from 'react';
import { Briefcase, Building, FileText, Globe, User } from 'lucide-react';
import { ORGANIZATION_TYPES } from '../../../schemas';
import { formatPhoneInput } from '../../../utils/phone';
import { OrgLogoUploadField } from '../../shared/OrgLogoUploadField';

interface ResponseInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  icon: React.ReactNode;
  required?: boolean;
  placeholder?: string;
}

const ResponseIconInput: React.FC<ResponseInputProps> = ({
  id, label, value, onChange, icon, required, placeholder,
}) => (
  <div>
    <label htmlFor={id} className="block text-xs font-semibold text-[#2D1F23] mb-1">{label}</label>
    <div className="relative">
      {icon}
      <input
        id={id}
        type="text"
        required={required}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
      />
    </div>
  </div>
);

interface Props {
  applicantType: 'Individual Organizer' | 'Organization / Institution';
  setApplicantType: (v: 'Individual Organizer' | 'Organization / Institution') => void;
  personalIntro: string;
  setPersonalIntro: (v: string) => void;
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
  phone: string;
  setPhone: (v: string) => void;
}

export const OrganizerResponseDetailsFields: React.FC<Props> = ({
  applicantType, setApplicantType, personalIntro, setPersonalIntro, orgName, setOrgName, orgType, setOrgType,
  applicantPosition, setApplicantPosition, orgDescription, setOrgDescription, orgWebsite, setOrgWebsite,
  orgLogo, setOrgLogo, isUploadingLogo, logoUploadError, onLogoUpload, phone, setPhone,
}) => (
  <div className="pt-4 border-t border-[#E8DDD7] space-y-4">
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#63474D] flex items-center gap-1.5">
          <Briefcase className="w-3.5 h-3.5" />
          Update Submitted Application Details
        </h3>
        <p className="text-[11px] text-[#756366]">
          Review or update the fields below if corrections were requested.
        </p>
      </div>
    </div>

    <div>
      <label className="block text-xs font-semibold text-[#2D1F23] mb-1">Applicant Type</label>
      <div className="grid grid-cols-2 gap-2">
        {(['Individual Organizer', 'Organization / Institution'] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => setApplicantType(type)}
            className={`py-2 px-3 rounded-xl text-xs font-semibold border transition-all text-center cursor-pointer ${
              applicantType === type
                ? 'bg-[#63474D]/10 border-[#63474D] text-[#63474D] font-bold shadow-xs'
                : 'bg-[#FAF7F5] border-[#E8DDD7] text-[#756366]'
            }`}
          >
            {type}
          </button>
        ))}
      </div>
    </div>

    {applicantType === 'Organization / Institution' ? (
      <div className="space-y-3 pt-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ResponseIconInput
            id="resp-org-name"
            label="Organization Name"
            value={orgName}
            onChange={setOrgName}
            required
            icon={<Building className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none" />}
          />

          <div>
            <label htmlFor="resp-org-type" className="block text-xs font-semibold text-[#2D1F23] mb-1">
              Organization Type
            </label>
            <select
              id="resp-org-type"
              value={orgType}
              onChange={(e) => setOrgType(e.target.value)}
              className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer"
            >
              {ORGANIZATION_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>
        </div>

        <ResponseIconInput
          id="resp-pos"
          label="Your Position or Role in Organization"
          value={applicantPosition}
          onChange={setApplicantPosition}
          required
          icon={<User className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none" />}
        />

        <div>
          <label htmlFor="resp-desc" className="block text-xs font-semibold text-[#2D1F23] mb-1">
            Short Organization Description
          </label>
          <div className="relative">
            <FileText className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#756366] pointer-events-none" />
            <textarea
              id="resp-desc"
              rows={2}
              required
              value={orgDescription}
              onChange={(e) => setOrgDescription(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] resize-none"
            />
          </div>
        </div>

        <ResponseIconInput
          id="resp-website"
          label="Website or Social Link (Add or Update)"
          value={orgWebsite}
          onChange={setOrgWebsite}
          placeholder="https://example.com or social profile"
          icon={<Globe className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#756366] pointer-events-none" />}
        />
      </div>
    ) : (
      <div>
        <label htmlFor="resp-intro" className="block text-xs font-semibold text-[#2D1F23] mb-1">
          Short Personal Introduction
        </label>
        <div className="relative">
          <FileText className="w-3.5 h-3.5 absolute left-3 top-2.5 text-[#756366] pointer-events-none" />
          <textarea
            id="resp-intro"
            rows={3}
            required
            value={personalIntro}
            onChange={(e) => setPersonalIntro(e.target.value)}
            className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] resize-none"
          />
        </div>
      </div>
    )}

    <OrgLogoUploadField
      label={`${applicantType === 'Individual Organizer' ? 'Organizer Logo / Profile Photo' : 'Organization Logo'} (Optional)`}
      altText={applicantType === 'Individual Organizer' ? 'Organizer Logo' : 'Organization Logo'}
      logoUrl={orgLogo}
      isUploading={isUploadingLogo}
      uploadError={logoUploadError}
      onRemove={() => setOrgLogo('')}
      onUpload={onLogoUpload}
    />

    <div>
      <label htmlFor="resp-phone" className="block text-xs font-semibold text-[#2D1F23] mb-1">Phone Number</label>
      <input
        id="resp-phone"
        type="tel"
        maxLength={10}
        placeholder="0912345678"
        value={phone}
        onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
        className="w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
      />
    </div>
  </div>
);
