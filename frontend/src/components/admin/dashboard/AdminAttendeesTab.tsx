import React from 'react';
import { Award, Eye, RefreshCw, Search, Trash2 } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Pagination } from '../../ui/Pagination';
import type { PlatformAttendee } from '../../../types/subscription';
import type { DeleteUserTarget } from './adminDashboardTypes';

interface AdminAttendeesTabProps {
  attendees: PlatformAttendee[];
  attendeesLoading: boolean;
  attendeesSearch: string;
  attendeesPage: number;
  attendeesTotalPages: number;
  attendeesTotal: number;
  onSearchChange: (val: string) => void;
  onPageChange: (page: number) => void;
  onOpenHistory: (attendee: PlatformAttendee) => void;
  onDelete: (target: DeleteUserTarget) => void;
}

export const AdminAttendeesTab: React.FC<AdminAttendeesTabProps> = ({
  attendees, attendeesLoading, attendeesSearch, attendeesPage, attendeesTotalPages,
  attendeesTotal, onSearchChange, onPageChange, onOpenHistory, onDelete,
}) => (
  <div className="space-y-6 animate-fade-in">
    <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-xs flex items-center justify-between">
      <div className="relative flex-1 max-w-md">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search attendees across all organizers by name, email, or school..."
          value={attendeesSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none"
        />
      </div>
      <div className="text-xs text-[#756366] font-medium">
        Total Platform Attendees: <strong className="text-[#2D1F23]">{attendeesTotal}</strong>
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[#756366] uppercase text-[10px] tracking-wider">
              <th className="py-3 px-4 font-bold">Attendee Name & Email</th>
              <th className="py-3 px-4 font-bold">Phone</th>
              <th className="py-3 px-4 font-bold">Organization / University</th>
              <th className="py-3 px-4 font-bold">Events Registered</th>
              <th className="py-3 px-4 font-bold">Verified Check-Ins</th>
              <th className="py-3 px-4 font-bold">Badges</th>
              <th className="py-3 px-4 font-bold text-right">History</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {attendeesLoading ? (
              <tr><td colSpan={7} className="py-12 text-center text-[#756366]"><RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#63474D] mb-2" />Loading platform-wide attendee directory...</td></tr>
            ) : attendees.length === 0 ? (
              <tr><td colSpan={7} className="py-12 text-center text-[#756366]">No attendees found matching your query.</td></tr>
            ) : (
              attendees.map((att) => (
                <tr key={att.id} className="hover:bg-[#FAF7F5]/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-[#2D1F23]">{att.name}</div>
                    <div className="text-[11px] text-[#756366]">{att.email}</div>
                  </td>
                  <td className="py-3.5 px-4 text-[#756366]">{att.phone || '—'}</td>
                  <td className="py-3.5 px-4 text-[#63474D] font-medium">{att.organization || 'Independent'}</td>
                  <td className="py-3.5 px-4 font-mono font-medium text-[#2D1F23]">{att.registrationsCount} event(s)</td>
                  <td className="py-3.5 px-4 text-[#2A7B5F] font-semibold">{att.checkInsCount} attended</td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFA686]/20 text-[#63474D]">
                      <Award className="w-3 h-3 text-[#FFA686]" />{att.badgesCount}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="outline" size="sm" onClick={() => onOpenHistory(att)} icon={<Eye className="w-3 h-3" />}>Registration History</Button>
                      <button
                        type="button"
                        onClick={() => onDelete({ id: att.id, name: att.name, email: att.email, roleLabel: 'Attendee' })}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 border border-red-200 cursor-pointer"
                        title="Delete Attendee Account"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {attendeesTotalPages > 1 && (
        <div className="p-4 border-t border-[#E8DDD7] flex justify-end">
          <Pagination currentPage={attendeesPage} totalPages={attendeesTotalPages} totalItems={attendeesTotal} onPageChange={onPageChange} />
        </div>
      )}
    </div>
  </div>
);
