import React from 'react';
import { AlertCircle, ArrowRight, Calendar, CheckCircle2, MapPin, Search, Sliders, Store } from 'lucide-react';
import type { Event } from '../../../types/event';
import type { IExhibitorCall } from '../../../types/exhibitor';
import { Button } from '../../ui/Button';

export interface EventWithCallData {
  event: Event;
  call: (IExhibitorCall & {
    stats?: { confirmedCount: number; totalSpaceAllocated: number; totalSpaceRemaining: number };
  }) | null;
  isOpen: boolean;
}

interface ExhibitorsEventCardGridProps {
  activeTab: 'open' | 'not_open';
  setActiveTab: (tab: 'open' | 'not_open') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  openCount: number;
  notOpenCount: number;
  filteredList: EventWithCallData[];
  onSelectEvent: (id: string) => void;
}

export const ExhibitorsEventCardGrid: React.FC<ExhibitorsEventCardGridProps> = ({
  activeTab, setActiveTab, searchQuery, setSearchQuery, openCount, notOpenCount, filteredList, onSelectEvent,
}) => (
  <>
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="flex items-center gap-2 p-1 bg-white border border-[#E8DDD7] rounded-2xl w-fit shadow-2xs">
        <button type="button" onClick={() => setActiveTab('open')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'open' ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-500 hover:text-[#2D1F23] hover:bg-gray-50'}`}>
          <CheckCircle2 className={`w-3.5 h-3.5 ${activeTab === 'open' ? 'text-emerald-300' : 'text-gray-400'}`} />
          <span>Events Open to Exhibitors</span>
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'open' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}>{openCount}</span>
        </button>
        <button type="button" onClick={() => setActiveTab('not_open')} className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'not_open' ? 'bg-[#63474D] text-white shadow-xs' : 'text-gray-500 hover:text-[#2D1F23] hover:bg-gray-50'}`}>
          <Sliders className={`w-3.5 h-3.5 ${activeTab === 'not_open' ? 'text-amber-300' : 'text-gray-400'}`} />
          <span>Events Not Open to Exhibitors</span>
          <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${activeTab === 'not_open' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'}`}>{notOpenCount}</span>
        </button>
      </div>

      <div className="relative sm:w-72">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input type="text" placeholder="Search events by name or location..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-9 pr-3.5 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#63474D] shadow-2xs" />
      </div>
    </div>

    {filteredList.length === 0 ? (
      <div className="bg-white border border-[#E8DDD7] rounded-3xl p-12 text-center space-y-3">
        <div className="w-12 h-12 bg-gray-100 text-gray-400 rounded-2xl flex items-center justify-center mx-auto"><Store className="w-6 h-6" /></div>
        <h3 className="font-serif font-bold text-base text-[#2D1F23]">{activeTab === 'open' ? 'No Events Currently Open to Exhibitors' : 'No Events In This Category'}</h3>
        <p className="text-xs text-gray-500 max-w-md mx-auto">
          {activeTab === 'open' ? 'None of your events are currently accepting booth applications. Switch to "Events Not Open to Exhibitors" to configure and open exhibitor calls.' : 'All your events currently have active exhibitor calls open.'}
        </p>
        {activeTab === 'open' && notOpenCount > 0 && (
          <Button variant="secondary" size="sm" onClick={() => setActiveTab('not_open')} className="mt-2">View Events Not Open ({notOpenCount})</Button>
        )}
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredList.map(({ event, call, isOpen }) => {
          const confirmedCount = call?.stats?.confirmedCount || 0;
          const maxExhibitors = call?.maxExhibitors || 10;
          const totalSpace = call?.totalSpaceSqm || 0;
          const spaceRemaining = Math.max(0, totalSpace - (call?.stats?.totalSpaceAllocated || 0));
          const basePrice = call?.pricePerSqm || 0;
          const exhibitorPrice = Math.round(basePrice * (1 + (call?.sheebaCutPercent || 30) / 100));
          const isFree = call?.isPaid === false || (call as any)?.is_paid === false || call?.pricingMode === 'free';

          return (
            <div key={event.id} className="bg-white border border-[#E8DDD7] rounded-3xl p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="relative h-36 rounded-2xl overflow-hidden bg-gray-100">
                  {event.posterImageUrl || event.bannerUrl ? (
                    <img src={event.posterImageUrl || event.bannerUrl} alt={event.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#63474D]/20 via-[#AA767C]/15 to-[#FAF7F5] flex items-center justify-center"><Store className="w-10 h-10 text-[#63474D]/40" /></div>
                  )}
                  <div className="absolute top-3 right-3">
                    {isOpen ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/95 text-white backdrop-blur-xs shadow-xs"><span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />Open to Exhibitors</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-gray-800/80 text-white backdrop-blur-xs shadow-xs">Exhibitors Disabled</span>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-serif font-bold text-base text-[#2D1F23] group-hover:text-[#63474D] transition-colors line-clamp-1">{event.title}</h3>
                  <div className="space-y-1 text-xs text-[#756366]">
                    <div className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-[#AA767C] shrink-0" /><span className="truncate">{event.date}</span></div>
                    {event.location && <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-[#AA767C] shrink-0" /><span className="truncate">{event.location} {event.venueName ? `(${event.venueName})` : ''}</span></div>}
                  </div>
                </div>

                {isOpen ? (
                  <div className="bg-[#FAF7F5] border border-[#E8DDD7]/60 rounded-2xl p-3 space-y-2">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div><span className="text-[10px] uppercase font-bold text-gray-400 block">Floor Space</span><span className="font-bold text-[#2D1F23]">{totalSpace} m²</span><span className="text-[10px] text-gray-400 block">{spaceRemaining} m² free</span></div>
                      <div><span className="text-[10px] uppercase font-bold text-gray-400 block">Vendors</span><span className="font-bold text-[#2D1F23]">{confirmedCount} / {maxExhibitors} max</span><span className="text-[10px] text-emerald-700 font-semibold block">Confirmed</span></div>
                    </div>
                    <div className="pt-2 border-t border-gray-200/60 flex items-center justify-between text-[11px]">
                      <span className="text-gray-500 font-medium">{isFree ? 'Exhibition Fee:' : 'Base Price:'}</span>
                      {isFree ? <span className="font-bold text-emerald-700">Free / Complimentary</span> : (
                        <span className="font-bold text-[#2D1F23]">{basePrice.toLocaleString()} ETB/m²<span className="text-[10px] text-gray-400 font-normal ml-1">({exhibitorPrice.toLocaleString()} ETB to vendor)</span></span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-amber-50/60 border border-amber-200/50 rounded-2xl p-3 text-xs text-amber-900 space-y-1">
                    <div className="flex items-center gap-1.5 font-bold text-[11px]"><AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" /><span>Not visible to exhibitors</span></div>
                    <p className="text-[11px] text-amber-800/80 leading-relaxed">Exhibitor applications are disabled. Click below to configure booth space, pricing, and open applications.</p>
                  </div>
                )}
              </div>

              <div className="pt-4 mt-2">
                <Button variant={isOpen ? 'primary' : 'secondary'} size="sm" fullWidth onClick={() => onSelectEvent(event.id)} icon={isOpen ? <ArrowRight className="w-4 h-4" /> : <Sliders className="w-4 h-4" />} className="justify-center">
                  {isOpen ? 'Manage Exhibitors & Booths' : 'Configure & Open Exhibitors'}
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </>
);
