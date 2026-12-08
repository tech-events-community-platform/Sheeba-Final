import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bookmark, CheckCircle2, Clock, HandCoins, XCircle } from 'lucide-react';
import { useSponsorDeals, type DealTabType } from '../../components/sponsor/deals/useSponsorDeals';
import { SponsorDealCard } from '../../components/sponsor/deals/SponsorDealCard';

export const SponsorDealsPage: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    deals,
    loading,
    editingNotesId,
    setEditingNotesId,
    notesDraft,
    setNotesDraft,
    updatingId,
    pendingCount,
    approvedCount,
    rejectedCount,
    totalPledged,
    handleUpdateStatus,
    handleSaveNotes,
  } = useSponsorDeals();

  const tabs: Array<{
    key: DealTabType;
    label: string;
    icon?: React.ReactNode;
    count?: number;
    badgeClass?: string;
  }> = [
    { key: 'ALL', label: 'All Deals' },
    {
      key: 'PENDING',
      label: 'Under Review',
      icon: <Clock className="w-3.5 h-3.5 text-amber-500" />,
      count: pendingCount,
      badgeClass: 'bg-amber-500 text-white',
    },
    {
      key: 'APPROVED',
      label: 'Approved',
      icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />,
      count: approvedCount,
      badgeClass: 'bg-emerald-500 text-white',
    },
    {
      key: 'REJECTED',
      label: 'Declined by Admin',
      icon: <XCircle className="w-3.5 h-3.5 text-rose-400" />,
      count: rejectedCount,
      badgeClass: 'bg-rose-500 text-white',
    },
    {
      key: 'INTERESTED',
      label: 'Saved Interest',
      icon: <Bookmark className="w-3.5 h-3.5 text-gray-300" />,
    },
    { key: 'DECLINED', label: 'Archived' },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-[#2D1F23] via-[#4A3238] to-[#63474D] rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-[#FFA686] text-xs font-semibold uppercase tracking-wider mb-3">
            <HandCoins className="w-3.5 h-3.5" />
            Deal Management
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">
            Sponsorship Applications & Pipeline
          </h1>
          <p className="text-white/80 text-sm sm:text-base mt-2 max-w-2xl leading-relaxed">
            Track your formal applications, review feedback from Sheeba Administration, and connect directly with organizers once approved.
          </p>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-6">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 py-2 rounded-xl font-semibold text-xs transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === tab.key
                    ? 'bg-white text-[#2D1F23] shadow-md font-bold'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {tab.count !== undefined && tab.count > 0 && (
                  <span className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] ${tab.badgeClass}`}>
                    {tab.count}
                  </span>
                )}
              </button>
            ))}

            <div className="ml-auto px-4 py-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 text-xs hidden lg:block">
              <span className="text-white/70">Pledged in Pipeline: </span>
              <span className="font-serif font-bold text-[#FFA686] text-sm ml-1">
                {totalPledged.toLocaleString()} ETB
              </span>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-3xl border border-gray-100">
          <div className="animate-spin w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-sm font-medium">Loading your applications & deals...</p>
        </div>
      ) : deals.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-dashed border-gray-300">
          <div className="w-14 h-14 rounded-2xl bg-stone-100 text-gray-400 flex items-center justify-center mx-auto mb-4">
            <HandCoins className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-gray-900">
            No deals found {activeTab !== 'ALL' ? `under ${activeTab.toLowerCase()}` : ''}
          </h3>
          <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
            Browse the Explore marketplace to discover upcoming events and submit formal sponsorship proposals.
          </p>
          <div className="mt-5">
            <Link
              to="/sponsor/explore"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#63474D] text-white text-xs font-bold hover:bg-[#4E373C] transition-colors"
            >
              <span>Explore Sponsorship Pitches</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {deals.map((deal) => (
            <SponsorDealCard
              key={deal.id}
              deal={deal}
              isEditingNotes={editingNotesId === deal.id}
              notesDraft={notesDraft}
              updatingId={updatingId}
              onUpdateStatus={handleUpdateStatus}
              onStartEditNotes={(id, existing) => {
                setEditingNotesId(id);
                setNotesDraft(existing);
              }}
              onChangeNotesDraft={setNotesDraft}
              onCancelEditNotes={() => setEditingNotesId(null)}
              onSaveNotes={handleSaveNotes}
            />
          ))}
        </div>
      )}
    </div>
  );
};
