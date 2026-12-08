import React from 'react';
import { AlertCircle, Briefcase, CheckCircle2, Clock } from 'lucide-react';
import type { User } from '../../../types/user';

interface OrganizerApprovalStatusCardsProps {
  user: User;
  showApplyForm: boolean;
  onLaunchWorkspace: () => void;
  onOpenApplyForm: () => void;
}

export const OrganizerApprovalStatusCards: React.FC<OrganizerApprovalStatusCardsProps> = ({
  user,
  showApplyForm,
  onLaunchWorkspace,
  onOpenApplyForm,
}) => (
  <>
    {user.isOrganizer && (
      <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
            <div>
              <h3 className="text-xs font-bold text-emerald-950">Organizer Access Activated</h3>
              <p className="text-[11px] text-emerald-800">
                {user.organization
                  ? `Official profile: ${user.organization}`
                  : 'You have full organizer access.'}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full border border-emerald-200">
            Approved
          </span>
        </div>
        <p className="text-xs text-emerald-900 leading-relaxed">
          Your account has full administrative access to create events, configure check-in scanners, and award verifiable credentials. Switch to your Organizer Workspace below.
        </p>
        <div className="pt-1">
          <button
            type="button"
            onClick={onLaunchWorkspace}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#63474D] hover:bg-[#4E373C] text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Briefcase className="w-4 h-4 text-[#FFA686]" />
            <span>Launch Organizer Workspace</span>
          </button>
        </div>
      </div>
    )}

    {user.organizerApprovalStatus === 'more_info_needed' && !user.isOrganizer && !showApplyForm && (
      <div className="p-5 bg-amber-50 border border-amber-300 rounded-2xl space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-700 shrink-0 animate-pulse" />
            <div>
              <h3 className="text-xs font-bold text-amber-950">Additional Information Requested</h3>
              <p className="text-[11px] text-amber-800">
                The Sheeba administration requested more information to finalize your organizer application.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full border border-amber-200">
            Action Required
          </span>
        </div>
        {user.organizerInfoRequestedNotes && (
          <div className="p-3 bg-white/80 border border-amber-200 rounded-xl text-xs text-amber-950 space-y-1">
            <span className="font-bold text-[11px] uppercase tracking-wider text-amber-900">
              Admin Note:
            </span>
            <p className="text-xs leading-relaxed">{user.organizerInfoRequestedNotes}</p>
          </div>
        )}
        <div className="pt-1">
          <button
            type="button"
            onClick={onOpenApplyForm}
            className="inline-flex items-center gap-2 px-4 py-2 bg-amber-700 hover:bg-amber-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <span>Update Application Details</span>
          </button>
        </div>
      </div>
    )}

    {user.organizerApprovalStatus === 'pending' && !user.isOrganizer && !showApplyForm && (
      <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-700 shrink-0 animate-pulse" />
            <div>
              <h3 className="text-xs font-bold text-amber-950">Organizer Application Under Review</h3>
              <p className="text-[11px] text-amber-800">
                {user.applicantType
                  ? `Applicant Type: ${user.applicantType}`
                  : 'Awaiting administrative verification'}
              </p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full border border-amber-200">
            Pending
          </span>
        </div>
        <p className="text-xs text-amber-900 leading-relaxed">
          Your application was submitted and is currently in the Sheeba Admin queue for manual review. Your attendee and exhibitor permissions remain active. Once approved, you will be able to access the Organizer Workspace.
        </p>
        {user.organizerAppliedAt && (
          <p className="text-[11px] text-amber-700 font-medium">
            Submitted on:{' '}
            {new Date(user.organizerAppliedAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}
          </p>
        )}
      </div>
    )}

    {user.organizerApprovalStatus === 'rejected' && !user.isOrganizer && !showApplyForm && (
      <div className="p-5 bg-rose-50 border border-rose-200 rounded-2xl space-y-3 shadow-xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-700 shrink-0" />
            <div>
              <h3 className="text-xs font-bold text-rose-950">Organizer Application Declined</h3>
              <p className="text-[11px] text-rose-800">
                Your previous application was not approved by the admin team.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-rose-100 text-rose-800 px-2.5 py-1 rounded-full border border-rose-200">
            Rejected
          </span>
        </div>
        {user.organizerRejectionReason && (
          <div className="p-3 bg-white/80 border border-rose-200 rounded-xl text-xs text-rose-950 space-y-1">
            <span className="font-bold text-[11px] uppercase tracking-wider text-rose-900">
              Reason for decision:
            </span>
            <p className="text-xs leading-relaxed">{user.organizerRejectionReason}</p>
          </div>
        )}
        <p className="text-xs text-rose-900 leading-relaxed">
          <strong>Your attendee account remains fully active.</strong> Rejection does not deactivate your account. You can review and update your application details to submit an updated application.
        </p>
        <div>
          <button
            type="button"
            onClick={onOpenApplyForm}
            className="inline-flex items-center gap-2 px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <span>Update &amp; Re-apply</span>
          </button>
        </div>
      </div>
    )}
  </>
);
