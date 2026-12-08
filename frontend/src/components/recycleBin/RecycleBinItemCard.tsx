import React from 'react';
import { Clock, Lock, RotateCcw, Trash2 } from 'lucide-react';
import type { RecycleBinItem } from '../../types/recycleBin';
import {
  getEntityMeta,
  type EntityTypeOption,
  type RecycleBinRole,
} from './recycleBinConfig';

interface RecycleBinItemCardProps {
  item: RecycleBinItem;
  role: RecycleBinRole;
  entityTypeOptions: EntityTypeOption[];
  onSelectRestore: (item: RecycleBinItem) => void;
  onSelectPermanentDelete: (item: RecycleBinItem) => void;
}

export const RecycleBinItemCard: React.FC<RecycleBinItemCardProps> = ({
  item,
  role,
  entityTypeOptions,
  onSelectRestore,
  onSelectPermanentDelete,
}) => {
  const meta = getEntityMeta(item.entityType, entityTypeOptions);
  const Icon = meta.icon;
  const daysBadgeClass =
    item.daysRemaining <= 3
      ? 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'
      : item.daysRemaining <= 10
      ? 'bg-amber-100 text-amber-800 border-amber-200'
      : 'bg-emerald-50 text-emerald-800 border-emerald-200';

  return (
    <div className="bg-white rounded-xl border border-[#E8DDD7] p-4 sm:p-5 shadow-xs hover:border-[#AA767C]/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <div className="p-2.5 rounded-xl bg-[#FAF7F5] text-[#63474D] shrink-0 border border-[#E8DDD7]">
          <Icon className="w-5 h-5" />
        </div>

        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#63474D]/10 text-[#63474D]">
              {meta.label}
            </span>

            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border flex items-center gap-1 ${daysBadgeClass}`}
            >
              <Clock className="w-3 h-3" />
              <span>
                {item.daysRemaining === 0
                  ? 'Expires Today'
                  : `${item.daysRemaining} ${item.daysRemaining === 1 ? 'day' : 'days'} left`}
              </span>
            </span>

            {!item.canPermanentDelete && (
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-700 border border-gray-200 flex items-center gap-1"
                title={
                  item.permanentDeleteBlockReason ||
                  'Record is permanently preserved for audit and financial integrity'
                }
              >
                <Lock className="w-3 h-3 text-gray-500" />
                <span>Protected Record</span>
              </span>
            )}
          </div>

          <h3 className="text-base font-bold text-[#2D1F23] truncate">{item.title}</h3>
          {item.subtitle && <p className="text-xs text-gray-600 line-clamp-1">{item.subtitle}</p>}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-500 pt-1">
            <span>
              Deleted:{' '}
              <strong className="text-gray-700">
                {new Date(item.deletedAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </strong>
            </span>
            {item.deletedByName && (
              <span>
                By: <strong className="text-gray-700">{item.deletedByName}</strong>
              </span>
            )}
            {item.ownerName && role === 'ADMIN' && (
              <span>
                Owner: <strong className="text-gray-700">{item.ownerName}</strong>
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 self-end md:self-center border-t md:border-t-0 pt-3 md:pt-0 w-full md:w-auto justify-end">
        <button
          type="button"
          onClick={() => onSelectRestore(item)}
          className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#63474D] text-white hover:bg-[#523A3F] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restore</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectPermanentDelete(item)}
          className={`px-3 py-2 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer ${
            item.canPermanentDelete
              ? 'text-rose-700 border-rose-200 hover:bg-rose-50'
              : 'text-gray-400 border-gray-200 hover:bg-gray-50'
          }`}
          title={
            item.canPermanentDelete
              ? 'Permanently delete this record'
              : item.permanentDeleteBlockReason ||
                'Record cannot be permanently deleted due to financial history'
          }
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Delete Permanently</span>
        </button>
      </div>
    </div>
  );
};
