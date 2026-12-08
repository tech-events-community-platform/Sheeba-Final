import React from 'react';
import { Building2, Key, Users } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { Event } from '../../../types/event';
import type { AdminTab } from './adminDashboardTypes';

interface AdminOverviewTabProps {
  dashboardMetrics: any;
  events: Event[];
  totalRegistrations: number;
  totalCheckIns: number;
  turnoutRate: string;
  pendingOrganizersCount: number;
  onSetTab: (tab: AdminTab) => void;
  onOpenRoster: (evt: Event) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  dashboardMetrics,
  events,
  totalRegistrations,
  totalCheckIns,
  turnoutRate,
  pendingOrganizersCount,
  onSetTab,
  onOpenRoster,
}) => (
  <div className="space-y-6 animate-fade-in">
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
      <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs space-y-1">
        <span className="text-[10px] uppercase font-bold text-[#756366] block">Organizers</span>
        <p className="font-serif text-2xl font-extrabold text-[#63474D]">{dashboardMetrics?.totalOrganizers ?? '—'}</p>
        <div className="flex items-center gap-1 text-[10px] text-[#FFA686] font-semibold">
          <span>{pendingOrganizersCount} pending review</span>
        </div>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs space-y-1">
        <span className="text-[10px] uppercase font-bold text-[#756366] block">Total Events</span>
        <p className="font-serif text-2xl font-extrabold text-[#63474D]">{events.length}</p>
        <span className="text-[10px] text-[#756366]">Platform-wide</span>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs space-y-1">
        <span className="text-[10px] uppercase font-bold text-[#756366] block">Attendees</span>
        <p className="font-serif text-2xl font-extrabold text-[#63474D]">{dashboardMetrics?.totalAttendees ?? '—'}</p>
        <span className="text-[10px] text-[#756366]">Registered users</span>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs space-y-1">
        <span className="text-[10px] uppercase font-bold text-[#756366] block">Registrations</span>
        <p className="font-serif text-2xl font-extrabold text-[#AA767C]">{totalRegistrations}</p>
        <span className="text-[10px] text-[#756366]">Total passes issued</span>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs space-y-1">
        <span className="text-[10px] uppercase font-bold text-[#756366] block">Door Check-Ins</span>
        <p className="font-serif text-2xl font-extrabold text-[#2A7B5F]">{totalCheckIns}</p>
        <span className="text-[10px] text-[#2A7B5F] font-semibold">{turnoutRate}% Turnout</span>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs space-y-1">
        <span className="text-[10px] uppercase font-bold text-[#756366] block">Active Badges</span>
        <p className="font-serif text-2xl font-extrabold text-[#FFA686]">{dashboardMetrics?.totalBadges ?? '—'}</p>
        <span className="text-[10px] text-[#756366]">Verified awards</span>
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      <div className="bg-white p-6 rounded-3xl border border-[#E8DDD7] shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center"><Key className="w-5 h-5" /></div>
          <div>
            <h3 className="font-serif font-bold text-sm text-[#2D1F23]">Subscription & Allowances</h3>
            <p className="text-xs text-[#756366]">Configure event limits and assign payment agreements.</p>
          </div>
        </div>
        <div className="pt-2">
          <Button fullWidth variant="outline" size="sm" onClick={() => onSetTab('access')}>Manage Event Allowances</Button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-[#E8DDD7] shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#2A7B5F]/10 text-[#2A7B5F] flex items-center justify-center"><Building2 className="w-5 h-5" /></div>
          <div>
            <h3 className="font-serif font-bold text-sm text-[#2D1F23]">Organizer Approvals</h3>
            <p className="text-xs text-[#756366]">
              {pendingOrganizersCount > 0 ? `${pendingOrganizersCount} organizer(s) waiting for platform approval.` : 'All organizer accounts reviewed.'}
            </p>
          </div>
        </div>
        <div className="pt-2">
          <Button fullWidth variant="primary" size="sm" onClick={() => onSetTab('organizers')}>Review Organizers</Button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-[#E8DDD7] shadow-xs space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFA686]/20 text-[#2D1F23] flex items-center justify-center"><Users className="w-5 h-5" /></div>
          <div>
            <h3 className="font-serif font-bold text-sm text-[#2D1F23]">Platform Attendees</h3>
            <p className="text-xs text-[#756366]">Inspect attendance records and cross-organizer registrations.</p>
          </div>
        </div>
        <div className="pt-2">
          <Button fullWidth variant="outline" size="sm" onClick={() => onSetTab('attendees')}>Browse Attendees Directory</Button>
        </div>
      </div>
    </div>

    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E8DDD7] shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif font-bold text-base text-[#2D1F23]">Recent Platform Events</h2>
          <p className="text-xs text-[#756366]">Latest events published across all organizations.</p>
        </div>
        <Button variant="ghost" size="sm" onClick={() => onSetTab('events')}>View All Events →</Button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[#E8DDD7] text-[#756366] uppercase text-[10px] tracking-wider">
              <th className="pb-3 font-bold">Event Title</th>
              <th className="pb-3 font-bold">Organization</th>
              <th className="pb-3 font-bold">Date & Venue</th>
              <th className="pb-3 font-bold">Status</th>
              <th className="pb-3 font-bold">Capacity</th>
              <th className="pb-3 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {events.slice(0, 5).map((evt) => (
              <tr key={evt.id} className="hover:bg-[#FAF7F5] transition-colors">
                <td className="py-3 font-bold text-[#2D1F23]">{evt.title}</td>
                <td className="py-3 text-[#63474D] font-medium">{evt.organizerName || 'Sheeba Community'}</td>
                <td className="py-3 text-[#756366]">{evt.date} • {evt.location}</td>
                <td className="py-3">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${evt.status === 'open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                    {evt.status}
                  </span>
                </td>
                <td className="py-3 text-[#2D1F23]">{evt.registeredCount} / {evt.capacity}</td>
                <td className="py-3 text-right">
                  <button type="button" onClick={() => onOpenRoster(evt)} className="text-[#63474D] hover:text-[#FFA686] font-semibold text-xs cursor-pointer">
                    Roster
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
