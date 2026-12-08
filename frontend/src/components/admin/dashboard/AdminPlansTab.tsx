import React from 'react';
import { Key } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { OrganizerSubscription } from '../../../types/subscription';

interface AdminPlansTabProps {
  subscriptions: OrganizerSubscription[];
  activeSubscriptionsCount: number;
  onEditAllowance: (sub: OrganizerSubscription) => void;
}

export const AdminPlansTab: React.FC<AdminPlansTabProps> = ({
  subscriptions,
  activeSubscriptionsCount,
  onEditAllowance,
}) => (
  <div className="space-y-6 animate-fade-in">
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div className="bg-white p-5 rounded-2xl border border-[#E8DDD7] shadow-xs">
        <span className="text-[10px] uppercase font-bold text-[#756366]">Active Subscriptions</span>
        <p className="font-serif text-3xl font-extrabold text-[#2A7B5F] mt-1">{activeSubscriptionsCount}</p>
        <p className="text-[11px] text-[#756366] mt-0.5">Approved & active contracts</p>
      </div>
      <div className="bg-white p-5 rounded-2xl border border-[#E8DDD7] shadow-xs">
        <span className="text-[10px] uppercase font-bold text-[#756366]">Pending Settlements</span>
        <p className="font-serif text-3xl font-extrabold text-amber-600 mt-1">
          {subscriptions.filter((s) => s.paymentStatus === 'pending').length}
        </p>
        <p className="text-[11px] text-[#756366] mt-0.5">Agreements awaiting confirmation</p>
      </div>
      <div className="bg-white p-5 rounded-2xl border border-[#E8DDD7] shadow-xs">
        <span className="text-[10px] uppercase font-bold text-[#756366]">Total Authorized Events</span>
        <p className="font-serif text-3xl font-extrabold text-[#63474D] mt-1">
          {subscriptions.reduce((acc, curr) => acc + curr.maxEvents, 0)}
        </p>
        <p className="text-[11px] text-[#756366] mt-0.5">Cumulative platform allowance</p>
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-xs overflow-hidden">
      <div className="p-5 border-b border-[#E8DDD7] flex items-center justify-between">
        <div>
          <h3 className="font-serif font-bold text-sm text-[#2D1F23]">Organizer Subscription Agreements</h3>
          <p className="text-xs text-[#756366]">Contracted event allowances, payment statuses, and billing references.</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[#756366] uppercase text-[10px] tracking-wider">
              <th className="py-3 px-4 font-bold">Organization</th>
              <th className="py-3 px-4 font-bold">Assigned Plan</th>
              <th className="py-3 px-4 font-bold">Event Quota</th>
              <th className="py-3 px-4 font-bold">Agreement Ref</th>
              <th className="py-3 px-4 font-bold">Payment Status</th>
              <th className="py-3 px-4 font-bold">Subscription Status</th>
              <th className="py-3 px-4 font-bold text-right">Adjust</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subscriptions.map((sub) => (
              <tr key={sub.id} className="hover:bg-[#FAF7F5]/80 transition-colors">
                <td className="py-3.5 px-4 font-bold text-[#2D1F23]">
                  {sub.organization}
                  <div className="text-[11px] text-[#756366] font-normal">{sub.organizerEmail}</div>
                </td>
                <td className="py-3.5 px-4 font-medium text-[#63474D]">{sub.planName}</td>
                <td className="py-3.5 px-4 font-mono font-medium text-[#2D1F23]">{sub.eventsUsed} / {sub.maxEvents} used</td>
                <td className="py-3.5 px-4 text-gray-500 font-mono text-[11px]">{sub.agreementReference || 'Contract on file'}</td>
                <td className="py-3.5 px-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${sub.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>
                    {sub.paymentStatus.toUpperCase()}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${sub.subscriptionStatus === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                    {sub.subscriptionStatus.toUpperCase()}
                  </span>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <Button variant="outline" size="sm" onClick={() => onEditAllowance(sub)} icon={<Key className="w-3 h-3" />}>
                    Update Agreement
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
