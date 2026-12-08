import React from 'react';
import { AlertCircle, Building2, CheckCircle2, Lock } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { User } from '../../../types/user';
import { OrganizerCommonFields } from './OrganizerCommonFields';
import { OrganizerOrgDetailsFields } from './OrganizerOrgDetailsFields';

export interface OrganizerApplicationFormProps {
  user: User;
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
  orgPhone: string;
  setOrgPhone: (v: string) => void;
  applyPassword: string;
  setApplyPassword: (v: string) => void;
  isApplying: boolean;
  applyError: string | null;
  applySuccess: string | null;
  onCancel: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const OrganizerApplicationForm: React.FC<OrganizerApplicationFormProps> = (props) => (
  <form onSubmit={props.onSubmit} className="space-y-5">
    <div className="flex items-center justify-between pb-3 border-b border-[#E8DDD7]">
      <div>
        <h3 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#63474D]" />
          Organizer Application Form
        </h3>
        <p className="text-[11px] text-[#756366]">
          Applying with your existing Sheeba account ({props.user.email}). No duplicate account created.
        </p>
      </div>
      <button
        type="button"
        onClick={props.onCancel}
        className="text-xs text-[#756366] hover:text-[#2D1F23] cursor-pointer"
      >
        Cancel
      </button>
    </div>

    {props.user.organizerInfoRequestedNotes && (
      <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs text-amber-950 space-y-1">
        <span className="font-bold text-[11px] uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-amber-700" />
          Information Requested by Admin:
        </span>
        <p className="text-xs font-medium leading-relaxed">
          {props.user.organizerInfoRequestedNotes}
        </p>
      </div>
    )}

    {props.applyError && (
      <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
        <span>{props.applyError}</span>
      </div>
    )}

    {props.applySuccess && (
      <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
        <span>{props.applySuccess}</span>
      </div>
    )}

    <OrganizerCommonFields
      userName={props.user.name}
      userEmail={props.user.email}
      orgPhone={props.orgPhone}
      setOrgPhone={props.setOrgPhone}
      applicantType={props.applicantType}
      setApplicantType={props.setApplicantType}
      personalIntro={props.personalIntro}
      setPersonalIntro={props.setPersonalIntro}
    />

    <OrganizerOrgDetailsFields
      applicantType={props.applicantType}
      orgName={props.orgName}
      setOrgName={props.setOrgName}
      orgType={props.orgType}
      setOrgType={props.setOrgType}
      applicantPosition={props.applicantPosition}
      setApplicantPosition={props.setApplicantPosition}
      orgDescription={props.orgDescription}
      setOrgDescription={props.setOrgDescription}
      orgWebsite={props.orgWebsite}
      setOrgWebsite={props.setOrgWebsite}
      orgLogo={props.orgLogo}
      setOrgLogo={props.setOrgLogo}
      isUploadingLogo={props.isUploadingLogo}
      logoUploadError={props.logoUploadError}
      onLogoUpload={props.onLogoUpload}
    />

    {props.user?.hasPassword !== false && (
      <div className="pt-2 border-t border-[#E8DDD7]">
        <label className="block text-xs font-bold text-[#2D1F23] mb-1 flex items-center gap-1">
          <Lock className="w-3 h-3 text-[#63474D]" />
          Account Password Verification *
        </label>
        <input
          type="password"
          required
          placeholder="••••••••"
          value={props.applyPassword}
          onChange={(e) => props.setApplyPassword(e.target.value)}
          className="w-full sm:w-1/2 px-3.5 py-2.5 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
        <p className="text-[11px] text-[#756366] mt-1">
          Confirming your password verifies your identity before submitting your organizer application.
        </p>
      </div>
    )}

    <div className="flex items-center gap-2 pt-2">
      <Button
        type="submit"
        variant="primary"
        size="sm"
        disabled={props.isApplying || props.isUploadingLogo}
      >
        {props.isApplying
          ? 'Submitting Application...'
          : props.user.organizerApprovalStatus === 'more_info_needed'
          ? 'Update & Resubmit Application'
          : 'Submit Application for Admin Review'}
      </Button>
      <Button type="button" variant="outline" size="sm" onClick={props.onCancel}>
        Cancel
      </Button>
    </div>
  </form>
);
