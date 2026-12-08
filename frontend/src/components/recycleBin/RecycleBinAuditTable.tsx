import React from 'react';
import { Activity } from 'lucide-react';
import type { RecycleBinAuditLog } from '../../types/recycleBin';

interface RecycleBinAuditTableProps {
  auditLogs: RecycleBinAuditLog[];
  auditLoading: boolean;
  onRefresh: () => void;
}

export const RecycleBinAuditTable: React.FC<RecycleBinAuditTableProps> = ({
  auditLogs,
  auditLoading,
  onRefresh,
}) => (
  <div className="bg-white rounded-2xl border border-[#E8DDD7] shadow-xs overflow-hidden">
    <div className="p-4 sm:p-5 border-b border-[#E8DDD7] flex items-center justify-between">
      <div>
        <h2 className="text-base font-bold text-[#2D1F23] flex items-center gap-2">
          <Activity className="w-4 h-4 text-[#AA767C]" />
          Recycle Bin Audit Trail Logs
        </h2>
        <p className="text-xs text-gray-500">
          Immutable ledger of all soft deletions, restorations, permanent purges, and automated retention cleanups.
        </p>
      </div>
      <button
        type="button"
        onClick={onRefresh}
        disabled={auditLoading}
        className="text-xs font-medium text-[#63474D] hover:underline cursor-pointer"
      >
        Refresh Logs
      </button>
    </div>

    {auditLoading ? (
      <div className="p-12 text-center text-sm text-gray-500">
        <div className="w-6 h-6 border-2 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
        Loading audit logs...
      </div>
    ) : auditLogs.length === 0 ? (
      <div className="p-12 text-center text-sm text-gray-500">No audit logs recorded yet.</div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#FAF7F5] text-gray-600 font-semibold uppercase tracking-wider border-b border-[#E8DDD7]">
            <tr>
              <th className="py-3 px-4">Action</th>
              <th className="py-3 px-4">Entity Type</th>
              <th className="py-3 px-4">Entity Title / ID</th>
              <th className="py-3 px-4">Performed By</th>
              <th className="py-3 px-4">Timestamp</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8DDD7]">
            {auditLogs.map((log) => {
              const actionBadge =
                log.action === 'restore'
                  ? 'bg-emerald-100 text-emerald-800'
                  : log.action === 'soft_delete'
                  ? 'bg-amber-100 text-amber-800'
                  : log.action === 'permanent_delete'
                  ? 'bg-rose-100 text-rose-800'
                  : 'bg-indigo-100 text-indigo-800';

              return (
                <tr key={log.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="py-3 px-4">
                    <span className={`px-2 py-0.5 rounded-full font-bold uppercase text-[10px] ${actionBadge}`}>
                      {log.action.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-gray-700 capitalize">
                    {log.entityType.replace('_', ' ')}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#2D1F23]">
                    {log.entityTitle || log.entityId}
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    {log.performedByName ? (
                      <span>
                        {log.performedByName}{' '}
                        {log.performedByEmail && (
                          <span className="text-gray-400">({log.performedByEmail})</span>
                        )}
                      </span>
                    ) : (
                      <span className="text-gray-400">System Routine</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-gray-500">
                    {new Date(log.createdAt).toLocaleString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </div>
);
