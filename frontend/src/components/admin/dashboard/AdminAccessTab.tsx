import React from 'react';
import { History, Key } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { OrganizerSubscription } from '../../../types/subscription';

interface AdminAccessTabProps {
  subscriptions: OrganizerSubscription[];
  onQuickGrantCredit: (sub: OrganizerSubscription, credits: number) => void;
  onEditAllowance: (sub: OrganizerSubscription) => void;
  onViewHistory: (sub: OrganizerSubscription) => void;
}

export const AdminAccessTab: React.FC<AdminAccessTabProps> = ({
  subscriptions,
  onQuickGrantCredit,
  onEditAllowance,
  onViewHistory,
}) => (
  <div className="space-y-6 animate-fade-in">
    <div className="p-4 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl space-y-1">
      <h3 className="font-serif font-bold text-sm text-[#2D1F23] flex items-center gap-2">
        <Key className="w-4 h-4 text-[#63474D]" />
        Event Creation Allowance & Permission Management
      </h3>
      <p className="text-xs text-[#756366] leading-relaxed">
        Administrators have centralized authority to increase or decrease event creation quotas, grant additional credits manually, assign customized enterprise plans, and inspect the complete audit trail of modifications.
      </p>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[#756366] uppercase text-[10px] tracking-wider">
              <th className="py-3 px-4 font-bold">Organization</th>
              <th className="py-3 px-4 font-bold">Current Plan</th>
              <th className="py-3 px-4 font-bold">Max Events Allowed</th>
              <th className="py-3 px-4 font-bold">Events Created</th>
              <th className="py-3 px-4 font-bold">Remaining Credits</th>
              <th className="py-3 px-4 font-bold">Quick Grant Credits</th>
              <th className="py-3 px-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subscriptions.map((sub) => {
              const isDepleted = sub.remainingEvents <= 0;
              return (
                <tr key={sub.id} className="hover:bg-[#FAF7F5]/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#2D1F23]">
                    {sub.organization}
                    <div className="text-[11px] text-[#756366] font-normal">{sub.organizerEmail}</div>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-[#63474D]">{sub.planName}</td>
                  <td className="py-3.5 px-4 font-mono font-bold text-base text-[#2D1F23]">{sub.maxEvents}</td>
                  <td className="py-3.5 px-4 font-mono text-gray-700">{sub.eventsUsed}</td>
                  <td className="py-3.5 px-4">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${isDepleted ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                      {sub.remainingEvents} credit(s) left
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => onQuickGrantCredit(sub, 1)} className="px-2 py-1 bg-gray-100 hover:bg-[#63474D] hover:text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer" title="Grant +1 event credit">
                        +1 Credit
                      </button>
                      <button type="button" onClick={() => onQuickGrantCredit(sub, 3)} className="px-2 py-1 bg-gray-100 hover:bg-[#63474D] hover:text-white rounded-lg text-[10px] font-bold transition-colors cursor-pointer" title="Grant +3 event credits">
                        +3 Credits
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button variant="primary" size="sm" onClick={() => onEditAllowance(sub)} icon={<Key className="w-3 h-3" />}>Edit Limits</Button>
                      <Button variant="outline" size="sm" onClick={() => onViewHistory(sub)} icon={<History className="w-3 h-3" />}>History</Button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);
