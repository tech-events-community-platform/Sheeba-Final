import React from 'react';
import { CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import type { IContentModerationLog } from '../../../types/sponsorship';

interface ModerationHistoryTabProps {
  historyLogs: IContentModerationLog[];
  historyLoading: boolean;
  historyFilter: string;
  onFilterChange: (filter: string) => void;
  onRefresh: () => void;
}

export const ModerationHistoryTab: React.FC<ModerationHistoryTabProps> = ({
  historyLogs,
  historyLoading,
  historyFilter,
  onFilterChange,
  onRefresh,
}) => (
  <div className="space-y-4">
    <div className="bg-white p-4 rounded-2xl border border-[#E8DDD7] shadow-2xs flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-[#756366] uppercase tracking-wider">Filter Log Type:</span>
        {[
          { id: 'ALL', label: 'All History' },
          { id: 'publicized_event', label: 'Event Discovery Logs' },
          { id: 'sponsorship_pitch', label: 'Pitch Moderation Logs' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onFilterChange(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              historyFilter === tab.id ? 'bg-[#63474D] text-white shadow-xs' : 'text-[#756366] hover:bg-stone-100 hover:text-[#2D1F23]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <Button size="sm" variant="outline" onClick={onRefresh} className="text-xs">
        <RotateCcw className="w-3.5 h-3.5" />Refresh Logs
      </Button>
    </div>

    <div className="bg-white rounded-3xl border border-[#E8DDD7] overflow-hidden shadow-xs">
      {historyLoading ? (
        <div className="p-12 text-center text-[#756366] space-y-3">
          <Clock className="w-8 h-8 text-[#63474D] animate-spin mx-auto" />
          <p className="text-xs font-semibold">Loading permanent moderation audit logs...</p>
        </div>
      ) : historyLogs.length === 0 ? (
        <div className="p-12 text-center text-[#756366] space-y-3">
          <CheckCircle2 className="w-10 h-10 text-stone-300 mx-auto" />
          <h3 className="font-serif font-bold text-lg text-[#2D1F23]">No Moderation Records Yet</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">All administrative takedowns and restorations are recorded here with immutable audit trails.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#FAF7F5] border-b border-[#E8DDD7] text-[10px] font-bold uppercase tracking-wider text-[#756366]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Content Type</th>
                <th className="py-3 px-4">Affected Content</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Admin Performer</th>
                <th className="py-3 px-4">Moderation Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DDD7] text-[#2D1F23]">
              {historyLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-[11px] text-[#756366]">{log.created_at ? new Date(log.created_at).toLocaleString() : 'N/A'}</td>
                  <td className="py-3.5 px-4 uppercase font-mono text-[10px]">
                    <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                      {log.content_type === 'publicized_event' ? 'Public Event' : 'Sponsor Pitch'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold max-w-xs truncate">{log.content_title || 'Untitled Item'}</td>
                  <td className="py-3.5 px-4">{log.action === 'takedown' ? <Badge variant="error">Takedown</Badge> : <Badge variant="success">Restoration</Badge>}</td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold">{log.performer_name || 'Admin'}</div>
                    <div className="text-[10px] text-[#756366]">{log.performer_email}</div>
                  </td>
                  <td className="py-3.5 px-4 max-w-sm"><p className="text-xs text-[#2D1F23] whitespace-pre-wrap">{log.reason}</p></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
);
