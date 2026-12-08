import React from 'react';
import { Award, CheckSquare, Square, Users } from 'lucide-react';
import type { AttendeeRosterItem } from '../../../types/attendance';

interface BadgesHoldersTableProps {
  loading: boolean;
  filteredHolders: AttendeeRosterItem[];
  selectedIds: string[];
  isAllFilteredSelected: boolean;
  isPartiallySelected: boolean;
  onToggleSelectAllFiltered: () => void;
  onToggleSelectAttendee: (id: string) => void;
  onOpenSingleAwardModal: (att: AttendeeRosterItem) => void;
}

export const BadgesHoldersTable: React.FC<BadgesHoldersTableProps> = ({
  loading, filteredHolders, selectedIds, isAllFilteredSelected, isPartiallySelected,
  onToggleSelectAllFiltered, onToggleSelectAttendee, onOpenSingleAwardModal,
}) => (
  <div className="bg-white rounded-3xl border border-[#E8DDD7] overflow-hidden shadow-xs">
    {loading ? (
      <div className="p-8 space-y-3 animate-pulse">{[1, 2, 3, 4].map((i) => <div key={i} className="h-12 bg-gray-100 rounded-xl" />)}</div>
    ) : filteredHolders.length === 0 ? (
      <div className="p-12 text-center space-y-3">
        <Users className="w-10 h-10 text-gray-300 mx-auto" />
        <p className="font-serif font-bold text-base text-[#2D1F23]">No Attended Attendees Found</p>
        <p className="text-xs text-gray-500 max-w-md mx-auto">Only people who attended this event (marked attended at the door or scanned via QR) appear here to be approved for badges.</p>
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF7F5] border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
            <tr>
              <th className="py-3 px-4 w-12">
                <button type="button" onClick={onToggleSelectAllFiltered} className="p-1 text-gray-500 hover:text-[#63474D] cursor-pointer flex items-center gap-1" title={isAllFilteredSelected ? 'Deselect visible' : 'Select all visible users'}>
                  {isAllFilteredSelected ? <CheckSquare className="w-4 h-4 text-[#63474D]" /> : isPartiallySelected ? (
                    <div className="w-4 h-4 border-2 border-[#63474D] rounded-sm flex items-center justify-center bg-[#FAF7F5]"><div className="w-2 h-0.5 bg-[#63474D]" /></div>
                  ) : <Square className="w-4 h-4 text-gray-400" />}
                </button>
              </th>
              <th className="py-3 px-4">Attended Person</th>
              <th className="py-3 px-4">Held Badges</th>
              <th className="py-3 px-4 text-right">Approve Badge</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredHolders.map((att) => {
              const attendeeId = att.attendeeId || att.id;
              const isSelected = selectedIds.includes(attendeeId);
              const heldBadges = att.badges || ['attended'];
              return (
                <tr key={att.id} className={`hover:bg-gray-50/70 transition-colors ${isSelected ? 'bg-amber-50/40' : ''}`}>
                  <td className="py-3.5 px-4">
                    <button type="button" onClick={() => onToggleSelectAttendee(attendeeId)} className="p-1 text-gray-500 hover:text-[#63474D] cursor-pointer">
                      {isSelected ? <CheckSquare className="w-4 h-4 text-[#63474D]" /> : <Square className="w-4 h-4 text-gray-300 hover:text-gray-500" />}
                    </button>
                  </td>
                  <td className="py-3.5 px-4"><p className="font-bold text-[#2D1F23]">{att.name}</p><p className="text-[11px] text-gray-500">{att.email}</p></td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <img src="/tick.webp" alt="Attended" className="w-3 h-3 object-contain" />Attended
                      </span>
                      {heldBadges.includes('participant') && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-blue-100 text-blue-800 border border-blue-200">Participant</span>}
                      {heldBadges.includes('winner') && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-amber-100 text-amber-800 border border-amber-200">Winner</span>}
                      {heldBadges.includes('speaker') && <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-purple-100 text-purple-800 border border-purple-200">Speaker</span>}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button type="button" onClick={() => onOpenSingleAwardModal(att)} className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#63474D] hover:bg-[#523a3f] text-white text-xs font-bold shadow-2xs transition-all cursor-pointer">
                      <Award className="w-3.5 h-3.5 text-[#FFA686]" /><span>Approve a badge</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </div>
);
