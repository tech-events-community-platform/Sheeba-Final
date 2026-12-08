import React from 'react';
import { Trash2 } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import type { AttendeeRecord } from './adminUserTypes';

interface AdminAttendeesTableProps {
  attendees: AttendeeRecord[];
  isLoading: boolean;
  onOpenStatusModal: (attendee: AttendeeRecord) => void;
  onDelete: (attendee: AttendeeRecord) => void;
}

export const AdminAttendeesTable: React.FC<AdminAttendeesTableProps> = ({
  attendees,
  isLoading,
  onOpenStatusModal,
  onDelete,
}) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-xs">
      <thead>
        <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[10px] font-bold uppercase tracking-wider text-[#756366]">
          <th className="py-3 px-4">Attendee Name</th>
          <th className="py-3 px-4">Email</th>
          <th className="py-3 px-4">Registered Events</th>
          <th className="py-3 px-4">Attended Events</th>
          <th className="py-3 px-4">Status</th>
          <th className="py-3 px-4 text-right">Account Actions</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-[#E8DDD7] text-[#2D1F23]">
        {attendees.length === 0 ? (
          <tr>
            <td colSpan={6} className="py-8 text-center text-xs text-[#756366]">
              {isLoading ? 'Loading attendees...' : 'No attendees found.'}
            </td>
          </tr>
        ) : (
          attendees.map((u) => (
            <tr key={u.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
              <td className="py-3.5 px-4 font-bold">{u.name}</td>
              <td className="py-3.5 px-4 text-[#756366]">{u.email}</td>
              <td className="py-3.5 px-4">{u.eventsRegistered}</td>
              <td className="py-3.5 px-4 font-bold text-[#2A7B5F]">{u.eventsAttended}</td>
              <td className="py-3.5 px-4">
                <Badge variant={u.status === 'Active' ? 'success' : 'gray'}>{u.status}</Badge>
              </td>
              <td className="py-3.5 px-4 text-right">
                <div className="flex items-center justify-end gap-3">
                  <button
                    onClick={() => onOpenStatusModal(u)}
                    className="text-xs font-semibold text-[#63474D] hover:underline cursor-pointer"
                  >
                    {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(u)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-2 py-1 rounded-lg transition-colors cursor-pointer"
                    title="Delete Attendee Account"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);
