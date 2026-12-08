import React from 'react';
import { CheckCircle2, Clock, Eye, Globe, RotateCcw, Search, XCircle } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';

interface ModerationEventsTabProps {
  events: any[];
  eventsLoading: boolean;
  eventStatusFilter: string;
  eventSearch: string;
  onStatusFilterChange: (status: string) => void;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onPreview: (evt: any) => void;
  onRestore: (evt: any) => void;
  onTakedown: (evt: any) => void;
}

const EVENT_FILTER_TABS = [
  { id: 'ALL', label: 'All Platform Events' },
  { id: 'PUBLICIZED', label: 'Public in Discovery' },
  { id: 'MODERATED', label: 'Taken Down / Moderated' },
  { id: 'DIRECT_LINK_ONLY', label: 'Direct Share Link Only' },
];

export const ModerationEventsTab: React.FC<ModerationEventsTabProps> = ({
  events, eventsLoading, eventStatusFilter, eventSearch,
  onStatusFilterChange, onSearchChange, onSearchSubmit, onPreview, onRestore, onTakedown,
}) => (
  <div className="space-y-4">
    <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
        {EVENT_FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onStatusFilterChange(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              eventStatusFilter === tab.id ? 'bg-[#63474D] text-white shadow-xs' : 'text-[#756366] hover:bg-stone-100 hover:text-[#2D1F23]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearchSubmit();
        }}
        className="relative w-full sm:w-72"
      >
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
        <input
          type="text"
          value={eventSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search event title, organizer, city..."
          className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]"
        />
      </form>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] overflow-hidden shadow-xs">
      {eventsLoading ? (
        <div className="p-12 text-center text-[#756366] space-y-3">
          <Clock className="w-8 h-8 text-[#63474D] animate-spin mx-auto" />
          <p className="text-xs font-semibold">Loading events for discovery oversight...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="p-12 text-center text-[#756366] space-y-3">
          <CheckCircle2 className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="font-serif font-bold text-lg text-[#2D1F23]">No Events Found</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">No events match the selected discovery status filter or search query.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[10px] font-bold uppercase tracking-wider text-[#756366]">
                <th className="py-3 px-4">Event & Organizer</th>
                <th className="py-3 px-4">Type & Date</th>
                <th className="py-3 px-4">Turnout</th>
                <th className="py-3 px-4">Discovery Status</th>
                <th className="py-3 px-4 text-right">Moderation Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DDD7] text-[#2D1F23]">
              {events.map((evt) => {
                const isPublic = Boolean(evt.is_publicized);
                const isModerated = Boolean(evt.is_publicity_moderated);
                return (
                  <tr key={evt.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {evt.banner_url || evt.poster_image_url ? (
                          <img src={evt.banner_url || evt.poster_image_url} alt="" className="w-10 h-10 rounded-xl object-cover border border-[#E8DDD7] shrink-0" />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-stone-100 border border-[#E8DDD7] flex items-center justify-center text-stone-400 shrink-0"><Globe className="w-5 h-5" /></div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-[#2D1F23] truncate max-w-xs sm:max-w-md">{evt.title}</div>
                          <div className="text-[11px] text-[#756366] flex items-center gap-1.5 flex-wrap">
                            <span>{evt.organizer_organization || evt.organizer_name}</span>
                            <span className="text-stone-300">•</span>
                            <span>{evt.location}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold">{evt.event_date ? new Date(evt.event_date).toLocaleDateString() : 'N/A'}</div>
                      <div className="text-[10px] text-[#756366] font-mono uppercase">{evt.event_type}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold">{evt.checked_in_count || 0} / {evt.registered_count || 0}</div>
                      <div className="text-[10px] text-[#756366]">Cap: {evt.capacity}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      {isModerated ? (
                        <div className="space-y-1">
                          <Badge variant="error">Publicity Taken Down</Badge>
                          {evt.publicity_takedown_reason && (
                            <p className="text-[10px] text-rose-700 italic max-w-xs truncate" title={evt.publicity_takedown_reason}>"{evt.publicity_takedown_reason}"</p>
                          )}
                        </div>
                      ) : isPublic ? <Badge variant="success">Public in Community Feed</Badge> : <Badge variant="gray">Direct Share Link Only</Badge>}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button size="sm" variant="outline" onClick={() => onPreview(evt)} className="text-xs px-2.5 py-1 flex items-center gap-1 border-[#E8DDD7] text-[#63474D] hover:bg-[#FAF7F5]">
                          <Eye className="w-3.5 h-3.5" />Review
                        </Button>
                        {isModerated ? (
                          <Button size="sm" variant="primary" onClick={() => onRestore(evt)} className="text-xs px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1 font-bold">
                            <RotateCcw className="w-3 h-3" />Restore
                          </Button>
                        ) : isPublic ? (
                          <Button size="sm" variant="outline" onClick={() => onTakedown(evt)} className="text-xs px-2.5 py-1 border-rose-300 text-rose-700 hover:bg-rose-50 flex items-center gap-1 font-bold">
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />Take Down
                          </Button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
);
