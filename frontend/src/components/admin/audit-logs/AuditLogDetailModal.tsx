import React from 'react';
import { Clock } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import { getActionBadgeColor, type AuditLogRecord } from './useAdminAuditLogs';

interface AuditLogDetailModalProps {
  log: AuditLogRecord | null;
  onClose: () => void;
}

export const AuditLogDetailModal: React.FC<AuditLogDetailModalProps> = ({ log, onClose }) => (
  <Modal isOpen={!!log} onClose={onClose} title="Audit Record Inspection" maxWidth="2xl">
    {log && (
      <div className="space-y-4 text-xs text-[#2D1F23]">
        <div className="flex flex-wrap items-center justify-between pb-3 border-b border-[#E8DDD7] gap-2">
          <span className={`px-2.5 py-1 rounded-lg text-xs font-bold uppercase border ${getActionBadgeColor(log.action)}`}>
            {log.action.replace(/_/g, ' ')}
          </span>
          <span className="text-[#756366] text-[11px] flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />{new Date(log.createdAt).toLocaleString()}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7]">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#756366] block">Category</span>
            <span className="font-semibold text-xs text-[#2D1F23]">{log.category}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-[#756366] block">Entity Type & ID</span>
            <span className="font-mono text-[11px] text-[#63474D]">{log.entityType}: {log.entityId}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-[#756366] block">Entity Title</span>
            <span className="font-semibold text-xs text-[#2D1F23]">{log.entityTitle || 'N/A'}</span>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-[#756366] block">Performed By</span>
            <span className="font-semibold text-xs text-[#2D1F23]">
              {log.performedByName} {log.performedByEmail ? `(${log.performedByEmail})` : ''}
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[10px] uppercase font-bold text-[#756366] block">Action Details</span>
          <div className="p-3 bg-white rounded-xl border border-[#E8DDD7] text-xs leading-relaxed whitespace-pre-wrap">
            {log.details || 'No additional details recorded.'}
          </div>
        </div>

        {log.metadata && Object.keys(log.metadata).length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-bold text-[#756366] block">Sanitized Metadata (Append-Only Audit)</span>
            <pre className="p-3 bg-stone-900 text-stone-100 rounded-xl text-[11px] font-mono overflow-x-auto max-h-56">
              {JSON.stringify(log.metadata, null, 2)}
            </pre>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <Button size="sm" variant="outline" onClick={onClose}>Close</Button>
        </div>
      </div>
    )}
  </Modal>
);
