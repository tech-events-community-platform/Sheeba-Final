import React from 'react';
import { Clock, Eye, Search } from 'lucide-react';
import { Pagination } from '../../ui/Pagination';
import { getActionBadgeColor, type AuditLogRecord } from './useAdminAuditLogs';

interface AuditLogsTableProps {
  logs: AuditLogRecord[];
  loading: boolean;
  page: number;
  totalPages: number;
  totalRecords: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onPageChange: (page: number) => void;
  onInspect: (log: AuditLogRecord) => void;
}

export const AuditLogsTable: React.FC<AuditLogsTableProps> = ({
  logs, loading, page, totalPages, totalRecords, searchQuery,
  onSearchChange, onPageChange, onInspect,
}) => (
  <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#E8DDD7] shadow-xs space-y-4">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="relative flex-1 max-w-md">
        <Search className="w-4 h-4 text-[#756366] absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search by action, actor, email, entity, or details..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-10 pr-4 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:bg-white focus:border-[#63474D] transition-all"
        />
      </div>
      <div className="text-xs text-[#756366] flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5 text-[#AA767C]" />
        <span>Strictly 15 records per page (Backend Paginated)</span>
      </div>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[10px] font-bold uppercase tracking-wider text-[#756366]">
            <th className="py-3 px-4">Action</th>
            <th className="py-3 px-4">Category</th>
            <th className="py-3 px-4">Affected Entity</th>
            <th className="py-3 px-4">Performed By</th>
            <th className="py-3 px-4">Details & Notes</th>
            <th className="py-3 px-4">Timestamp</th>
            <th className="py-3 px-4 text-right">Inspect</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E8DDD7] text-[#2D1F23]">
          {loading ? (
            <tr>
              <td colSpan={7} className="py-12 text-center text-xs text-[#756366]">
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-[#63474D] border-t-transparent rounded-full animate-spin" />
                  <span>Loading audit trail logs...</span>
                </div>
              </td>
            </tr>
          ) : logs.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-12 text-center text-xs text-[#756366]">
                No audit log records found matching your filters.
              </td>
            </tr>
          ) : (
            logs.map((log) => (
              <tr key={log.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
                <td className="py-3.5 px-4 font-mono">
                  <span className={`inline-block px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase border ${getActionBadgeColor(log.action)}`}>
                    {log.action.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="py-3.5 px-4">
                  <span className="text-[11px] font-semibold text-[#63474D] bg-[#FAF7F5] px-2 py-0.5 rounded-md border border-[#E8DDD7]">
                    {log.category.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="py-3.5 px-4 max-w-xs">
                  <div className="font-bold text-[#2D1F23] truncate">{log.entityTitle || log.entityId}</div>
                  <div className="text-[10px] text-[#756366] capitalize">Type: {log.entityType.replace(/_/g, ' ')}</div>
                </td>
                <td className="py-3.5 px-4">
                  <p className="font-semibold text-[#2D1F23]">{log.performedByName}</p>
                  {log.performedByEmail && <p className="text-[10px] text-[#756366]">{log.performedByEmail}</p>}
                  {log.performedByRole && (
                    <span className="inline-block text-[9px] uppercase font-bold text-[#AA767C] mt-0.5">{log.performedByRole}</span>
                  )}
                </td>
                <td className="py-3.5 px-4 max-w-sm">
                  <p className="text-xs text-[#2D1F23] line-clamp-2">{log.details || 'System routine execution'}</p>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap text-[#756366]">
                  <p className="font-semibold text-[#2D1F23]">
                    {new Date(log.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </p>
                  <p className="text-[10px] text-[#756366]">
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => onInspect(log)}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold text-[#63474D] hover:bg-[#FAF7F5] border border-[#E8DDD7] transition-all inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /><span>View</span>
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>

    <Pagination currentPage={page} totalPages={totalPages} onPageChange={onPageChange} totalItems={totalRecords} itemsPerPage={15} />
  </div>
);
