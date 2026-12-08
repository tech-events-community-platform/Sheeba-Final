import React from 'react';
import {
  AlertCircle, Building2, Calendar, ExternalLink, FileText, Globe, Mail, Phone, RefreshCw, User, XCircle,
} from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Modal } from '../../ui/Modal';
import { OrganizerReviewActions } from './OrganizerReviewActions';
import type { OrganizerRecord } from './adminUserTypes';

interface OrganizerReviewModalProps {
  organizer: OrganizerRecord | null;
  loading: boolean;
  orgLogoError: boolean;
  reviewActionTab: 'idle' | 'reject' | 'request_info';
  rejectionReasonInput: string;
  requestInfoNotesInput: string;
  actionLoadingId: string | null;
  onClose: () => void;
  onOrgLogoError: () => void;
  onSetActionTab: (tab: 'idle' | 'reject' | 'request_info') => void;
  onRejectionReasonChange: (value: string) => void;
  onRequestInfoNotesChange: (value: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onRequestInfo: (id: string) => void;
  onOpenStatusModal: (org: OrganizerRecord) => void;
}

export const OrganizerReviewModal: React.FC<OrganizerReviewModalProps> = ({
  organizer, loading, orgLogoError, reviewActionTab, rejectionReasonInput,
  requestInfoNotesInput, actionLoadingId, onClose, onOrgLogoError, onSetActionTab,
  onRejectionReasonChange, onRequestInfoNotesChange, onApprove, onReject, onRequestInfo, onOpenStatusModal,
}) => (
  <Modal isOpen={!!organizer} onClose={onClose} title="Organizer Application Review" maxWidth="2xl">
    {organizer && (
      <div className="space-y-5 text-xs text-[#2D1F23]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E8DDD7] gap-2">
          <div className="flex items-center gap-2">
            <Badge variant={organizer.approvalStatus === 'approved' ? 'success' : organizer.approvalStatus === 'pending' || organizer.approvalStatus === 'more_info_needed' ? 'warning' : 'error'}>
              {organizer.approvalStatus === 'pending' ? 'Pending Review' : organizer.approvalStatus === 'more_info_needed' ? 'More Info Needed' : organizer.approvalStatus === 'approved' ? 'Approved / Active' : 'Rejected'}
            </Badge>
            <span className="text-[11px] font-semibold text-[#756366]">
              {organizer.applicantType || (organizer.organization ? 'Organization / Institution' : 'Individual Organizer')}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-[#756366]">
            <Calendar className="w-3.5 h-3.5" />
            <span>
              Applied: {organizer.appliedAt ? new Date(organizer.appliedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
            </span>
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-[#756366] flex flex-col items-center gap-2">
            <RefreshCw className="w-5 h-5 animate-spin text-[#63474D]" />
            <span>Loading application details...</span>
          </div>
        ) : (
          <>
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7]">
              <div className="shrink-0">
                {organizer.applicantType === 'Organization / Institution' || (!organizer.applicantType && organizer.organization) ? (
                  organizer.organizationLogo && !orgLogoError ? (
                    <img src={organizer.organizationLogo} alt={`${organizer.organization} Logo`} onError={onOrgLogoError} className="w-16 h-16 rounded-full object-cover border-2 border-[#E8DDD7] shadow-sm bg-white" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white border-2 border-[#E8DDD7] flex items-center justify-center text-[#63474D] shadow-sm"><Building2 className="w-8 h-8" /></div>
                  )
                ) : (
                  <div className="w-16 h-16 rounded-full bg-white border-2 border-[#E8DDD7] flex items-center justify-center text-[#63474D] shadow-sm"><User className="w-8 h-8" /></div>
                )}
              </div>
              <div className="space-y-1 flex-1 min-w-0">
                <h4 className="font-bold text-sm text-[#2D1F23] truncate">{organizer.organization || organizer.name}</h4>
                <div className="text-[11px] text-[#756366]">
                  Applicant: <strong className="text-[#2D1F23]">{organizer.name}</strong>{organizer.applicantPosition && <span> ({organizer.applicantPosition})</span>}
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[11px] text-[#756366]">
                  <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-[#63474D]" />{organizer.email}</span>
                  <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-[#63474D]" />{organizer.phone || 'No phone provided'}</span>
                </div>
              </div>
            </div>

            {organizer.applicantType === 'Individual Organizer' ? (
              <div className="space-y-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#63474D]" />Personal Introduction
                </label>
                <div className="p-3.5 rounded-2xl bg-white border border-[#E8DDD7] text-xs leading-relaxed text-[#2D1F23] whitespace-pre-wrap">
                  {organizer.personalIntroduction || organizer.bio || 'No personal introduction provided.'}
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] block">Organization Type</span>
                    <span className="font-semibold text-xs text-[#2D1F23]">{organizer.organizationType || 'Not specified'}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-white border border-[#E8DDD7]">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#756366] block">Website or Social Link</span>
                    {organizer.organizationWebsite ? (
                      <a href={organizer.organizationWebsite.startsWith('http') ? organizer.organizationWebsite : `https://${organizer.organizationWebsite}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-[#63474D] font-bold hover:underline truncate max-w-full">
                        <Globe className="w-3.5 h-3.5 shrink-0" /><span className="truncate">{organizer.organizationWebsite}</span><ExternalLink className="w-3 h-3 shrink-0" />
                      </a>
                    ) : <span className="text-gray-400 text-xs">Not provided</span>}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#756366] block">Organization Description</label>
                  <div className="p-3.5 rounded-2xl bg-white border border-[#E8DDD7] text-xs leading-relaxed text-[#2D1F23] whitespace-pre-wrap">
                    {organizer.organizationDescription || organizer.bio || 'No description provided.'}
                  </div>
                </div>
              </div>
            )}

            {organizer.rejectionReason && (
              <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-red-800">
                <span className="font-bold flex items-center gap-1 text-xs mb-1"><XCircle className="w-4 h-4 text-red-600 shrink-0" />Previous Rejection Reason:</span>
                <p className="text-xs">{organizer.rejectionReason}</p>
              </div>
            )}

            {organizer.infoRequestedNotes && (
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800">
                <span className="font-bold flex items-center gap-1 text-xs mb-1"><AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />Information Requested from Applicant:</span>
                <p className="text-xs whitespace-pre-wrap">{organizer.infoRequestedNotes}</p>
              </div>
            )}

            <OrganizerReviewActions
              organizer={organizer} reviewActionTab={reviewActionTab} rejectionReasonInput={rejectionReasonInput}
              requestInfoNotesInput={requestInfoNotesInput} actionLoadingId={actionLoadingId} onClose={onClose}
              onSetActionTab={onSetActionTab} onRejectionReasonChange={onRejectionReasonChange}
              onRequestInfoNotesChange={onRequestInfoNotesChange} onApprove={onApprove} onReject={onReject}
              onRequestInfo={onRequestInfo} onOpenStatusModal={onOpenStatusModal}
            />
          </>
        )}
      </div>
    )}
  </Modal>
);
