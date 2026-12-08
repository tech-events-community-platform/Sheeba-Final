import React from 'react';
import { HelpCircle, XCircle } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { OrganizerRecord } from './adminUserTypes';

interface OrganizerReviewActionsProps {
  organizer: OrganizerRecord;
  reviewActionTab: 'idle' | 'reject' | 'request_info';
  rejectionReasonInput: string;
  requestInfoNotesInput: string;
  actionLoadingId: string | null;
  onClose: () => void;
  onSetActionTab: (tab: 'idle' | 'reject' | 'request_info') => void;
  onRejectionReasonChange: (value: string) => void;
  onRequestInfoNotesChange: (value: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onRequestInfo: (id: string) => void;
  onOpenStatusModal: (org: OrganizerRecord) => void;
}

export const OrganizerReviewActions: React.FC<OrganizerReviewActionsProps> = ({
  organizer,
  reviewActionTab,
  rejectionReasonInput,
  requestInfoNotesInput,
  actionLoadingId,
  onClose,
  onSetActionTab,
  onRejectionReasonChange,
  onRequestInfoNotesChange,
  onApprove,
  onReject,
  onRequestInfo,
  onOpenStatusModal,
}) => {
  if (reviewActionTab === 'idle') {
    return (
      <div className="pt-3 border-t border-[#E8DDD7] flex flex-wrap items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => onSetActionTab('request_info')} className="border-amber-300 text-amber-800 hover:bg-amber-50 text-xs">
            Request Info
          </Button>
          {organizer.approvalStatus !== 'approved' ? (
            <>
              <Button size="sm" variant="outline" onClick={() => onSetActionTab('reject')} className="border-red-300 text-red-700 hover:bg-red-50 text-xs">
                Reject
              </Button>
              <Button size="sm" variant="primary" isLoading={actionLoadingId === organizer.id} onClick={() => onApprove(organizer.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
                Approve Application
              </Button>
            </>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                onClose();
                onOpenStatusModal(organizer);
              }}
              className={`text-xs ${organizer.isActive ? 'border-red-300 text-red-700 hover:bg-red-50' : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'}`}
            >
              {organizer.isActive ? 'Deactivate Account' : 'Activate Account'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (reviewActionTab === 'reject') {
    return (
      <div className="pt-3 border-t border-[#E8DDD7] space-y-3 bg-red-50/50 p-4 rounded-2xl border border-red-200">
        <div className="flex items-center justify-between">
          <h5 className="font-bold text-xs text-red-800 flex items-center gap-1.5">
            <XCircle className="w-4 h-4 text-red-600" />
            Specify Reason for Rejection
          </h5>
          <button type="button" onClick={() => onSetActionTab('idle')} className="text-xs text-[#756366] hover:text-[#2D1F23]">
            Cancel
          </button>
        </div>
        <textarea
          value={rejectionReasonInput}
          onChange={(e) => onRejectionReasonChange(e.target.value)}
          placeholder="Explain clearly to the applicant why their organizer application cannot be approved at this time..."
          rows={3}
          className="w-full p-2.5 text-xs bg-white border border-red-300 rounded-xl focus:outline-none focus:border-red-500 text-[#2D1F23]"
        />
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onSetActionTab('idle')}>Cancel</Button>
          <Button size="sm" isLoading={actionLoadingId === organizer.id} onClick={() => onReject(organizer.id)} className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs">
            Confirm Rejection & Notify
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-3 border-t border-[#E8DDD7] space-y-3 bg-amber-50/50 p-4 rounded-2xl border border-amber-200">
      <div className="flex items-center justify-between">
        <h5 className="font-bold text-xs text-amber-900 flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-amber-700" />
          Request Additional Information
        </h5>
        <button type="button" onClick={() => onSetActionTab('idle')} className="text-xs text-[#756366] hover:text-[#2D1F23]">
          Cancel
        </button>
      </div>
      <textarea
        value={requestInfoNotesInput}
        onChange={(e) => onRequestInfoNotesChange(e.target.value)}
        placeholder="Specify what additional details or corrections are needed before this application can be approved..."
        rows={3}
        className="w-full p-2.5 text-xs bg-white border border-amber-300 rounded-xl focus:outline-none focus:border-amber-500 text-[#2D1F23]"
      />
      <div className="flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={() => onSetActionTab('idle')}>Cancel</Button>
        <Button size="sm" isLoading={actionLoadingId === organizer.id} onClick={() => onRequestInfo(organizer.id)} className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs">
          Send Request to Applicant
        </Button>
      </div>
    </div>
  );
};
