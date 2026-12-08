import React from 'react';
import { Building2, CheckCircle2, Clock, Search, Sparkles, Users, XCircle } from 'lucide-react';
import type { AdminUserTab, ReviewSubTab, UsersSummaryStats } from './adminUserTypes';

interface AdminUsersTabsProps {
  activeTab: AdminUserTab;
  organizerSubTab: ReviewSubTab;
  sponsorSubTab: ReviewSubTab;
  searchQuery: string;
  summaryStats: UsersSummaryStats;
  onSelectMainTab: (tab: AdminUserTab) => void;
  onSelectOrgSubTab: (sub: ReviewSubTab) => void;
  onSelectSponsorSubTab: (sub: ReviewSubTab) => void;
  onSearchChange: (value: string) => void;
}

const SUB_TABS: { key: ReviewSubTab; label: string; icon: React.ReactNode; activeBadgeClass: string; orgLabel: string; sponsorLabel: string }[] = [
  { key: 'pending', label: 'Pending Review', icon: <Clock className="w-3.5 h-3.5" />, activeBadgeClass: 'bg-amber-100 text-amber-800', orgLabel: 'Pending Review', sponsorLabel: 'Pending Review' },
  { key: 'approved', label: 'Approved', icon: <CheckCircle2 className="w-3.5 h-3.5" />, activeBadgeClass: 'bg-emerald-100 text-emerald-800', orgLabel: 'Approved Organizers', sponsorLabel: 'Approved Sponsors' },
  { key: 'rejected', label: 'Rejected', icon: <XCircle className="w-3.5 h-3.5" />, activeBadgeClass: 'bg-gray-100 text-gray-700', orgLabel: 'Rejected / More Info', sponsorLabel: 'Rejected' },
];

export const AdminUsersTabs: React.FC<AdminUsersTabsProps> = ({
  activeTab,
  organizerSubTab,
  sponsorSubTab,
  searchQuery,
  summaryStats,
  onSelectMainTab,
  onSelectOrgSubTab,
  onSelectSponsorSubTab,
  onSearchChange,
}) => {
  const renderSubTabs = (current: ReviewSubTab, onSelect: (sub: ReviewSubTab) => void, counts: Record<ReviewSubTab, number>, isOrg: boolean) => (
    <div className="flex flex-wrap items-center gap-2 pt-1">
      {SUB_TABS.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onSelect(item.key)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            current === item.key ? 'bg-[#63474D] text-white shadow-xs' : 'bg-white border border-[#E8DDD7] text-[#756366] hover:bg-[#FAF7F5]'
          }`}
        >
          {item.icon}
          <span>{isOrg ? item.orgLabel : item.sponsorLabel}</span>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${current === item.key ? 'bg-white/20 text-white' : item.activeBadgeClass}`}>
            {counts[item.key]}
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <>
      <div className="flex border-b border-[#E8DDD7] gap-6">
        <button
          onClick={() => onSelectMainTab('ORGANIZERS')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'ORGANIZERS' ? 'border-[#63474D] text-[#63474D]' : 'border-transparent text-[#756366] hover:text-[#2D1F23]'
          }`}
        >
          <Building2 className="w-4 h-4" />
          Organizers ({summaryStats.organizersTotal})
          {summaryStats.organizersPending > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black animate-pulse">
              {summaryStats.organizersPending} Pending
            </span>
          )}
        </button>

        <button
          onClick={() => onSelectMainTab('SPONSORS')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'SPONSORS' ? 'border-[#63474D] text-[#63474D]' : 'border-transparent text-[#756366] hover:text-[#2D1F23]'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#FFA686]" />
          Corporate Sponsors ({summaryStats.sponsorsTotal})
          {summaryStats.sponsorsPending > 0 && (
            <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-black animate-pulse">
              {summaryStats.sponsorsPending} Pending
            </span>
          )}
        </button>

        <button
          onClick={() => onSelectMainTab('ATTENDEES')}
          className={`pb-3 text-xs sm:text-sm font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'ATTENDEES' ? 'border-[#63474D] text-[#63474D]' : 'border-transparent text-[#756366] hover:text-[#2D1F23]'
          }`}
        >
          <Users className="w-4 h-4" />
          Attendees ({summaryStats.attendeesTotal})
        </button>
      </div>

      {activeTab === 'ORGANIZERS' &&
        renderSubTabs(organizerSubTab, onSelectOrgSubTab, { pending: summaryStats.organizersPending, approved: summaryStats.organizersApproved, rejected: summaryStats.organizersRejected }, true)}

      {activeTab === 'SPONSORS' &&
        renderSubTabs(sponsorSubTab, onSelectSponsorSubTab, { pending: summaryStats.sponsorsPending, approved: summaryStats.sponsorsApproved, rejected: summaryStats.sponsorsRejected }, false)}

      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={`Search ${activeTab === 'ORGANIZERS' ? 'organizers' : activeTab === 'SPONSORS' ? 'sponsors' : 'attendees'}...`}
          className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] text-[#2D1F23]"
        />
      </div>
    </>
  );
};
