import React from 'react';
import { Building2, ShieldCheck } from 'lucide-react';
import type { User } from '../../../types/user';
import { OrganizerApprovalStatusCards } from './OrganizerApprovalStatusCards';
import {
  OrganizerApplicationForm,
  type OrganizerApplicationFormProps,
} from './OrganizerApplicationForm';

interface OrganizerWorkspaceSectionProps {
  user: User;
  showApplyForm: boolean;
  setShowApplyForm: (v: boolean) => void;
  setApplyError: (v: string | null) => void;
  setApplySuccess: (v: string | null) => void;
  onLaunchWorkspace: () => void;
  formProps: Omit<OrganizerApplicationFormProps, 'user' | 'onCancel'>;
}

export const OrganizerWorkspaceSection: React.FC<OrganizerWorkspaceSectionProps> = ({
  user,
  showApplyForm,
  setShowApplyForm,
  setApplyError,
  setApplySuccess,
  onLaunchWorkspace,
  formProps,
}) => {
  const openApplyForm = () => {
    setShowApplyForm(true);
    setApplyError(null);
    setApplySuccess(null);
  };

  return (
    <div className="pt-6 border-t border-[#E8DDD7] space-y-4 max-w-2xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8DDD7] pb-4">
        <div>
          <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#63474D]" />
            Event Organizer Workspace &amp; Verification
          </h2>
          <p className="text-xs text-[#756366] mt-0.5">
            Apply using your existing Sheeba account. Manage door check-ins, issue verifiable credentials, and host events.
          </p>
        </div>
        {user.isOrganizer && (
          <span className="self-start sm:self-auto text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full border border-emerald-200">
            Approved Organizer
          </span>
        )}
      </div>

      <OrganizerApprovalStatusCards
        user={user}
        showApplyForm={showApplyForm}
        onLaunchWorkspace={onLaunchWorkspace}
        onOpenApplyForm={openApplyForm}
      />

      {(!user.organizerApprovalStatus ||
        user.organizerApprovalStatus === 'none' ||
        showApplyForm) &&
        !user.isOrganizer && (
          <div className="p-5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl space-y-4">
            {!showApplyForm ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-xs font-bold text-[#2D1F23] flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#63474D]" />
                    Apply to Become an Event Organizer
                  </h3>
                  <p className="text-[11px] text-[#756366] leading-relaxed max-w-lg">
                    Host tech meetups, hackathons, or workshops. Apply using your existing account as an Individual Organizer or an Organization / Institution.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openApplyForm}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#63474D] hover:bg-[#4E373C] text-white rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-xs"
                >
                  <Building2 className="w-3.5 h-3.5 text-[#FFA686]" />
                  <span>Start Application</span>
                </button>
              </div>
            ) : (
              <OrganizerApplicationForm
                user={user}
                onCancel={() => setShowApplyForm(false)}
                {...formProps}
              />
            )}
          </div>
        )}
    </div>
  );
};
