import React from 'react';
import { RotateCcw, Search, Users, X } from 'lucide-react';
import type { AttendeeRosterItem } from '../../../types/attendance';

interface CheckInRosterListProps {
  loading: boolean;
  filteredRoster: AttendeeRosterItem[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchInputRef: React.RefObject<HTMLInputElement | null>;
  actionInProgressId: string | null;
  onOpenNoteModal: (att: AttendeeRosterItem) => void;
  onUndoCheckIn: (att: AttendeeRosterItem) => void;
}

export const CheckInRosterList: React.FC<CheckInRosterListProps> = ({
  loading, filteredRoster, searchQuery, setSearchQuery, searchInputRef, actionInProgressId, onOpenNoteModal, onUndoCheckIn,
}) => (
  <>
    <div className="relative">
      <Search className="w-6 h-6 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
      <input
        ref={searchInputRef} type="text" autoFocus
        placeholder="Type attendee name or email to filter live..."
        value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
        className="w-full pl-13 pr-10 py-3.5 bg-white border-2 border-gray-300 focus:border-[#63474D] rounded-2xl text-base font-medium text-[#2D1F23] focus:outline-none shadow-sm transition-colors"
      />
      {searchQuery && (
        <button type="button" onClick={() => setSearchQuery('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1">
          <X className="w-5 h-5" />
        </button>
      )}
    </div>

    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-xs text-gray-500 font-medium px-1">
        <span>Showing {filteredRoster.length} attendee{filteredRoster.length === 1 ? '' : 's'}</span>
        <span>Click &quot;Mark Attended&quot; upon arrival</span>
      </div>

      {loading ? (
        <div className="space-y-2 animate-pulse">{[1, 2, 3, 4].map((i) => <div key={i} className="h-16 bg-gray-100 rounded-2xl" />)}</div>
      ) : filteredRoster.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] text-center space-y-3">
          <Users className="w-10 h-10 text-gray-300 mx-auto" />
          <p className="text-sm font-bold text-[#2D1F23]">No matching attendees found</p>
          <p className="text-xs text-gray-500">{searchQuery ? `No registrant matches "${searchQuery}".` : 'No registrants found for this event.'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredRoster.map((att) => {
            const isCheckedIn = att.status === 'Checked in' || att.badges?.includes('attended');
            const isBusy = actionInProgressId === (att.attendeeId || att.id);
            return (
              <div key={att.id} className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isCheckedIn ? 'bg-emerald-50/40 border-emerald-200' : 'bg-white border-gray-200 hover:border-gray-300 shadow-2xs'}`}>
                <div className="space-y-0.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-base text-[#2D1F23] truncate">{att.name}</h3>
                    {isCheckedIn && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#2A7B5F] bg-emerald-100/70 px-2 py-0.5 rounded-md">
                        <img src="/tick.webp" alt="Attended" className="w-3.5 h-3.5 object-contain" />Attended
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                    <span>{att.email}</span>
                    {att.checkInTime && <span className="font-mono text-[#2A7B5F] font-semibold">• Checked in: {att.checkInTime}</span>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!isCheckedIn ? (
                    <button type="button" disabled={isBusy} onClick={() => onOpenNoteModal(att)} className="px-5 py-2.5 rounded-xl bg-[#2A7B5F] hover:bg-[#236850] active:scale-98 text-white text-xs font-bold shadow-xs transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50">
                      <img src="/tick.webp" alt="Check In" className="w-4 h-4 object-contain" /><span>{isBusy ? 'Checking in...' : 'Mark Attended'}</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button type="button" disabled={isBusy} onClick={() => onUndoCheckIn(att)} className="px-3.5 py-2 rounded-xl bg-white border border-gray-300 hover:bg-red-50 hover:border-red-300 hover:text-red-700 text-gray-600 text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50" title="Undo check-in mis-click">
                        <RotateCcw className="w-3.5 h-3.5 text-gray-400 hover:text-red-600" /><span>{isBusy ? 'Undoing...' : 'Undo'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  </>
);
