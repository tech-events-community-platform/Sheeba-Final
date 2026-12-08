import React from 'react';
import { ORGANIZER_APPLICANT_TYPES } from '../../../schemas/auth.schema';
import { formatPhoneInput } from '../../../utils/phone';

interface OrganizerCommonFieldsProps {
  userName: string;
  userEmail: string;
  orgPhone: string;
  setOrgPhone: (v: string) => void;
  applicantType: 'Individual Organizer' | 'Organization / Institution';
  setApplicantType: (v: 'Individual Organizer' | 'Organization / Institution') => void;
  personalIntro: string;
  setPersonalIntro: (v: string) => void;
}

export const OrganizerCommonFields: React.FC<OrganizerCommonFieldsProps> = ({
  userName,
  userEmail,
  orgPhone,
  setOrgPhone,
  applicantType,
  setApplicantType,
  personalIntro,
  setPersonalIntro,
}) => (
  <>
    <div className="space-y-3">
      <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#63474D] block">
        1. Common Information
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">
            Full Name (From Account)
          </label>
          <input
            type="text"
            disabled
            value={userName}
            className="w-full px-3.5 py-2 bg-gray-100 border border-[#E8DDD7] rounded-xl text-xs text-gray-600 cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">
            Email Address (From Account)
          </label>
          <input
            type="email"
            disabled
            value={userEmail}
            className="w-full px-3.5 py-2 bg-gray-100 border border-[#E8DDD7] rounded-xl text-xs text-gray-600 cursor-not-allowed"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Phone Number *</label>
          <input
            type="tel"
            required
            maxLength={10}
            placeholder="0912345678"
            value={orgPhone}
            onChange={(e) => setOrgPhone(formatPhoneInput(e.target.value))}
            className="w-full px-3.5 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">Applicant Type *</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {ORGANIZER_APPLICANT_TYPES.map((type) => (
              <label
                key={type}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                  applicantType === type
                    ? 'bg-[#63474D]/5 border-[#63474D] ring-1 ring-[#63474D]'
                    : 'bg-white border-[#E8DDD7] hover:bg-gray-50'
                }`}
              >
                <input
                  type="radio"
                  name="applicantType"
                  value={type}
                  checked={applicantType === type}
                  onChange={() => setApplicantType(type)}
                  className="w-4 h-4 text-[#63474D] focus:ring-[#63474D]"
                />
                <div>
                  <div className="font-bold text-xs text-[#2D1F23]">{type}</div>
                  <div className="text-[10px] text-[#756366]">
                    {type === 'Individual Organizer'
                      ? 'Solo community leader or independent host'
                      : 'University, business, student club, or NGO'}
                  </div>
                </div>
              </label>
            ))}
          </div>
        </div>
      </div>
    </div>

    {applicantType === 'Individual Organizer' && (
      <div className="space-y-3 pt-2 border-t border-[#E8DDD7]">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#63474D] block">
          2. Individual Organizer Details
        </span>

        <div>
          <label className="block text-xs font-bold text-[#2D1F23] mb-1">
            Short Personal Introduction *
          </label>
          <textarea
            rows={3}
            required
            placeholder="Introduce yourself, your background in the community, and what kind of gatherings you plan to organize..."
            value={personalIntro}
            onChange={(e) => setPersonalIntro(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
          />
          <p className="text-[11px] text-[#756366] mt-1">
            As an individual applicant, you are not required to provide organization information.
          </p>
        </div>
      </div>
    )}
  </>
);
