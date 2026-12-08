import React from 'react';
import { AlertTriangle, Flame, Lock, ShieldCheck } from 'lucide-react';
import type { RecycleBinItem } from '../../types/recycleBin';
import {
  getEntityMeta,
  type EntityTypeOption,
  type RecycleBinRole,
} from './recycleBinConfig';

interface RecycleBinDeleteAndPurgeModalsProps {
  role: RecycleBinRole;
  entityTypeOptions: EntityTypeOption[];
  permanentDeleteItem: RecycleBinItem | null;
  purgeModalOpen: boolean;
  actionLoading: boolean;
  onClosePermanentDelete: () => void;
  onConfirmPermanentDelete: () => void;
  onClosePurge: () => void;
  onConfirmPurge: () => void;
}

export const RecycleBinDeleteAndPurgeModals: React.FC<RecycleBinDeleteAndPurgeModalsProps> = ({
  role,
  entityTypeOptions,
  permanentDeleteItem,
  purgeModalOpen,
  actionLoading,
  onClosePermanentDelete,
  onConfirmPermanentDelete,
  onClosePurge,
  onConfirmPurge,
}) => (
  <>
    {permanentDeleteItem && (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-rose-200 space-y-4 animate-in fade-in zoom-in-95">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-full bg-rose-50 text-rose-700 shrink-0">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-rose-950">
                Permanently Delete{' '}
                {getEntityMeta(permanentDeleteItem.entityType, entityTypeOptions).label}?
              </h3>
              <p className="text-xs text-rose-700">
                This action is irreversible and cannot be undone through the Recycle Bin.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-700">
            Target Item: <strong className="text-gray-900">{permanentDeleteItem.title}</strong>
          </div>

          {!permanentDeleteItem.canPermanentDelete ? (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
              <div className="font-semibold flex items-center gap-1 text-amber-950">
                <Lock className="w-3.5 h-3.5" />
                <span>Permanent Deletion Blocked</span>
              </div>
              <p>
                {permanentDeleteItem.permanentDeleteBlockReason ||
                  'This record is linked to settled financial payments or invoices. To protect financial audit trails and tax reporting, it must remain in the Recycle Bin rather than being erased from the database.'}
              </p>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-rose-50/70 border border-rose-200/80 text-xs text-rose-900 space-y-1">
              <div className="font-semibold">⚠️ Irreversible Action</div>
              <p>
                All associated records, metadata, and dependencies will be permanently deleted from the database. You will not be able to recover this data.
              </p>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClosePermanentDelete}
              disabled={actionLoading}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            {permanentDeleteItem.canPermanentDelete ? (
              <button
                type="button"
                onClick={onConfirmPermanentDelete}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 text-white hover:bg-rose-700 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                {actionLoading && (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                )}
                <span>Delete Permanently</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClosePermanentDelete}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-gray-200 text-gray-700 cursor-pointer"
              >
                Close
              </button>
            )}
          </div>
        </div>
      </div>
    )}

    {purgeModalOpen && role === 'ADMIN' && (
      <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-red-200 space-y-4 animate-in fade-in zoom-in-95">
          <div className="flex items-start gap-3">
            <div className="p-3 rounded-full bg-red-50 text-red-700 shrink-0">
              <Flame className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-gray-900">
                Execute 30-Day Retention Purge?
              </h3>
              <p className="text-xs text-gray-500">
                This will scan and permanently purge records across the platform that have exceeded the 30-day retention window.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
            <div className="font-semibold flex items-center gap-1 text-amber-950">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Financial Safety Preserved</span>
            </div>
            <p>
              Any expired item tied to settled payments will be automatically skipped and preserved in accordance with Sheeba financial compliance policies.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClosePurge}
              disabled={actionLoading}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirmPurge}
              disabled={actionLoading}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
            >
              {actionLoading && (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              )}
              <span>Run Retention Purge</span>
            </button>
          </div>
        </div>
      </div>
    )}
  </>
);
