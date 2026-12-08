import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Check, Clock, Eye, MapPin, Plus, Store, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { IExhibitorBooth } from '../../../types/exhibitor';
import { isEventUpcoming } from './boothCsvHelper';

interface BoothCardsGridProps {
  booths: IExhibitorBooth[];
  loading: boolean;
  filterTab: 'dealt' | 'awaiting' | 'rejected';
  timeFilter: 'upcoming' | 'past';
  dealtCount: number;
  awaitingCount: number;
  rejectedCount: number;
  upcomingCount: number;
  pastCount: number;
  onSelectFilterTab: (tab: 'dealt' | 'awaiting' | 'rejected') => void;
  onSelectTimeFilter: (tf: 'upcoming' | 'past') => void;
  onSelectBooth: (boothId: string) => void;
}

export const BoothCardsGrid: React.FC<BoothCardsGridProps> = ({
  booths, loading, filterTab, timeFilter, dealtCount, awaitingCount, rejectedCount,
  upcomingCount, pastCount, onSelectFilterTab, onSelectTimeFilter, onSelectBooth,
}) => (
  <div className="space-y-5 animate-fade-in">
    <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-2">
      {[
        { id: 'dealt' as const, label: 'Dealt Events', count: dealtCount },
        { id: 'awaiting' as const, label: 'Awaiting Organizer Approval', count: awaitingCount },
        { id: 'rejected' as const, label: 'Rejected Events', count: rejectedCount },
      ].map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onSelectFilterTab(tab.id)}
          className={`px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
            filterTab === tab.id ? 'bg-[#63474D] text-white shadow-2xs' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          <span>{tab.label}</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${filterTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}>{tab.count}</span>
        </button>
      ))}
    </div>

    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-2 p-1 bg-white border border-[#E8DDD7] rounded-2xl w-fit shadow-2xs">
        <button
          type="button"
          onClick={() => onSelectTimeFilter('upcoming')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            timeFilter === 'upcoming' ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-500 hover:text-[#2D1F23] hover:bg-gray-50'
          }`}
        >
          <Calendar className={`w-3.5 h-3.5 ${timeFilter === 'upcoming' ? 'text-emerald-300' : 'text-gray-400'}`} />
          <span>Upcoming</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${timeFilter === 'upcoming' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}>{upcomingCount}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTimeFilter('past')}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            timeFilter === 'past' ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-500 hover:text-[#2D1F23] hover:bg-gray-50'
          }`}
        >
          <Clock className={`w-3.5 h-3.5 ${timeFilter === 'past' ? 'text-amber-200' : 'text-gray-400'}`} />
          <span>Past</span>
          <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${timeFilter === 'past' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}>{pastCount}</span>
        </button>
      </div>

      <span className="text-xs text-gray-400">
        Showing {booths.length} {timeFilter} {filterTab === 'dealt' ? 'dealt event(s)' : filterTab === 'awaiting' ? 'application(s)' : 'rejected event(s)'}
      </span>
    </div>

    {loading && booths.length === 0 && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3].map((i) => <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-3xl border border-gray-200" />)}
      </div>
    )}

    {!loading && booths.length === 0 && (
      <div className="bg-white border border-[#E8DDD7] rounded-3xl p-12 text-center space-y-4 shadow-2xs">
        <div className="w-12 h-12 rounded-2xl bg-[#FAF7F5] flex items-center justify-center mx-auto text-[#63474D]"><Store className="w-6 h-6" /></div>
        <div className="space-y-1">
          <h3 className="font-serif font-bold text-lg text-[#2D1F23]">
            {filterTab === 'dealt'
              ? timeFilter === 'upcoming' ? 'No Upcoming Dealt Events' : 'No Past Dealt Events'
              : filterTab === 'awaiting'
              ? timeFilter === 'upcoming' ? 'No Upcoming Applications Awaiting Approval' : 'No Past Applications Awaiting Approval'
              : timeFilter === 'upcoming' ? 'No Upcoming Rejected Applications' : 'No Past Rejected Applications'}
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            {filterTab === 'dealt' && timeFilter === 'upcoming'
              ? "You don't have any upcoming confirmed booth deals. Browse open events and apply to showcase your products."
              : 'No records found in this category.'}
          </p>
        </div>
        <Link to="/exhibitor/explore"><Button variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>Explore Open Events</Button></Link>
      </div>
    )}

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {booths.map((booth) => {
        const isUpcoming = isEventUpcoming(booth.eventDate);
        return (
          <div key={booth.id} onClick={() => onSelectBooth(booth.id)} className="bg-white border border-[#E8DDD7] rounded-3xl p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group cursor-pointer space-y-4">
            <div className="space-y-3.5">
              <div className="relative h-32 rounded-2xl overflow-hidden bg-gray-100">
                {booth.bannerUrl ? (
                  <img src={booth.bannerUrl} alt={booth.eventTitle || 'Event banner'} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#63474D]/15 via-[#AA767C]/10 to-[#FAF7F5] flex items-center justify-center"><Store className="w-9 h-9 text-[#63474D]/40" /></div>
                )}
                <div className="absolute top-2.5 left-2.5">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-xs shadow-xs ${isUpcoming ? 'bg-emerald-600/90 text-white' : 'bg-gray-700/85 text-gray-100'}`}>
                    {isUpcoming ? 'Upcoming' : 'Past Event'}
                  </span>
                </div>
                <div className="absolute top-2.5 right-2.5">
                  {booth.status === 'confirmed' || booth.status === 'accepted_awaiting_payment' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-emerald-800 shadow-xs flex items-center gap-1"><Check className="w-3 h-3 text-emerald-600" /> Dealt</span>
                  ) : booth.status === 'pending' ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-amber-800 shadow-xs flex items-center gap-1"><Clock className="w-3 h-3 text-amber-600" /> Awaiting Approval</span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-red-800 shadow-xs flex items-center gap-1"><X className="w-3 h-3 text-red-600" /> {booth.status === 'rejected' ? 'Rejected' : 'Cancelled'}</span>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <h3 className="font-serif font-bold text-base text-[#2D1F23] group-hover:text-[#63474D] transition-colors line-clamp-1">{booth.eventTitle || 'Event Exhibition Space'}</h3>
                <div className="space-y-1 text-xs text-gray-500">
                  <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#AA767C] shrink-0" /><span className="truncate">{booth.eventDate ? new Date(booth.eventDate).toLocaleDateString() : 'Date TBD'}</span></div>
                  <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#AA767C] shrink-0" /><span className="truncate">{booth.eventLocation || booth.venueName || 'Venue TBD'}</span></div>
                </div>
              </div>

              <div className="bg-[#FAF7F5] rounded-2xl p-2.5 border border-[#E8DDD7]/70 grid grid-cols-3 gap-1.5 text-center text-xs">
                <div><span className="text-[10px] uppercase font-bold text-gray-400 block">Space</span><strong className="text-xs text-[#2D1F23] font-semibold">{booth.spaceSqm} m²</strong></div>
                <div className="border-x border-gray-200"><span className="text-[10px] uppercase font-bold text-gray-400 block">Booth</span><strong className="text-xs text-[#2D1F23] font-mono">{booth.boothNumber || 'Pending'}</strong></div>
                <div><span className="text-[10px] uppercase font-bold text-gray-400 block">Fee</span><strong className="text-xs text-emerald-700 font-bold">{booth.isPaid === false || booth.pricingMode === 'free' ? 'Free' : `${(booth.totalFinalAmount || 0).toLocaleString()} ETB`}</strong></div>
              </div>

              {booth.showcaseDescription && <p className="text-[11px] text-gray-500 line-clamp-1 italic">"{booth.showcaseDescription}"</p>}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
              <span className="text-[10px] text-gray-400">Applied: {new Date(booth.createdAt).toLocaleDateString()}</span>
              <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); onSelectBooth(booth.id); }} icon={<Eye className="w-3.5 h-3.5" />} className="text-xs group-hover:bg-[#63474D] group-hover:text-white transition-colors">
                View Details
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  </div>
);
