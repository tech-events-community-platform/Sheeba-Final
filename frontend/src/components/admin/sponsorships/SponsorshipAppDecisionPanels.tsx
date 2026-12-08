import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';

interface SponsorshipAppDecisionPanelsProps {
  selectedApp: any;
  isApproving: boolean;
  isRejecting: boolean;
  approvalNotes: string;
  rejectionReason: string;
  actionSubmitting: boolean;
  onSetApproving: (val: boolean) => void;
  onSetRejecting: (val: boolean) => void;
  onApprovalNotesChange: (val: string) => void;
  onRejectionReasonChange: (val: string) => void;
  onClearError: () => void;
  onApprove: () => void;
  onReject: () => void;
}

export const SponsorshipAppDecisionPanels: React.FC<SponsorshipAppDecisionPanelsProps> = ({
  selectedApp, isApproving, isRejecting, approvalNotes, rejectionReason, actionSubmitting,
  onSetApproving, onSetRejecting, onApprovalNotesChange, onRejectionReasonChange,
  onClearError, onApprove, onReject,
}) => {
  if (selectedApp.status !== 'PENDING') {
    return (
      <div className={`p-4 rounded-2xl border text-xs space-y-1.5 ${selectedApp.status === 'APPROVED' ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-rose-50 border-rose-200 text-rose-900'}`}>
        <div className="flex items-center gap-2 font-bold">
          {selectedApp.status === 'APPROVED' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <XCircle className="w-4 h-4 text-rose-600" />}
          <span>Application Decision: {selectedApp.status}</span>
        </div>
        {selectedApp.rejectionReason && <p className="italic">Reason: "{selectedApp.rejectionReason}"</p>}
        {selectedApp.reviewer && (
          <p className="text-[11px] text-gray-500">Reviewed by {selectedApp.reviewer.name} on {new Date(selectedApp.reviewedAt).toLocaleString()}</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4 pt-2 border-t border-gray-100">
      {isApproving && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl space-y-3 animate-fade-in">
          <h4 className="font-serif font-bold text-sm text-emerald-900">Confirm Application Approval</h4>
          <p className="text-xs text-emerald-800 leading-relaxed">
            Approving this application will notify both <strong>{selectedApp.sponsor?.companyName}</strong> and the event organizer <strong>{selectedApp.organizer?.organization}</strong>. The organizer will be granted access to the approved sponsor's contact information.
          </p>
          <textarea
            rows={2}
            value={approvalNotes}
            onChange={(e) => onApprovalNotesChange(e.target.value)}
            placeholder="Optional internal administration notes..."
            className="w-full p-2.5 text-xs bg-white border border-emerald-300 rounded-xl focus:outline-none text-gray-900"
          />
          <div className="flex items-center gap-2">
            <button type="button" disabled={actionSubmitting} onClick={onApprove} className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer disabled:opacity-50">
              {actionSubmitting ? 'Approving...' : 'Confirm Approval & Notify'}
            </button>
            <button type="button" onClick={() => onSetApproving(false)} className="px-3 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900">Cancel</button>
          </div>
        </div>
      )}

      {isRejecting && (
        <div className="p-4 bg-rose-50 border border-rose-300 rounded-2xl space-y-3 animate-fade-in">
          <h4 className="font-serif font-bold text-sm text-rose-900">Reject Application with Reason</h4>
          <p className="text-xs text-rose-800 leading-relaxed">
            A mandatory rejection reason will be dispatched to <strong>{selectedApp.sponsor?.companyName}</strong> so they understand why their application was declined. They may submit a revised application for this pitch.
          </p>
          <textarea
            required
            rows={3}
            value={rejectionReason}
            onChange={(e) => onRejectionReasonChange(e.target.value)}
            placeholder="Provide feedback (e.g. Package is sold out, proposed budget does not meet tier requirements, conflicting sponsor category)..."
            className="w-full p-2.5 text-xs bg-white border border-rose-300 rounded-xl focus:outline-none text-gray-900"
          />
          <div className="flex items-center gap-2">
            <button type="button" disabled={actionSubmitting} onClick={onReject} className="px-4 py-2 bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs rounded-xl shadow-xs cursor-pointer disabled:opacity-50">
              {actionSubmitting ? 'Rejecting...' : 'Confirm Rejection & Send Feedback'}
            </button>
            <button type="button" onClick={() => onSetRejecting(false)} className="px-3 py-2 text-xs font-semibold text-gray-600 hover:text-gray-900">Cancel</button>
          </div>
        </div>
      )}

      {!isApproving && !isRejecting && (
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => { onSetRejecting(true); onSetApproving(false); onClearError(); }}
            className="px-5 py-2.5 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
          >
            <XCircle className="w-4 h-4" /><span>Reject Application</span>
          </button>
          <button
            type="button"
            onClick={() => { onSetApproving(true); onSetRejecting(false); onClearError(); }}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" /><span>Approve Application</span>
          </button>
        </div>
      )}
    </div>
  );
};
