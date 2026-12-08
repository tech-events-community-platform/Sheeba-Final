import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Search } from 'lucide-react';
import type { Event } from '../../../types/event';

interface AdminEventsTabProps {
  events: Event[];
  organizerNames: string[];
  eventsSearch: string;
  eventStatusFilter: string;
  eventOrganizerFilter: string;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (val: string) => void;
  onOrganizerFilterChange: (val: string) => void;
  onOpenRoster: (evt: Event) => void;
}

export const AdminEventsTab: React.FC<AdminEventsTabProps> = ({
  events, organizerNames, eventsSearch, eventStatusFilter, eventOrganizerFilter,
  onSearchChange, onStatusFilterChange, onOrganizerFilterChange, onOpenRoster,
}) => (
  <div className="space-y-6 animate-fade-in">
    <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="relative flex-1 w-full sm:max-w-md">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search events by title, location, or organizer..."
          value={eventsSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none"
        />
      </div>
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <select value={eventOrganizerFilter} onChange={(e) => onOrganizerFilterChange(e.target.value)} className="px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none max-w-xs">
          <option value="All">All Organizers</option>
          {organizerNames.map((org) => <option key={org} value={org}>{org}</option>)}
        </select>
        <select value={eventStatusFilter} onChange={(e) => onStatusFilterChange(e.target.value)} className="px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none">
          <option value="All">All Statuses</option>
          <option value="open">Open</option>
          <option value="published">Published</option>
          <option value="completed">Completed</option>
          <option value="closed">Closed</option>
        </select>
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[#756366] uppercase text-[10px] tracking-wider">
              <th className="py-3 px-4 font-bold">Event Title</th>
              <th className="py-3 px-4 font-bold">Organization</th>
              <th className="py-3 px-4 font-bold">Date & Venue</th>
              <th className="py-3 px-4 font-bold">Status</th>
              <th className="py-3 px-4 font-bold">Registrations</th>
              <th className="py-3 px-4 font-bold">Door Turnout</th>
              <th className="py-3 px-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {events.length === 0 ? (
              <tr><td colSpan={7} className="py-12 text-center text-[#756366]">No platform events match your search filters.</td></tr>
            ) : (
              events.map((evt) => (
                <tr key={evt.id} className="hover:bg-[#FAF7F5]/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#2D1F23]">{evt.title}</td>
                  <td className="py-3.5 px-4 font-medium text-[#63474D]">{evt.organizerName || 'Community Organizer'}</td>
                  <td className="py-3.5 px-4 text-[#756366]">{evt.date} • {evt.location}</td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${evt.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                      {evt.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-mono">{evt.registeredCount} / {evt.capacity}</td>
                  <td className="py-3.5 px-4 text-[#2A7B5F] font-semibold">{evt.checkedInCount} checked in</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" onClick={() => onOpenRoster(evt)} className="px-2.5 py-1 bg-[#63474D]/10 text-[#63474D] hover:bg-[#63474D] hover:text-white rounded-lg text-xs font-semibold transition-colors cursor-pointer">
                        Roster
                      </button>
                      <Link to={`/e/${evt.shareLinkToken || evt.id}`} target="_blank" rel="noreferrer" className="p-1 text-[#756366] hover:text-[#63474D] rounded-lg" title="Open public registration page">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                    </div>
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
