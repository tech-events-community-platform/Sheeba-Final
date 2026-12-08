import React from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  Phone,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { SponsorPreferencesCard } from './SponsorPreferencesCard';
import type { SponsorRecord } from './adminUserTypes';

interface SponsorReviewModalProps {
  sponsor: SponsorRecord | null;
  loading: boolean;
  sponsorLogoError: boolean;
  actionTab: 'idle' | 'reject';
  actionLoadingId: string | null;
  onClose: () => void;
  onLogoError: () => void;
  onSetActionTab: (tab: 'idle' | 'reject') => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onOpenStatusModal: (sponsor: SponsorRecord) => void;
}

export const SponsorReviewModal: React.FC<SponsorReviewModalProps> = ({
  sponsor,
  loading,
  sponsorLogoError,
  actionTab,
  actionLoadingId,
  onClose,
  onLogoError,
  onSetActionTab,
  onApprove,
  onReject,
  onOpenStatusModal,
}) => {
  const siteUrl = sponsor?.website || sponsor?.companyWebsite;

  return (
    <Modal isOpen={!!sponsor} onClose={onClose} title="Corporate Sponsor Application Review" maxWidth="2xl">
      {sponsor && (
        <div className="space-y-5 text-xs text-[#2D1F23]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-[#E8DDD7] gap-2">
            <div className="flex items-center gap-2">
              <Badge variant={sponsor.approvalStatus === 'approved' ? 'success' : sponsor.approvalStatus === 'pending' ? 'warning' : 'error'}>
                {sponsor.approvalStatus === 'pending' ? 'Pending Review' : sponsor.approvalStatus === 'approved' ? 'Approved / Active' : 'Rejected'}
              </Badge>
              <span className="text-[11px] font-semibold text-[#63474D] bg-[#FAF7F5] border border-[#E8DDD7] px-2.5 py-0.5 rounded-full">
                {sponsor.industryCategory || 'Technology & Digital'}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-[#756366]">
              <Calendar className="w-3.5 h-3.5" />
              <span>
                Registered:{' '}
                {sponsor.registeredAt
                  ? new Date(sponsor.registeredAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
                  : 'N/A'}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="py-8 text-center text-[#756366] flex flex-col items-center gap-2">
              <RefreshCw className="w-5 h-5 animate-spin text-[#63474D]" />
              <span>Loading sponsor profile & questionnaire answers...</span>
            </div>
          ) : (
            <>
              <div className="flex items-start gap-4 p-4 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7]">
                <div className="shrink-0">
                  {sponsor.avatarUrl && !sponsorLogoError ? (
                    <img
                      src={sponsor.avatarUrl}
                      alt={`${sponsor.companyName} Logo`}
                      onError={onLogoError}
                      className="w-16 h-16 rounded-2xl object-cover border-2 border-[#E8DDD7] shadow-sm bg-white p-1"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-white border-2 border-[#E8DDD7] flex items-center justify-center text-[#63474D] shadow-sm">
                      <Building2 className="w-8 h-8" />
                    </div>
                  )}
                </div>
                <div className="space-y-1 flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <h4 className="font-bold text-base text-[#2D1F23] truncate">{sponsor.companyName}</h4>
                  </div>
                  <div className="text-[11px] text-[#756366]">
                    Representative / Lead Contact: <strong className="text-[#2D1F23]">{sponsor.name}</strong>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1.5 text-[11px] text-[#756366]">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-[#63474D]" />{sponsor.email}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-[#63474D]" />{sponsor.phone || sponsor.companyPhone || 'No phone provided'}</span>
                    {siteUrl && (
                      <a
                        href={siteUrl.startsWith('http') ? siteUrl : `https://${siteUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#63474D] font-bold hover:underline"
                      >
                        <Globe className="w-3 h-3" /><span>{siteUrl}</span><ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-[#63474D]" />Company Overview & Background
                </label>
                <div className="p-3.5 rounded-2xl bg-white border border-[#E8DDD7] text-xs leading-relaxed text-[#2D1F23] whitespace-pre-wrap">
                  {sponsor.bio || 'No company bio provided during registration.'}
                </div>
              </div>

              <SponsorPreferencesCard prefs={sponsor.sponsorPreferences} />

              {actionTab === 'idle' ? (
                <div className="pt-3 border-t border-[#E8DDD7] flex flex-wrap items-center justify-between gap-3">
                  <Button variant="outline" size="sm" onClick={onClose}>Close</Button>
                  <div className="flex flex-wrap items-center gap-2">
                    {sponsor.approvalStatus === 'pending' ? (
                      <>
                        <Button size="sm" variant="outline" onClick={() => onSetActionTab('reject')} className="border-red-300 text-red-700 hover:bg-red-50 text-xs">
                          Reject Application
                        </Button>
                        <Button size="sm" variant="primary" isLoading={actionLoadingId === sponsor.id} onClick={() => onApprove(sponsor.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
                          Approve Corporate Sponsor
                        </Button>
                      </>
                    ) : sponsor.approvalStatus === 'approved' ? (
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />Verified Corporate Partner
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            onClose();
                            onOpenStatusModal(sponsor);
                          }}
                          className={`text-xs ${sponsor.isActive ? 'border-red-300 text-red-700 hover:bg-red-50' : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'}`}
                        >
                          {sponsor.isActive ? 'Deactivate Account' : 'Activate Account'}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="flex items-center gap-1 text-xs font-bold text-red-700 bg-red-50 px-3 py-1.5 rounded-xl border border-red-200">
                          <XCircle className="w-3.5 h-3.5 text-red-600" />Rejected Application
                        </span>
                        <Button size="sm" variant="primary" isLoading={actionLoadingId === sponsor.id} onClick={() => onApprove(sponsor.id)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs">
                          Reconsider & Approve
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="pt-3 border-t border-[#E8DDD7] space-y-3 bg-red-50/50 p-4 rounded-2xl border border-red-200">
                  <div className="flex items-center justify-between">
                    <h5 className="font-bold text-xs text-red-800 flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-red-600" />Confirm Rejection of Corporate Sponsor
                    </h5>
                    <button type="button" onClick={() => onSetActionTab('idle')} className="text-xs text-[#756366] hover:text-[#2D1F23]">
                      Cancel
                    </button>
                  </div>
                  <p className="text-xs text-red-700">
                    Are you sure you want to reject the application for <strong>{sponsor.companyName}</strong>? A rejection notice will be emailed to <strong>{sponsor.email}</strong>.
                  </p>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" size="sm" onClick={() => onSetActionTab('idle')}>Cancel</Button>
                    <Button size="sm" isLoading={actionLoadingId === sponsor.id} onClick={() => onReject(sponsor.id)} className="bg-red-600 hover:bg-red-700 text-white font-bold text-xs">
                      Confirm Rejection & Notify
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </Modal>
  );
};
