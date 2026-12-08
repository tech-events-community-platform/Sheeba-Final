import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity, Building2, Calendar, CreditCard, Key, LayoutDashboard, RefreshCw, ShieldCheck, Users,
} from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import type { AdminTab } from './adminDashboardTypes';

interface AdminDashboardHeaderProps {
  currentTab: AdminTab;
  pendingOrganizersCount: number;
  onSetTab: (tab: AdminTab) => void;
  onRefresh: () => void;
}

export const AdminDashboardHeader: React.FC<AdminDashboardHeaderProps> = ({
  currentTab,
  pendingOrganizersCount,
  onSetTab,
  onRefresh,
}) => {
  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'organizers', label: 'Organizers', icon: Building2, badge: pendingOrganizersCount > 0 ? pendingOrganizersCount : undefined },
    { id: 'events', label: 'Events', icon: Calendar },
    { id: 'attendees', label: 'Attendees', icon: Users },
    { id: 'plans', label: 'Payments & Plans', icon: CreditCard },
    { id: 'access', label: 'Access & Allowances', icon: Key },
    { id: 'activity', label: 'Activity Logs', icon: Activity },
  ];

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="primary" icon={<ShieldCheck className="w-3.5 h-3.5" />}>Platform Control Center</Badge>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23] mt-1">Centralized Admin Dashboard</h1>
          <p className="text-xs text-[#756366]">Platform-wide governance across organizers, events, attendees, subscriptions, and event allowances.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={onRefresh} icon={<RefreshCw className="w-3.5 h-3.5" />}>Refresh</Button>
          <Link to="/admin/events"><Button variant="primary" size="sm">Event Oversight</Button></Link>
        </div>
      </div>

      <div className="border-b border-[#E8DDD7] bg-white rounded-2xl p-1.5 shadow-2xs">
        <div className="flex gap-1 overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onSetTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive ? 'bg-[#63474D] text-white shadow-xs' : 'text-[#756366] hover:text-[#2D1F23] hover:bg-[#FAF7F5]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#FFA686]' : ''}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFA686] text-[#2D1F23]">{tab.badge}</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
