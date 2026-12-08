import React from 'react';
import { AlertCircle, Building2, CheckCircle2, Clock, Eye, RotateCcw, Search, XCircle } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

interface ModerationPitchesTabProps {
  pitches: ISponsorshipApplication[];
  pitchesLoading: boolean;
  pitchStatusFilter: string;
  pitchSearch: string;
  onStatusFilterChange: (status: string) => void;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onPreview: (pitch: ISponsorshipApplication) => void;
  onRestore: (pitch: ISponsorshipApplication) => void;
  onTakedown: (pitch: ISponsorshipApplication) => void;
}

const PITCH_FILTER_TABS = [
  { id: 'ALL', label: 'All Organizer Pitches' },
  { id: 'ACTIVE', label: 'Active in Marketplace' },
  { id: 'TAKEN_DOWN', label: 'Taken Down (Code of Conduct)' },
  { id: 'CLOSED', label: 'Closed by Organizer' },
];

export const ModerationPitchesTab: React.FC<ModerationPitchesTabProps> = ({
  pitches, pitchesLoading, pitchStatusFilter, pitchSearch,
  onStatusFilterChange, onSearchChange, onSearchSubmit, onPreview, onRestore, onTakedown,
}) => (
  <div className="space-y-4">
    <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-1.5 w-full sm:w-auto">
        {PITCH_FILTER_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onStatusFilterChange(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              pitchStatusFilter === tab.id ? 'bg-[#63474D] text-white shadow-xs' : 'text-[#756366] hover:bg-stone-100 hover:text-[#2D1F23]'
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
          value={pitchSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search pitch, organizer, category..."
          className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D] focus:bg-white text-[#2D1F23]"
        />
      </form>
    </div>

    {pitchesLoading ? (
      <div className="bg-white rounded-3xl border border-[#E8DDD7] p-12 text-center text-[#756366] space-y-3">
        <Clock className="w-8 h-8 text-[#63474D] animate-spin mx-auto" />
        <p className="text-xs font-semibold">Loading sponsorship pitches for moderation oversight...</p>
      </div>
    ) : pitches.length === 0 ? (
      <div className="bg-white rounded-3xl border border-[#E8DDD7] p-12 text-center text-[#756366] space-y-3">
        <CheckCircle2 className="w-10 h-10 text-stone-300 mx-auto" />
        <h3 className="font-serif font-bold text-lg text-[#2D1F23]">No Pitches Found</h3>
        <p className="text-xs text-gray-500 max-w-sm mx-auto">No sponsorship pitches match the selected filter or search parameters.</p>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {pitches.map((pitch) => {
          const isTakenDown = Boolean(pitch.is_taken_down);
          return (
            <div
              key={pitch.id}
              className={`bg-white rounded-3xl border p-5 shadow-2xs transition-all duration-200 flex flex-col justify-between space-y-4 ${
                isTakenDown ? 'border-rose-300 bg-rose-50/20' : 'border-[#E8DDD7] hover:border-[#63474D]/40'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FFA686]/20 text-[#63474D] border border-[#FFA686]/30">{pitch.category}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-stone-100 text-stone-700">{pitch.event_type}</span>
                  </div>
                  {isTakenDown ? (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-100 text-rose-800 border border-rose-300 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 text-rose-600" />Taken Down
                    </span>
                  ) : pitch.status === 'CLOSED' ? <Badge variant="gray">Closed</Badge> : <Badge variant="success">Active Marketplace</Badge>}
                </div>

                <div>
                  <h3 className="font-serif font-bold text-base text-[#2D1F23] line-clamp-1">{pitch.event_title}</h3>
                  <p className="text-[11px] text-[#756366] mt-0.5 flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-stone-400" />
                    <span>{pitch.organizer_organization || pitch.organizer_name}</span>
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 bg-[#FAF7F5] p-3 rounded-2xl border border-[#E8DDD7]/70 text-xs">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-[#756366]">Funding Goal</p>
                    <p className="font-serif font-bold text-[#63474D]">{Number(pitch.funding_goal).toLocaleString()} {pitch.currency || 'ETB'}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-[#756366]">Audience</p>
                    <p className="font-semibold text-[#2D1F23] truncate">{pitch.expected_attendees?.toLocaleString()} Attendees</p>
                  </div>
                </div>

                <p className="text-xs text-[#756366] line-clamp-2 leading-relaxed">"{pitch.description}"</p>

                {isTakenDown && pitch.takedown_reason && (
                  <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-900">
                    <p className="font-bold text-rose-800 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3 text-rose-600" />Code of Conduct Takedown Reason:
                    </p>
                    <p className="mt-0.5 text-rose-700 italic">"{pitch.takedown_reason}"</p>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-[#E8DDD7] flex items-center justify-between gap-2">
                <Button size="sm" variant="outline" onClick={() => onPreview(pitch)} className="text-xs px-2.5 py-1 flex items-center gap-1 border-[#E8DDD7] text-[#63474D] hover:bg-[#FAF7F5]">
                  <Eye className="w-3.5 h-3.5" />Inspect Pitch
                </Button>
                {isTakenDown ? (
                  <Button size="sm" variant="primary" onClick={() => onRestore(pitch)} className="text-xs px-2.5 py-1 bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-1 font-bold">
                    <RotateCcw className="w-3 h-3" />Reinstate
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => onTakedown(pitch)} className="text-xs px-2.5 py-1 border-rose-300 text-rose-700 hover:bg-rose-50 flex items-center gap-1 font-bold">
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />Take Down
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);
