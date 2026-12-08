import React from 'react';
import { Award, CheckCircle2, CheckSquare, Clock, Search, Square } from 'lucide-react';
import type { AttendeeRosterItem } from '../../../types/attendance';

interface AttendeeBadgeTableProps {
  loading: boolean;
  filtered: AttendeeRosterItem[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  statusFilter: string;
  setStatusFilter: (s: string) => void;
  selectedIds: string[];
  onToggleSelectAll: () => void;
  onToggleSelectOne: (id: string) => void;
  onOpenBulkAward: () => void;
  onOpenIndividualAward: (att: AttendeeRosterItem) => void;
}

export const AttendeeBadgeTable: React.FC<AttendeeBadgeTableProps> = ({
  loading, filtered, searchQuery, setSearchQuery, statusFilter, setStatusFilter,
  selectedIds, onToggleSelectAll, onToggleSelectOne, onOpenBulkAward, onOpenIndividualAward,
}) => (
  <div className="space-y-4 pt-2">
    <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-3 w-full sm:w-auto flex-1">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input type="text" placeholder="Search attendee by name or email..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs text-[#0e0622] focus:outline-none focus:ring-2 focus:ring-[#C84B18]" />
        </div>
        <div className="flex gap-1">
          {['All', 'Checked in', 'Registered'].map((st) => (
            <button key={st} type="button" onClick={() => setStatusFilter(st)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${statusFilter === st ? 'bg-sheeba-purple text-white' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'}`}>{st}</button>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
        {selectedIds.length > 0 && (
          <button type="button" onClick={onOpenBulkAward} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C84B18] text-white text-xs font-bold hover:bg-[#b04014] transition-all shadow-xs cursor-pointer active:scale-98 animate-fade-in">
            <Award className="w-4 h-4" /><span>Bulk Approve Badges ({selectedIds.length})</span>
          </button>
        )}
      </div>
    </div>

    <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#fcfafc] border-b border-gray-200 text-gray-700 font-bold uppercase tracking-wider text-[11px]">
            <tr>
              <th className="py-3.5 px-4 w-10 text-center">
                <button type="button" onClick={onToggleSelectAll} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                  {selectedIds.length === filtered.length && filtered.length > 0 ? <CheckSquare className="w-4 h-4 text-[#C84B18]" /> : <Square className="w-4 h-4" />}
                </button>
              </th>
              <th className="py-3.5 px-4">Attendee Name & Email</th>
              <th className="py-3.5 px-4">Check-in Status</th>
              <th className="py-3.5 px-4">Currently Awarded Badges</th>
              <th className="py-3.5 px-4">Domain / Survey Info</th>
              <th className="py-3.5 px-4 text-right">Badge Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={6} className="py-12 text-center text-gray-400 font-light">Loading attendee records...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={6} className="py-12 text-center text-gray-400 font-light">No attendees matched your filter.</td></tr>
            ) : filtered.map((att) => {
              const isChecked = selectedIds.includes(att.id);
              const isCheckedIn = att.status === 'Checked in';
              return (
                <tr key={att.id} className={`transition-colors ${isChecked ? 'bg-[#fcf7f8]' : 'hover:bg-gray-50/70'}`}>
                  <td className="py-4 px-4 text-center">
                    <button type="button" onClick={() => onToggleSelectOne(att.id)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                      {isChecked ? <CheckSquare className="w-4 h-4 text-[#C84B18]" /> : <Square className="w-4 h-4" />}
                    </button>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#FAF7F5] border border-gray-200 flex items-center justify-center font-bold text-xs text-[#0e0622]">{att.name.charAt(0)}</div>
                      <div><p className="font-serif font-bold text-sm text-[#0e0622]">{att.name}</p><p className="text-[11px] text-gray-500 font-light">{att.email}</p></div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    {isCheckedIn ? (
                      <div className="space-y-0.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B4332]"><CheckCircle2 className="w-3.5 h-3.5 text-[#1B4332]" />Checked in</span>
                        <p className="text-[10px] text-gray-400 flex items-center gap-1 font-mono"><Clock className="w-3 h-3" /> {att.checkInTime || '09:15 AM'}</p>
                      </div>
                    ) : <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-400">Registered (Pending Door Scan)</span>}
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      {att.badges?.length ? att.badges.map((b) => (
                        <span key={b} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold capitalize bg-gray-100 border border-gray-200 text-[#0e0622]">
                          <span>{b === 'winner' ? '🏆' : b === 'speaker' ? '🎤' : b === 'participant' ? '🎖️' : '🎟️'}</span><span>{b}</span>
                        </span>
                      )) : <span className="text-[11px] text-gray-400 font-light italic">None issued yet</span>}
                    </div>
                  </td>
                  <td className="py-4 px-4 max-w-xs">
                    <p className="text-[11px] text-gray-600 font-light truncate" title={att.answers ? Object.values(att.answers)[0] : 'General Track'}>
                      {att.answers ? Object.values(att.answers)[0] : 'Frontend / Full Stack Engineering'}
                    </p>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button type="button" onClick={() => onOpenIndividualAward(att)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#C84B18] text-[#C84B18] hover:bg-[#C84B18] hover:text-white text-xs font-bold transition-all shadow-2xs cursor-pointer active:scale-95">
                      <Award className="w-3.5 h-3.5" /><span>Give Badge</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
