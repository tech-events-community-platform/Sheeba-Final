import React from 'react';
import { Building2, CheckCircle2, Clock, DollarSign, ExternalLink, Filter, HandCoins, Handshake, PlusCircle, Search } from 'lucide-react';
import type { ISponsorshipApplication, ISponsorRelationshipItem } from '../../../types/sponsorship';
import { SponsorProfileDrawer } from '../SponsorProfileDrawer';

interface MySponsorsPipelineTabProps {
  sponsorsList: ISponsorRelationshipItem[];
  filteredSponsors: ISponsorRelationshipItem[];
  myApplications: ISponsorshipApplication[];
  sponsorsLoading: boolean;
  statusFilter: 'INTERESTED' | 'DEAL_ACCEPTED';
  setStatusFilter: (s: 'INTERESTED' | 'DEAL_ACCEPTED') => void;
  appFilter: string;
  setAppFilter: (id: string) => void;
  sponsorSearch: string;
  setSponsorSearch: (q: string) => void;
  actionLoadingDealId: string | null;
  selectedSponsorId: string | null;
  selectedDealItem: ISponsorRelationshipItem | null;
  isDrawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenSponsorProfile: (item: ISponsorRelationshipItem) => void;
  onAcceptDeal: (dealId: string) => Promise<void>;
  onRejectDeal: (dealId: string) => Promise<void>;
  onToggleSharing: (dealId: string, allow: boolean) => Promise<void>;
  onSwitchTab: (tab: 'create' | 'my-pitches') => void;
}

export const MySponsorsPipelineTab: React.FC<MySponsorsPipelineTabProps> = ({
  sponsorsList, filteredSponsors, myApplications, sponsorsLoading, statusFilter, setStatusFilter,
  appFilter, setAppFilter, sponsorSearch, setSponsorSearch, actionLoadingDealId, selectedSponsorId,
  selectedDealItem, isDrawerOpen, onCloseDrawer, onOpenSponsorProfile, onAcceptDeal, onRejectDeal,
  onToggleSharing, onSwitchTab,
}) => {
  const totalInterested = sponsorsList.filter((s) => s.deal_status === 'INTERESTED').length;
  const totalDealt = sponsorsList.filter((s) => s.deal_status === 'DEAL_ACCEPTED').length;
  const totalPledged = sponsorsList
    .filter((s) => s.deal_status === 'DEAL_ACCEPTED' || s.deal_status === 'INTERESTED')
    .reduce((sum, s) => sum + (s.pledged_amount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <Clock className="w-8 h-8 text-amber-600 shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-wider font-bold text-gray-400">Interested Sponsors</p>
            <p className="text-2xl font-serif font-bold text-gray-900">{totalInterested}</p>
            <p className="text-[11px] text-gray-500">Awaiting your review</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <Handshake className="w-8 h-8 text-emerald-600 shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-wider font-bold text-gray-400">Deals Accepted</p>
            <p className="text-2xl font-serif font-bold text-emerald-700">{totalDealt}</p>
            <p className="text-[11px] text-gray-500">Partnership formalized</p>
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <DollarSign className="w-8 h-8 text-[#63474D] shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-wider font-bold text-gray-400">Total Pledged Capital</p>
            <p className="text-2xl font-serif font-bold text-gray-900">{totalPledged.toLocaleString()} <span className="text-sm font-sans text-gray-500">ETB</span></p>
            <p className="text-[11px] text-gray-500">From interested &amp; dealt sponsors</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-200/80 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-gray-100 flex flex-col sm:flex-row gap-3 items-center justify-between bg-white">
          <div className="relative w-full sm:max-w-xs">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input type="text" placeholder="Search sponsors or pitches..." value={sponsorSearch} onChange={(e) => setSponsorSearch(e.target.value)} className="w-full pl-9 pr-3.5 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-900" />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-4 h-4 text-gray-400 shrink-0" />
              <select value={appFilter} onChange={(e) => setAppFilter(e.target.value)} className="w-full sm:w-60 py-2 px-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-700">
                <option value="ALL">All Event Pitches ({myApplications.length})</option>
                {myApplications.map((app) => <option key={app.id} value={app.id}>{app.event_title}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-1 p-1 bg-stone-100 rounded-xl">
              <button type="button" onClick={() => setStatusFilter('INTERESTED')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${statusFilter === 'INTERESTED' ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600'}`}>
                <span>Interested</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'INTERESTED' ? 'bg-amber-100 text-amber-800 font-bold' : 'bg-gray-200 text-gray-700'}`}>{totalInterested}</span>
              </button>
              <button type="button" onClick={() => setStatusFilter('DEAL_ACCEPTED')} className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${statusFilter === 'DEAL_ACCEPTED' ? 'bg-white text-emerald-800 shadow-xs' : 'text-gray-600'}`}>
                <span>Deals Accepted</span>
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${statusFilter === 'DEAL_ACCEPTED' ? 'bg-emerald-100 text-emerald-800 font-bold' : 'bg-gray-200 text-gray-700'}`}>{totalDealt}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="hidden md:grid md:grid-cols-12 gap-4 px-6 py-3 bg-gray-50/80 border-b border-gray-100 text-xs font-bold uppercase tracking-wider text-gray-500 select-none">
          <div className="md:col-span-5">Sponsors</div>
          <div className="md:col-span-4">Interested In</div>
          <div className="md:col-span-3 text-right">Actions</div>
        </div>

        {sponsorsLoading ? (
          <div className="py-20 text-center"><div className="w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto mb-3" /><p className="text-xs text-gray-500 font-medium">Loading your sponsors pipeline...</p></div>
        ) : sponsorsList.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto"><Building2 className="w-8 h-8" /></div>
            <div className="max-w-md mx-auto space-y-1">
              <h3 className="text-lg font-bold text-gray-900 font-serif">No Sponsor Interest Yet</h3>
              <p className="text-xs text-gray-500 leading-relaxed">When verified sponsors mark interest in your pitches, they appear here.</p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button type="button" onClick={() => onSwitchTab('create')} className="px-4 py-2 bg-[#63474D] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"><PlusCircle className="w-4 h-4" />Submit New Pitch</button>
              <button type="button" onClick={() => onSwitchTab('my-pitches')} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer"><HandCoins className="w-4 h-4" />View Published Pitches</button>
            </div>
          </div>
        ) : filteredSponsors.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="text-sm font-semibold text-gray-700">No sponsors found matching current filters.</p>
            <button type="button" onClick={() => { setStatusFilter('INTERESTED'); setAppFilter('ALL'); setSponsorSearch(''); }} className="text-xs text-[#63474D] underline font-bold cursor-pointer">Reset filters</button>
          </div>
        ) : (
          <div>
            {filteredSponsors.map((item) => {
              const isInterested = item.deal_status === 'INTERESTED';
              const isDealt = item.deal_status === 'DEAL_ACCEPTED';
              return (
                <div key={item.deal_id} className="px-6 py-4.5 border-b border-gray-100 last:border-b-0 hover:bg-stone-50/40 grid grid-cols-1 md:grid-cols-12 items-center gap-4">
                  <div className="md:col-span-5 flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#63474D] to-[#8C656C] text-white flex items-center justify-center font-serif text-base font-bold shrink-0 overflow-hidden shadow-xs">
                      {item.sponsor.avatar_url ? <img src={item.sponsor.avatar_url} alt={item.sponsor.name} className="w-full h-full object-cover rounded-full" /> : (item.sponsor.name || 'S')[0].toUpperCase()}
                    </div>
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button type="button" onClick={() => onOpenSponsorProfile(item)} className="text-left font-serif font-bold text-base text-[#2D1F23] hover:text-[#63474D] hover:underline flex items-center gap-1.5 cursor-pointer group">
                          <span className="truncate">{item.sponsor.name}</span>
                          <ExternalLink className="w-3.5 h-3.5 text-gray-400 opacity-0 group-hover:opacity-100 shrink-0" />
                        </button>
                        {item.sponsor.industry_category && <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-gray-100 text-gray-700">{item.sponsor.industry_category}</span>}
                      </div>
                      <p className="text-xs text-gray-500 truncate">Contact: <strong className="text-gray-700 font-medium">{item.sponsor.representative_name}</strong> • <a href={`mailto:${item.sponsor.email}`} className="text-[#63474D] hover:underline">{item.sponsor.email}</a></p>
                      <p className="text-[11px] text-gray-400">Interest submitted on {new Date(item.interest_expressed_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="md:col-span-4 space-y-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{item.application.event_title}</p>
                    <div className="flex items-center gap-2 text-xs text-gray-600 truncate">
                      {item.package_name && <span>Tier: <strong className="text-gray-800">{item.package_name}</strong></span>}
                      {item.pledged_amount ? <span>• Pledged: <strong className="text-emerald-700 font-bold">{item.pledged_amount.toLocaleString()} {item.application.currency || 'ETB'}</strong></span> : null}
                    </div>
                  </div>
                  <div className="md:col-span-3 flex items-center justify-end">
                    {isInterested && (
                      <button type="button" disabled={actionLoadingDealId === item.deal_id} onClick={() => onAcceptDeal(item.deal_id)} className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                        <Handshake className="w-3.5 h-3.5" /><span>Deal</span>
                      </button>
                    )}
                    {isDealt && (
                      <div className="flex flex-col items-end gap-1.5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /><span>Deal Accepted</span></span>
                          {item.allow_attendee_sharing ? (
                            <button type="button" disabled={actionLoadingDealId === item.deal_id} onClick={() => onToggleSharing(item.deal_id, false)} className="px-2 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-[10px] font-semibold cursor-pointer">Revoke Sharing</button>
                          ) : (
                            <button type="button" disabled={actionLoadingDealId === item.deal_id} onClick={() => onToggleSharing(item.deal_id, true)} className="px-2.5 py-1 rounded-lg bg-stone-900 hover:bg-black text-white text-[11px] font-medium cursor-pointer">Allow Sharing Attendee Info</button>
                          )}
                        </div>
                        <span className={`text-[10px] ${item.allow_attendee_sharing ? 'text-emerald-700 font-medium flex items-center gap-1' : 'text-gray-400'}`}>
                          {item.allow_attendee_sharing ? <><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />Attendee sharing active</> : 'Attendee sharing not enabled'}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <SponsorProfileDrawer isOpen={isDrawerOpen} onClose={onCloseDrawer} sponsorId={selectedSponsorId} dealItem={selectedDealItem} onAcceptDeal={onAcceptDeal} onRejectDeal={onRejectDeal} onToggleSharing={onToggleSharing} />
    </div>
  );
};
