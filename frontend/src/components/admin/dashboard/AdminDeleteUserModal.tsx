import React from 'react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { DeleteUserTarget } from './adminDashboardTypes';

interface AdminDeleteUserModalProps {
  target: DeleteUserTarget | null;
  reason: string;
  permanent: boolean;
  deleting: boolean;
  error: string | null;
  onClose: () => void;
  onReasonChange: (val: string) => void;
  onPermanentChange: (val: boolean) => void;
  onConfirm: () => void;
}

export const AdminDeleteUserModal: React.FC<AdminDeleteUserModalProps> = ({
  target, reason, permanent, deleting, error,
  onClose, onReasonChange, onPermanentChange, onConfirm,
}) => {
  if (!target) return null;

  return (
    <Modal isOpen={true} onClose={onClose} title="Delete User Account">
      <div className="space-y-4 text-xs text-[#2D1F23]">
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 space-y-1">
          <p className="font-bold">Delete {target.roleLabel}: {target.name}</p>
          <p className="text-[11px]">{target.email}</p>
          <p className="text-[11px] pt-1">
            {permanent
              ? 'Permanent deletion immediately removes the user account. Users with settled/refunded payments cannot be permanently deleted.'
              : 'This disables login immediately and moves the account to the Admin Recycle Bin (restorable for 30 days).'}
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-[#756366] block">Reason (Optional — recorded in Audit Log)</label>
          <input
            type="text"
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="e.g., Duplicate account, policy violation, user request..."
            className="w-full px-3 py-2 rounded-xl border border-[#E8DDD7] bg-white text-xs text-[#2D1F23] focus:outline-none focus:border-[#63474D]"
          />
        </div>

        <label className="flex items-start gap-2 p-2.5 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] cursor-pointer">
          <input
            type="checkbox"
            checked={permanent}
            onChange={(e) => onPermanentChange(e.target.checked)}
            className="mt-0.5 rounded border-[#E8DDD7] text-red-600 focus:ring-red-500"
          />
          <span className="text-[11px] text-[#2D1F23]">
            <strong>Permanently delete immediately</strong> (bypass Recycle Bin; cannot be undone)
          </span>
        </label>

        {error && <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px]">{error}</div>}

        <div className="pt-2 flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button variant="primary" size="sm" isLoading={deleting} onClick={onConfirm} className="bg-red-600 hover:bg-red-700 text-white">
            {permanent ? 'Permanently Delete' : 'Move to Recycle Bin'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
