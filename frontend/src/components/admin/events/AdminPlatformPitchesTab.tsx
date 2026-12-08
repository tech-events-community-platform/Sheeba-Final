import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ExternalLink, Search, Trash2 } from 'lucide-react';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

interface AdminPlatformPitchesTabProps {
  pitches: ISponsorshipApplication[];
  totalPitchesCount: number;
  pitchesLoading: boolean;
  searchQuery: string;
  pitchCategoryFilter: string;
  uniqueCategories: string[];
  onSearchChange: (val: string) => void;
  onCategoryFilterChange: (cat: string) => void;
  onTakeDown: (pitch: ISponsorshipApplication) => void;
}

export const AdminPlatformPitchesTab: React.FC<AdminPlatformPitchesTabProps> = ({
  pitches, totalPitchesCount, pitchesLoading, searchQuery, pitchCategoryFilter,
  uniqueCategories, onSearchChange, onCategoryFilterChange, onTakeDown,
}) => (
  <div className="space-y-4">
    <div className="bg-white p-4 rounded-3xl border border-[#E8DDD7] shadow-xs flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#756366]" />
        <input
          type="text"
          placeholder="Search pitches by event title, organizer, category, location..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1 sm:pb-0">
        <button
          onClick={() => onCategoryFilterChange('All')}
          className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
            pitchCategoryFilter === 'All' ? 'bg-[#63474D] text-white shadow-xs' : 'bg-[#FAF7F5] text-[#756366] hover:bg-[#F4EFEB]'
          }`}
        >
          All Categories ({totalPitchesCount})
        </button>
        {uniqueCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => onCategoryFilterChange(cat)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              pitchCategoryFilter === cat ? 'bg-[#63474D] text-white shadow-xs' : 'bg-[#FAF7F5] text-[#756366] hover:bg-[#F4EFEB]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[10px] font-bold uppercase tracking-wider text-[#756366]">
              <th className="py-3 px-4">Event Pitch</th>
              <th className="py-3 px-4">Organizer</th>
              <th className="py-3 px-4">Category & Format</th>
              <th className="py-3 px-4">Date & Location</th>
              <th className="py-3 px-4">Funding Goal</th>
              <th className="py-3 px-4">Interested Sponsors</th>
              <th className="py-3 px-4 text-right">Moderation Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DDD7] text-[#2D1F23]">
            {pitchesLoading ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-gray-400">
                  <div className="w-6 h-6 border-2 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                  Loading sponsorship pitches...
                </td>
              </tr>
            ) : pitches.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-gray-500 space-y-2">
                  <p className="font-semibold text-gray-700">No active sponsorship pitches found.</p>
                  <p className="text-xs text-gray-400">
                    {totalPitchesCount === 0
                      ? 'The marketplace is clean. When organizers publish event pitches, they will appear here.'
                      : 'No pitches match your current search/filter.'}
                  </p>
                </td>
              </tr>
            ) : (
              pitches.map((pitch) => (
                <tr key={pitch.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
                  <td className="py-3.5 px-4 max-w-xs">
                    <p className="font-bold text-gray-900 truncate">{pitch.event_title}</p>
                    <p className="text-[11px] text-gray-500 line-clamp-1">{pitch.description}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-gray-800">{pitch.organizer_name || 'Organizer'}</p>
                    {pitch.organizer_organization && (
                      <p className="text-[11px] text-gray-500 flex items-center gap-1">
                        <Building2 className="w-3 h-3 text-[#AA767C]" /><span>{pitch.organizer_organization}</span>
                      </p>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#FFA686]/20 text-[#63474D] border border-[#FFA686]/30 mb-1">
                      {pitch.category}
                    </span>
                    <p className="text-[10px] uppercase font-mono text-gray-500">{pitch.event_type}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-medium text-gray-800">{pitch.expected_date}</p>
                    <p className="text-[10px] text-gray-500 truncate max-w-[150px]">{pitch.location}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-[#63474D]">{pitch.funding_goal.toLocaleString()} {pitch.currency}</p>
                    <p className="text-[10px] text-gray-500">~{pitch.expected_attendees.toLocaleString()} guests</p>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-stone-700">{pitch.interested_sponsors_count || 0}</td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <Link to={`/sponsor/applications/${pitch.id}`} target="_blank" className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-50 text-xs font-semibold transition-colors">
                      <ExternalLink className="w-3 h-3" /><span>View</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => onTakeDown(pitch)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 text-xs font-bold transition-colors cursor-pointer"
                      title="Take down this sponsorship pitch immediately"
                    >
                      <Trash2 className="w-3 h-3" /><span>Take Down</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
