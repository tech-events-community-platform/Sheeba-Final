import React from 'react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import type { RecycleBinItem } from '../../types/recycleBin';
import {
  getEntityMeta,
  RESTORE_GUARANTEES,
  type EntityTypeOption,
} from './recycleBinConfig';

interface RecycleBinRestoreModalProps {
  item: RecycleBinItem | null;
  entityTypeOptions: EntityTypeOption[];
  actionLoading: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const RecycleBinRestoreModal: React.FC<RecycleBinRestoreModalProps> = ({
  item,
  entityTypeOptions,
  actionLoading,
  onClose,
  onConfirm,
}) => {
  if (!item) return null;
  const guarantees = RESTORE_GUARANTEES[item.entityType] || [];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-[#E8DDD7] space-y-4 animate-in fade-in zoom-in-95">
        <div className="flex items-start gap-3">
          <div className="p-3 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
            <RotateCcw className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-[#2D1F23]">
              Restore {getEntityMeta(item.entityType, entityTypeOptions).label}?
            </h3>
            <p className="text-xs text-gray-500">
              Confirm restoration for{' '}
              <span className="font-semibold text-gray-800">"{item.title}"</span>.
            </p>
          </div>
        </div>

        <div className="bg-[#FAF7F5] rounded-xl p-3.5 border border-[#E8DDD7] text-xs text-gray-700 space-y-2">
          <div className="flex items-center gap-2 font-semibold text-[#63474D]">
            <ShieldCheck className="w-4 h-4 text-[#AA767C]" />
            <span>Safe Restoration Guarantees</span>
          </div>
          <ul className="list-disc pl-4 space-y-1 text-gray-600 text-[11px]">
            {guarantees.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={actionLoading}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#63474D] text-white hover:bg-[#523A3F] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
          >
            {actionLoading && (
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            <span>Confirm Restore</span>
          </button>
        </div>
      </div>
    </div>
  );
};
