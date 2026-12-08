import React from 'react';
import { Briefcase, FileText, Globe, Phone, User } from 'lucide-react';
import { ACCOUNT_ORGANIZATION_TYPES } from './accountProfileHelpers';

interface OrganizerCoreFieldsSectionProps {
  applicantType: 'Organization / Institution' | 'Individual Organizer';
  organization: string;
  setOrganization: (v: string) => void;
  organizationType: string;
  setOrganizationType: (v: string) => void;
  applicantPosition: string;
  setApplicantPosition: (v: string) => void;
  name: string;
  setName: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  organizationWebsite: string;
  setOrganizationWebsite: (v: string) => void;
  bio: string;
  setBio: (v: string) => void;
}

const inputCls =
  'w-full px-3.5 py-2.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]';

export const OrganizerCoreFieldsSection: React.FC<OrganizerCoreFieldsSectionProps> = (p) => {
  const isOrg = p.applicantType === 'Organization / Institution';

  return (
    <div className="space-y-4">
      {isOrg && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Organization Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={p.organization}
              onChange={(e) => p.setOrganization(e.target.value)}
              placeholder="e.g. GDG Addis, Techawat Solutions"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1">
              Organization Type
            </label>
            <select
              value={p.organizationType}
              onChange={(e) => p.setOrganizationType(e.target.value)}
              className={`${inputCls} cursor-pointer`}
            >
              {ACCOUNT_ORGANIZATION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {isOrg && (
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-[#63474D]" />
              Your Position / Role
            </label>
            <input
              type="text"
              value={p.applicantPosition}
              onChange={(e) => p.setApplicantPosition(e.target.value)}
              placeholder="e.g. Lead Organizer, Founder, Community Director"
              className={inputCls}
            />
          </div>
        )}
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
            <User className="w-3.5 h-3.5 text-[#63474D]" />
            {isOrg ? 'Lead Contact Name' : 'Full Legal Name'} <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={p.name}
            onChange={(e) => p.setName(e.target.value)}
            placeholder={isOrg ? 'Your full legal name' : 'Your full name'}
            className={inputCls}
          />
        </div>
        {!isOrg && (
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#63474D]" />
              Contact Phone Number
            </label>
            <input
              type="text"
              value={p.phone}
              onChange={(e) => p.setPhone(e.target.value)}
              placeholder="+251 911 000 000"
              className={inputCls}
            />
          </div>
        )}
      </div>

      {isOrg ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#63474D]" />
              Official Contact Phone
            </label>
            <input
              type="text"
              value={p.phone}
              onChange={(e) => p.setPhone(e.target.value)}
              placeholder="+251 911 000 000"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-[#63474D]" />
              Official Website or Portal Link
            </label>
            <input
              type="text"
              value={p.organizationWebsite}
              onChange={(e) => p.setOrganizationWebsite(e.target.value)}
              placeholder="https://yourorganization.com"
              className={inputCls}
            />
          </div>
        </div>
      ) : (
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5 text-[#63474D]" />
            Portfolio / Social Profile Link
          </label>
          <input
            type="text"
            value={p.organizationWebsite}
            onChange={(e) => p.setOrganizationWebsite(e.target.value)}
            placeholder="https://github.com/... or https://linkedin.com/in/..."
            className={inputCls}
          />
        </div>
      )}

      <div>
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-[#63474D]" />
          {isOrg ? 'Organization Description / Mission' : 'Personal Introduction & Organizer Bio'}
        </label>
        <textarea
          rows={3}
          value={p.bio}
          onChange={(e) => p.setBio(e.target.value)}
          placeholder={
            isOrg
              ? "Briefly describe your organization's mission and community background..."
              : 'Tell attendees about your background organizing meetups, workshops, or tech community events...'
          }
          className={inputCls}
        />
      </div>
    </div>
  );
};
