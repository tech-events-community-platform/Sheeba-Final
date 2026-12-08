import React from 'react';
import { RefreshCw, Search } from 'lucide-react';
import { Pagination } from '../../ui/Pagination';

interface AdminActivityTabProps {
  auditLogs: any[];
  logsLoading: boolean;
  logsSearch: string;
  logsCategory: string;
  logsPage: number;
  logsTotalPages: number;
  logsTotal: number;
  onSearchChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
  onPageChange: (page: number) => void;
}

export const AdminActivityTab: React.FC<AdminActivityTabProps> = ({
  auditLogs, logsLoading, logsSearch, logsCategory, logsPage,
  logsTotalPages, logsTotal, onSearchChange, onCategoryChange, onPageChange,
}) => (
  <div className="space-y-6 animate-fade-in">
    <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="relative flex-1 w-full sm:max-w-md">
        <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search audit actions, organizer names, or details..."
          value={logsSearch}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-9 pr-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none"
        />
      </div>
      <div className="flex items-center gap-2">
        <select value={logsCategory} onChange={(e) => onCategoryChange(e.target.value)} className="px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none">
          <option value="ALL">All Categories</option>
          <option value="USER_MANAGEMENT">User & Plan Management</option>
          <option value="EVENTS">Events</option>
          <option value="MODERATION">Moderation</option>
          <option value="RECYCLE_BIN">Recycle Bin</option>
        </select>
      </div>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] shadow-xs overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[#756366] uppercase text-[10px] tracking-wider">
              <th className="py-3 px-4 font-bold">Action & Entity</th>
              <th className="py-3 px-4 font-bold">Details</th>
              <th className="py-3 px-4 font-bold">Performed By</th>
              <th className="py-3 px-4 font-bold">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {logsLoading ? (
              <tr><td colSpan={4} className="py-12 text-center text-[#756366]"><RefreshCw className="w-6 h-6 animate-spin mx-auto text-[#63474D] mb-2" />Loading activity logs...</td></tr>
            ) : auditLogs.length === 0 ? (
              <tr><td colSpan={4} className="py-12 text-center text-[#756366]">No activity records found matching filters.</td></tr>
            ) : (
              auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#FAF7F5]/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono font-bold text-[#63474D] block">{log.action}</span>
                    <span className="text-[11px] text-gray-400">{log.entityTitle || log.entityType}</span>
                  </td>
                  <td className="py-3.5 px-4 text-[#2D1F23] leading-relaxed max-w-md">{log.details || '—'}</td>
                  <td className="py-3.5 px-4 text-[#756366]">
                    <span className="font-semibold text-[#2D1F23] block">{log.performedByName || 'System'}</span>
                    <span className="text-[10px] text-gray-400">{log.performedByEmail}</span>
                  </td>
                  <td className="py-3.5 px-4 text-gray-400 font-mono text-[11px]">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {logsTotalPages > 1 && (
        <div className="p-4 border-t border-[#E8DDD7] flex justify-end">
          <Pagination currentPage={logsPage} totalPages={logsTotalPages} totalItems={logsTotal} onPageChange={onPageChange} />
        </div>
      )}
    </div>
  </div>
);
