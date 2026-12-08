import React from 'react';
import { History, Lock, RefreshCw, Search, Trash2, Unlock } from 'lucide-react';
import { Pagination } from '../../ui/Pagination';
import type { OrganizerSubscription } from '../../../types/subscription';
import type { DeleteUserTarget } from './adminDashboardTypes';

interface AdminOrganizersSubTabProps {
  subscriptions: OrganizerSubscription[];
  subsLoading: boolean;
  subsSearch: string;
  subsStatusFilter: string;
  subsPaymentFilter: string;
  subsPage: number;
  subsTotalPages: number;
  subsTotal: number;
  onSearchChange: (val: string) => void;
  onStatusFilterChange: (val: string) => void;
  onPaymentFilterChange: (val: string) => void;
  onPageChange: (page: number) => void;
  onApprove: (sub: OrganizerSubscription) => void;
  onEditAllowance: (sub: OrganizerSubscription) => void;
  onViewHistory: (sub: OrganizerSubscription) => void;
  onToggleAccount: (sub: OrganizerSubscription) => void;
  onDelete: (target: DeleteUserTarget) => void;
}

export const AdminOrganizersSubTab: React.FC<AdminOrganizersSubTabProps> = ({
  subscriptions, subsLoading, subsSearch, subsStatusFilter, subsPaymentFilter,
  subsPage, subsTotalPages, subsTotal, onSearchChange, onStatusFilterChange,
  onPaymentFilterChange, onPageChange, onApprove, onEditAllowance, onViewHistory,
  onToggleAccount, onDelete,
}) => (
  <div className="space-y-6 animate-fade-in">
    <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="relative flex-1 w-full sm:max-w-md">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search organizers by name, email, or organization..."
          value={subsSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:border-[#63474D]"
        />
      </div>
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <select value={subsStatusFilter} onChange={(e) => onStatusFilterChange(e.target.value)} className="px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none">
          <option value="All">All Subscriptions</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="expired">Expired</option>
          <option value="depleted">Depleted</option>
        </select>
        <select value={subsPaymentFilter} onChange={(e) => onPaymentFilterChange(e.target.value)} className="px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none">
          <option value="All">All Payments</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="waived">Waived</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[#756366] uppercase text-[10px] tracking-wider">
              <th className="py-3 px-4 font-bold">Organization & Contact</th>
              <th className="py-3 px-4 font-bold">Approval</th>
              <th className="py-3 px-4 font-bold">Account</th>
              <th className="py-3 px-4 font-bold">Plan / Agreement</th>
              <th className="py-3 px-4 font-bold">Event Usage</th>
              <th className="py-3 px-4 font-bold">Remaining</th>
              <th className="py-3 px-4 font-bold">Payment</th>
              <th className="py-3 px-4 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {subsLoading ? (
              <tr><td colSpan={8} className="py-12 text-center text-[#756366]"><RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#63474D] mb-2" />Loading organizer accounts & subscriptions...</td></tr>
            ) : subscriptions.length === 0 ? (
              <tr><td colSpan={8} className="py-12 text-center text-[#756366]">No organizer subscriptions match the selected criteria.</td></tr>
            ) : (
              subscriptions.map((sub) => {
                const isPendingApproval = sub.approvalStatus === 'pending';
                const isDepleted = sub.remainingEvents <= 0;
                return (
                  <tr key={sub.id} className="hover:bg-[#FAF7F5]/80 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-[#2D1F23]">{sub.organization}</div>
                      <div className="text-[11px] text-[#756366] flex items-center gap-1.5 mt-0.5">
                        <span>{sub.organizerName}</span><span>•</span><span>{sub.organizerEmail}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${sub.approvalStatus === 'approved' ? 'bg-green-100 text-green-800' : isPendingApproval ? 'bg-amber-100 text-amber-800 animate-pulse' : 'bg-red-100 text-red-800'}`}>
                        {sub.approvalStatus || 'approved'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${sub.isActive && sub.subscriptionStatus === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                        {sub.isActive && sub.subscriptionStatus === 'active' ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-[#63474D]">{sub.planName}</div>
                      {sub.agreementReference && <div className="text-[10px] text-gray-400 font-mono">Ref: {sub.agreementReference}</div>}
                    </td>
                    <td className="py-3.5 px-4 font-mono font-medium text-[#2D1F23]">{sub.eventsUsed} / {sub.maxEvents} created</td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${isDepleted ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
                        {sub.remainingEvents} credit(s)
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${sub.paymentStatus === 'paid' ? 'bg-green-50 text-green-700 border border-green-200' : sub.paymentStatus === 'waived' ? 'bg-blue-50 text-blue-700 border border-blue-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
                        {sub.paymentStatus.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {isPendingApproval && (
                          <button type="button" onClick={() => onApprove(sub)} className="px-2 py-1 bg-green-600 text-white rounded-lg text-[11px] font-bold hover:bg-green-700 cursor-pointer" title="Approve Organizer">
                            Approve
                          </button>
                        )}
                        <button type="button" onClick={() => onEditAllowance(sub)} className="px-2 py-1 bg-[#63474D] text-white rounded-lg text-[11px] font-semibold hover:bg-[#523a3f] cursor-pointer" title="Edit Event Limits & Plan">
                          Limits
                        </button>
                        <button type="button" onClick={() => onViewHistory(sub)} className="p-1 text-[#756366] hover:text-[#2D1F23] hover:bg-gray-100 rounded-lg cursor-pointer" title="View Allowance History">
                          <History className="w-3.5 h-3.5" />
                        </button>
                        <button type="button" onClick={() => onToggleAccount(sub)} className={`p-1 rounded-lg cursor-pointer ${sub.isActive ? 'text-red-500 hover:bg-red-50' : 'text-green-600 hover:bg-green-50'}`} title={sub.isActive ? 'Suspend Account' : 'Reactivate Account'}>
                          {sub.isActive ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete({ id: sub.organizerId, name: sub.organization || sub.organizerName, email: sub.organizerEmail, roleLabel: 'Organizer' })}
                          className="p-1 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Delete Organizer Account"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      {subsTotalPages > 1 && (
        <div className="p-4 border-t border-[#E8DDD7] flex justify-end">
          <Pagination currentPage={subsPage} totalPages={subsTotalPages} totalItems={subsTotal} onPageChange={onPageChange} />
        </div>
      )}
    </div>
  </div>
);
