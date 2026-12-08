import React from 'react';
import { Link } from 'react-router-dom';
import { Award, Trash2 } from 'lucide-react';
import type { AttendeeRosterItem, BadgeCode } from '../../../types/attendance';
import { Button } from '../../ui/Button';

interface EventAttendedSectionProps {
  eventId: string;
  attendedList: AttendeeRosterItem[];
  totalCheckedInCount: number;
  attendedSearch: string;
  setAttendedSearch: (q: string) => void;
  selectedAttendedIds: string[];
  setSelectedAttendedIds: (ids: string[]) => void;
  bulkBadgeCode: BadgeCode;
  setBulkBadgeCode: (code: BadgeCode) => void;
  isBulkAwarding: boolean;
  onSelectAll: () => void;
  onToggleAttended: (id: string) => void;
  onBulkAward: () => void;
  onOpenAwardModal: (att: AttendeeRosterItem) => void;
  onRequestRemove: (att: AttendeeRosterItem) => void;
}

export const EventAttendedSection: React.FC<EventAttendedSectionProps> = ({
  eventId, attendedList, totalCheckedInCount, attendedSearch, setAttendedSearch,
  selectedAttendedIds, setSelectedAttendedIds, bulkBadgeCode, setBulkBadgeCode,
  isBulkAwarding, onSelectAll, onToggleAttended, onBulkAward, onOpenAwardModal, onRequestRemove,
}) => (
  <div className="space-y-4 pt-8 border-t border-gray-100">
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <h2 className="font-serif font-bold text-xl text-[#2D1F23] shrink-0">Attended List ({attendedList.length})</h2>
      <div className="w-full sm:max-w-md flex-1">
        <input
          type="text"
          placeholder="Search attended by name or email..."
          value={attendedSearch}
          onChange={(e) => setAttendedSearch(e.target.value)}
          className="w-full px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <Link to={`/organizer/badges/${eventId}`}>
          <Button variant="outline" size="sm" icon={<Award className="w-3.5 h-3.5 text-[#63474D]" />}>Bulk Approve Badges</Button>
        </Link>
      </div>
    </div>

    {selectedAttendedIds.length > 0 && (
      <div className="p-3.5 bg-[#FAF7F5] border border-[#63474D]/25 rounded-2xl flex flex-wrap items-center justify-between gap-3 animate-fade-in shadow-2xs">
        <div className="flex items-center gap-2 text-xs font-bold text-[#2D1F23]">
          <Award className="w-4 h-4 text-[#FFA686]" />
          <span>{selectedAttendedIds.length} attendee{selectedAttendedIds.length === 1 ? '' : 's'} selected</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[#756366] font-semibold">Award Badge:</span>
          <select value={bulkBadgeCode} onChange={(e) => setBulkBadgeCode(e.target.value as BadgeCode)} className="px-2.5 py-1.5 bg-white border border-gray-200 rounded-xl text-xs font-semibold text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]">
            <option value="participant">Participant</option>
            <option value="winner">Winner</option>
            <option value="speaker">Speaker</option>
          </select>
          <Button variant="primary" size="sm" disabled={isBulkAwarding} onClick={onBulkAward} icon={<Award className="w-3.5 h-3.5 text-[#FFA686]" />}>
            {isBulkAwarding ? 'Awarding...' : `Award to Selected (${selectedAttendedIds.length})`}
          </Button>
          <button type="button" onClick={() => setSelectedAttendedIds([])} className="px-2 py-1 text-xs text-gray-500 hover:text-black cursor-pointer font-medium">Deselect</button>
        </div>
      </div>
    )}

    {attendedList.length === 0 ? (
      <div className="py-8 text-center text-xs text-gray-400">
        {totalCheckedInCount === 0 ? 'No attendees checked in at the door yet.' : 'No attended records match your search filter.'}
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-gray-200 text-gray-600 font-bold uppercase text-[10px]">
            <tr>
              <th className="py-3 px-2 w-8">
                <input
                  type="checkbox"
                  checked={attendedList.length > 0 && attendedList.every((att) => selectedAttendedIds.includes(att.attendeeId || att.id))}
                  onChange={onSelectAll}
                  className="rounded border-gray-300 text-[#63474D] focus:ring-[#63474D] cursor-pointer"
                  title="Select all"
                />
              </th>
              <th className="py-3 px-2">Attendee</th>
              <th className="py-3 px-2">Check-in Time</th>
              <th className="py-3 px-2">Status</th>
              <th className="py-3 px-2">Current Badges</th>
              <th className="py-3 px-2 text-right">Award Higher Badge</th>
              <th className="py-3 px-2 text-right">Remove</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {attendedList.map((att) => (
              <tr key={att.id} className="hover:bg-gray-50/60 transition-colors">
                <td className="py-3.5 px-2">
                  <input
                    type="checkbox"
                    checked={selectedAttendedIds.includes(att.attendeeId || att.id)}
                    onChange={() => onToggleAttended(att.attendeeId || att.id)}
                    className="rounded border-gray-300 text-[#63474D] focus:ring-[#63474D] cursor-pointer"
                  />
                </td>
                <td className="py-3.5 px-2">
                  <p className="font-bold text-[#2D1F23]">{att.name}</p>
                  <p className="text-[11px] text-gray-500">{att.email}</p>
                </td>
                <td className="py-3.5 px-2 text-gray-600 font-mono text-[11px]">{att.checkInTime || 'Checked in'}</td>
                <td className="py-3.5 px-2"><span className="text-[#2A7B5F] font-semibold text-xs">Checked in</span></td>
                <td className="py-3.5 px-2">
                  <div className="flex flex-wrap gap-1.5 text-xs text-gray-700">
                    {att.badges && att.badges.length > 0
                      ? att.badges.map((b) => <span key={b} className="font-medium text-[#63474D]">{b}</span>)
                      : <span className="text-gray-400 italic">Attended</span>}
                  </div>
                </td>
                <td className="py-3.5 px-2 text-right" colSpan={2}>
                  <div className="flex items-center justify-end gap-2">
                    <button type="button" onClick={() => onOpenAwardModal(att)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#63474D] hover:bg-[#523a3f] text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer">
                      <Award className="w-3.5 h-3.5 text-[#FFA686]" /><span>Award Badge</span>
                    </button>
                    <button type="button" onClick={() => onRequestRemove(att)} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer" title={`Remove ${att.name} from event`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);
