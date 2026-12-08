import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Search } from 'lucide-react';
import type { ISponsorEventItem } from '../../../types/sponsorship';
import type { SponsorEventStatusFilter } from './useSponsorEvents';
import { SponsorEventRow } from './SponsorEventRow';

interface SponsorEventsTableProps {
  loading: boolean;
  eventsCount: number;
  filteredEvents: ISponsorEventItem[];
  search: string;
  setSearch: (v: string) => void;
  statusFilter: SponsorEventStatusFilter;
  setStatusFilter: (v: SponsorEventStatusFilter) => void;
  pendingCount: number;
  activeDealsCount: number;
  declinedCount: number;
  actionLoadingDealId: string | null;
  onOpenAttendees: (item: ISponsorEventItem) => void;
  onOpenQuestionnaire: (item: ISponsorEventItem) => void;
  onWithdraw: (item: ISponsorEventItem) => void;
  onReExpressInterest: (item: ISponsorEventItem) => void;
}

export const SponsorEventsTable: React.FC<SponsorEventsTableProps> = ({
  loading,
  eventsCount,
  filteredEvents,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  pendingCount,
  activeDealsCount,
  declinedCount,
  actionLoadingDealId,
  onOpenAttendees,
  onOpenQuestionnaire,
  onWithdraw,
  onReExpressInterest,
}) => {
  const statusTabs: Array<{
    key: SponsorEventStatusFilter;
    label: string;
    count: number;
    activeTextClass: string;
    activeBadgeClass: string;
  }> = [
    {
      key: 'INTERESTED',
      label: 'Interested',
      count: pendingCount,
      activeTextClass: 'text-gray-900',
      activeBadgeClass: 'bg-amber-100 text-amber-800 font-bold',
    },
    {
      key: 'DEAL_ACCEPTED',
      label: 'Deals Accepted',
      count: activeDealsCount,
      activeTextClass: 'text-emerald-800',
      activeBadgeClass: 'bg-emerald-100 text-emerald-800 font-bold',
    },
    {
      key: 'DECLINED',
      label: 'Declined',
      count: declinedCount,
      activeTextClass: 'text-red-800',
      activeBadgeClass: 'bg-red-100 text-red-800 font-bold',
    },
  ];

  return (
    <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
      {/* Table Controls Bar */}
      <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-center justify-between bg-white">
        <div className="relative w-full sm:max-w-xs">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search sponsored events..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#63474D]"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl w-full sm:w-auto justify-between sm:justify-end">
          {statusTabs.map((tab) => {
            const isActive = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isActive
                    ? `bg-white ${tab.activeTextClass} shadow-xs`
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                    isActive ? tab.activeBadgeClass : 'bg-gray-200 text-gray-700'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Table Column Titles Header Row */}
      <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3 bg-gray-50/80 border-b border-gray-100 text-xs font-bold uppercase tracking-wider text-gray-500 select-none">
        <div className="md:col-span-5">Sponsored Event</div>
        <div className="md:col-span-4">Sponsorship Package</div>
        <div className="md:col-span-3 text-right">Access & Actions</div>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-gray-500 font-medium">Loading your sponsored activations...</p>
        </div>
      ) : eventsCount === 0 ? (
        <div className="p-12 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto">
            <CalendarCheck className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-lg font-bold text-gray-900 font-serif">No sponsored events yet</h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              When you express interest in event pitches on the marketplace and formalize deals with organizers, your granted events and verified attendees will appear here.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/sponsor"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#63474D] hover:bg-[#4E373C] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <span>Explore Sponsorship Opportunities</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="p-10 text-center space-y-2">
          <p className="text-sm font-semibold text-gray-700">
            No events found matching current filter.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('INTERESTED');
              setSearch('');
            }}
            className="text-xs text-[#AA767C] font-semibold underline cursor-pointer"
          >
            Reset filter
          </button>
        </div>
      ) : (
        <div className="divide-y divide-gray-100">
          {filteredEvents.map((item) => (
            <SponsorEventRow
              key={item.deal_id}
              item={item}
              actionLoadingDealId={actionLoadingDealId}
              onOpenAttendees={onOpenAttendees}
              onOpenQuestionnaire={onOpenQuestionnaire}
              onWithdraw={onWithdraw}
              onReExpressInterest={onReExpressInterest}
            />
          ))}
        </div>
      )}
    </div>
  );
};
