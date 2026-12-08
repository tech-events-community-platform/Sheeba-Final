import React from 'react';
import { CheckCircle2, Clock, HandCoins, Search } from 'lucide-react';
import { useAdminSponsorshipApps } from '../../components/admin/sponsorships/useAdminSponsorshipApps';
import { SponsorshipAppCard } from '../../components/admin/sponsorships/SponsorshipAppCard';
import { SponsorshipAppDetailModal } from '../../components/admin/sponsorships/SponsorshipAppDetailModal';

const STATUS_TABS = [
  { id: 'PENDING', label: 'Pending Review' },
  { id: 'APPROVED', label: 'Approved' },
  { id: 'REJECTED', label: 'Rejected' },
  { id: 'ALL', label: 'All History' },
];

export const AdminSponsorshipApplicationsPage: React.FC = () => {
  const s = useAdminSponsorshipApps();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
      {s.successToast && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-900 text-white px-5 py-3 rounded-2xl shadow-xl flex items-center gap-3 animate-fade-in border border-emerald-700">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-semibold">{s.successToast}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DDD7] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#63474D]/10 text-[#63474D] text-xs font-bold uppercase tracking-wider mb-2.5">
            <HandCoins className="w-3.5 h-3.5" />Sponsorship Marketplace Review
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#2D1F23]">Sponsorship Applications</h1>
          <p className="text-xs sm:text-sm text-[#756366] mt-1 max-w-2xl">
            Review corporate sponsorship proposals submitted by verified sponsors to organizers' pitches. Admins have final approval authority.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl px-4 py-3 text-center min-w-[90px]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-amber-700 flex items-center justify-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>Pending
            </p>
            <p className="text-xl font-serif font-bold text-amber-900 mt-0.5">
              {s.statusFilter === 'PENDING' ? s.applications.length : s.pendingCount}
            </p>
          </div>
          <div className="bg-emerald-50 border border-emerald-200/80 rounded-2xl px-4 py-3 text-center min-w-[90px]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">Approved</p>
            <p className="text-xl font-serif font-bold text-emerald-900 mt-0.5">
              {s.statusFilter === 'APPROVED' ? s.applications.length : s.approvedCount}
            </p>
          </div>
          <div className="bg-rose-50 border border-rose-200/80 rounded-2xl px-4 py-3 text-center min-w-[90px]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-rose-700">Rejected</p>
            <p className="text-xl font-serif font-bold text-rose-900 mt-0.5">
              {s.statusFilter === 'REJECTED' ? s.applications.length : s.rejectedCount}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => s.setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                s.statusFilter === tab.id ? 'bg-[#63474D] text-white shadow-xs' : 'text-[#756366] hover:bg-stone-100 hover:text-[#2D1F23]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); s.fetchApplications(); }} className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={s.searchQuery}
            onChange={(e) => s.setSearchQuery(e.target.value)}
            placeholder="Search pitch, company, or sponsor..."
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]"
          />
        </form>
      </div>

      {s.loading ? (
        <div className="bg-white rounded-3xl border border-[#E8DDD7] p-12 text-center text-[#756366] space-y-3">
          <Clock className="w-8 h-8 text-[#63474D] animate-spin mx-auto" />
          <p className="text-xs font-semibold">Loading sponsorship applications...</p>
        </div>
      ) : s.applications.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E8DDD7] p-12 text-center text-[#756366] space-y-3">
          <CheckCircle2 className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="font-serif font-bold text-lg text-[#2D1F23]">No Applications Found</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            {s.statusFilter === 'PENDING'
              ? 'All caught up! There are no pending sponsorship applications awaiting review.'
              : 'No applications match the current status filter or search parameters.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {s.applications.map((app) => (
            <SponsorshipAppCard key={app.id} app={app} onOpenDetail={s.openDetail} />
          ))}
        </div>
      )}

      <SponsorshipAppDetailModal
        selectedApp={s.selectedApp}
        actionError={s.actionError}
        isApproving={s.isApproving}
        isRejecting={s.isRejecting}
        approvalNotes={s.approvalNotes}
        rejectionReason={s.rejectionReason}
        actionSubmitting={s.actionSubmitting}
        onClose={s.closeDetail}
        onSetApproving={s.setIsApproving}
        onSetRejecting={s.setIsRejecting}
        onApprovalNotesChange={s.setApprovalNotes}
        onRejectionReasonChange={s.setRejectionReason}
        onClearError={() => s.setActionError(null)}
        onApprove={s.handleApprove}
        onReject={s.handleReject}
      />
    </div>
  );
};
