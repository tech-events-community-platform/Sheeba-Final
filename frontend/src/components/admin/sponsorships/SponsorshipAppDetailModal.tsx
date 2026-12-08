import React from 'react';
import { AlertCircle, ExternalLink, Mail, Phone, RotateCcw } from 'lucide-react';
import { SponsorshipAppDecisionPanels } from './SponsorshipAppDecisionPanels';

interface SponsorshipAppDetailModalProps {
  selectedApp: any | null;
  actionError: string | null;
  isApproving: boolean;
  isRejecting: boolean;
  approvalNotes: string;
  rejectionReason: string;
  actionSubmitting: boolean;
  onClose: () => void;
  onSetApproving: (val: boolean) => void;
  onSetRejecting: (val: boolean) => void;
  onApprovalNotesChange: (val: string) => void;
  onRejectionReasonChange: (val: string) => void;
  onClearError: () => void;
  onApprove: () => void;
  onReject: () => void;
}

export const SponsorshipAppDetailModal: React.FC<SponsorshipAppDetailModalProps> = ({
  selectedApp, actionError, isApproving, isRejecting, approvalNotes, rejectionReason,
  actionSubmitting, onClose, onSetApproving, onSetRejecting, onApprovalNotesChange,
  onRejectionReasonChange, onClearError, onApprove, onReject,
}) => {
  if (!selectedApp) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white rounded-3xl max-w-2xl w-full border border-[#E8DDD7] shadow-2xl overflow-hidden my-6">
        <div className="bg-[#63474D] text-white p-5 sm:p-6 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#FFA686] bg-white/10 px-2 py-0.5 rounded">
              Application Review
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-white">{selectedApp.pitch?.eventTitle}</h2>
            <p className="text-xs text-[#E8DDD7]">
              Pitch Host: {selectedApp.organizer?.organization || selectedApp.organizer?.name} ({selectedApp.organizer?.email})
            </p>
          </div>
          <button type="button" onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0">
            ✕
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {actionError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{actionError}</span>
            </div>
          )}

          <div className="bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">Sponsor Organization</span>
              <span className="text-[10px] font-semibold text-gray-500">Industry: {selectedApp.sponsor?.industryCategory || 'Technology'}</span>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-xl bg-white border border-[#E8DDD7] overflow-hidden shrink-0 flex items-center justify-center text-lg font-bold text-[#63474D]">
                {selectedApp.sponsor?.logo ? <img src={selectedApp.sponsor.logo} alt="" className="w-full h-full object-cover" /> : selectedApp.sponsor?.companyName?.[0] || 'S'}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <h4 className="font-bold text-sm text-[#2D1F23]">{selectedApp.sponsor?.companyName}</h4>
                <p className="text-xs text-gray-600">Lead Rep: <strong>{selectedApp.sponsor?.representative}</strong></p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 pt-1">
                  <span className="flex items-center gap-1">
                    <Mail className="w-3.5 h-3.5 text-gray-400" />
                    <a href={`mailto:${selectedApp.sponsor?.email}`} className="text-[#63474D] underline">{selectedApp.sponsor?.email}</a>
                  </span>
                  {selectedApp.sponsor?.phone && (
                    <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-gray-400" /><span>{selectedApp.sponsor.phone}</span></span>
                  )}
                  {selectedApp.sponsor?.companyWebsite && (
                    <span className="flex items-center gap-1">
                      <ExternalLink className="w-3.5 h-3.5 text-gray-400" />
                      <a href={selectedApp.sponsor.companyWebsite} target="_blank" rel="noopener noreferrer" className="text-[#63474D] underline">Website</a>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {selectedApp.sponsor?.companyDescription && (
              <p className="text-xs text-gray-600 pt-2 border-t border-[#E8DDD7] leading-relaxed">{selectedApp.sponsor.companyDescription}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Selected Package</p>
              <p className="text-base font-bold text-[#2D1F23] mt-1">{selectedApp.packageName || 'Custom Tier'}</p>
            </div>
            <div className="p-3.5 bg-stone-50 border border-stone-200 rounded-2xl">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Proposed Pledged Amount</p>
              <p className="text-base font-serif font-bold text-[#63474D] mt-1">{selectedApp.pledgedAmount?.toLocaleString()} {selectedApp.pitch?.currency || 'ETB'}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-[#2D1F23] uppercase tracking-wider">Sponsor Proposal Message</label>
            <div className="p-4 bg-white border border-[#E8DDD7] rounded-2xl text-xs sm:text-sm text-gray-800 leading-relaxed font-sans shadow-2xs">
              {selectedApp.proposalMessage || <span className="text-gray-400 italic">No custom message submitted.</span>}
            </div>
          </div>

          {selectedApp.previousAttempts?.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-gray-100">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-600 flex items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 text-gray-500" />
                <span>Previous Application Attempts ({selectedApp.previousAttempts.length})</span>
              </p>
              <div className="space-y-2">
                {selectedApp.previousAttempts.map((attempt: any) => (
                  <div key={attempt.id} className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-gray-800">Tier: {attempt.packageName} ({attempt.pledgedAmount?.toLocaleString()} ETB)</span>
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200">{attempt.status}</span>
                    </div>
                    {attempt.rejectionReason && <p className="text-rose-700 italic text-[11px]">Prior rejection reason: "{attempt.rejectionReason}"</p>}
                    <p className="text-[10px] text-gray-400">Reviewed: {new Date(attempt.reviewedAt || attempt.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <SponsorshipAppDecisionPanels
            selectedApp={selectedApp}
            isApproving={isApproving}
            isRejecting={isRejecting}
            approvalNotes={approvalNotes}
            rejectionReason={rejectionReason}
            actionSubmitting={actionSubmitting}
            onSetApproving={onSetApproving}
            onSetRejecting={onSetRejecting}
            onApprovalNotesChange={onApprovalNotesChange}
            onRejectionReasonChange={onRejectionReasonChange}
            onClearError={onClearError}
            onApprove={onApprove}
            onReject={onReject}
          />
        </div>
      </div>
    </div>
  );
};
