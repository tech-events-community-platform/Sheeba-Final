import React from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import type { Event } from '../../../types/event';

interface AdminPlatformEventsTabProps {
  events: Event[];
  searchQuery: string;
  statusFilter: string;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (val: string) => void;
}

export const AdminPlatformEventsTab: React.FC<AdminPlatformEventsTabProps> = ({
  events, searchQuery, statusFilter, onSearchChange, onStatusFilterChange,
}) => (
  <div className="space-y-4">
    <div className="bg-white p-4 rounded-3xl border border-[#E8DDD7] shadow-xs flex flex-col sm:flex-row gap-3">
      <div className="relative flex-1">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#756366]" />
        <input
          type="text"
          placeholder="Search events by title, organizer, or venue..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {['All', 'Public Discovery', 'open', 'completed', 'canceled'].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => onStatusFilterChange(status)}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all ${
              statusFilter === status ? 'bg-[#63474D] text-white shadow-xs' : 'bg-[#FAF7F5] text-[#756366] hover:bg-[#F4EFEB]'
            }`}
          >
            {status}
          </button>
        ))}
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[10px] font-bold uppercase tracking-wider text-[#756366]">
              <th className="py-3 px-4">Event Title</th>
              <th className="py-3 px-4">Organizer</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Date & Location</th>
              <th className="py-3 px-4">Turnout</th>
              <th className="py-3 px-4">Pricing</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DDD7] text-[#2D1F23]">
            {events.map((evt) => (
              <tr key={evt.id} className="hover:bg-[#FAF7F5]/50">
                <td className="py-3.5 px-4 font-bold max-w-xs truncate">{evt.title}</td>
                <td className="py-3.5 px-4 text-[#AA767C] font-semibold">{evt.organizerName}</td>
                <td className="py-3.5 px-4 uppercase font-mono text-[10px]"><Badge variant="primary">{evt.type}</Badge></td>
                <td className="py-3.5 px-4">
                  <p>{evt.date}</p>
                  <p className="text-[10px] text-[#756366]">{evt.location.split(',')[0]}</p>
                </td>
                <td className="py-3.5 px-4 font-bold">{evt.checkedInCount} / {evt.registeredCount}</td>
                <td className="py-3.5 px-4 font-semibold">{evt.isPaid ? `${evt.ticketPrice} ETB` : 'Free'}</td>
                <td className="py-3.5 px-4 space-y-1">
                  <Badge variant={evt.status === 'open' ? 'success' : 'gray'}>{evt.status}</Badge>
                  {evt.isPublicized && (
                    <span className="block text-[9px] font-bold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 uppercase tracking-wider w-max">
                      Discovery
                    </span>
                  )}
                </td>
                <td className="py-3.5 px-4 text-right space-x-2">
                  <Link to="/admin/moderation" className="text-xs text-rose-700 font-semibold hover:underline">Moderate</Link>
                  <Link to={`/e/${evt.shareLinkToken}`} target="_blank" className="text-xs text-[#63474D] font-semibold hover:underline">Public Link</Link>
                </td>
              </tr>
            ))}
            {events.length === 0 && (
              <tr><td colSpan={8} className="py-10 text-center text-[#756366]">No events found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
