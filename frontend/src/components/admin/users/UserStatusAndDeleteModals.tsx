import React from 'react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { AttendeeRecord, DeleteModalUser, OrganizerRecord, SponsorRecord } from './adminUserTypes';

interface UserStatusAndDeleteModalsProps {
  statusModalUser: AttendeeRecord | OrganizerRecord | SponsorRecord | null;
  deleteModalUser: DeleteModalUser | null;
  deleteReason: string;
  deletePermanent: boolean;
  deleteError: string | null;
  actionLoadingId: string | null;
  onCloseStatus: () => void;
  onConfirmStatus: () => void;
  onCloseDelete: () => void;
  onDeleteReasonChange: (value: string) => void;
  onDeletePermanentChange: (value: boolean) => void;
  onConfirmDelete: () => void;
}

export const UserStatusAndDeleteModals: React.FC<UserStatusAndDeleteModalsProps> = ({
  statusModalUser,
  deleteModalUser,
  deleteReason,
  deletePermanent,
  deleteError,
  actionLoadingId,
  onCloseStatus,
  onConfirmStatus,
  onCloseDelete,
  onDeleteReasonChange,
  onDeletePermanentChange,
  onConfirmDelete,
}) => (
  <>
    <Modal isOpen={!!statusModalUser} onClose={onCloseStatus} title="Update User Account Status">
      <div className="space-y-4 text-xs text-[#2D1F23]">
        <p>
          Are you sure you want to change the status of <strong>{statusModalUser?.name}</strong> ({statusModalUser?.email})?
        </p>
        <div className="pt-2 flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onCloseStatus}>Cancel</Button>
          <Button variant="primary" size="sm" isLoading={!!actionLoadingId} onClick={onConfirmStatus}>
            Confirm Update
          </Button>
        </div>
      </div>
    </Modal>

    <Modal isOpen={!!deleteModalUser} onClose={onCloseDelete} title="Delete User Account">
      <div className="space-y-4 text-xs text-[#2D1F23]">
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 space-y-1">
          <p className="font-bold">Delete {deleteModalUser?.roleLabel}: {deleteModalUser?.name}</p>
          <p className="text-[11px]">{deleteModalUser?.email}</p>
          <p className="text-[11px] pt-1">
            {deletePermanent
              ? 'Permanent deletion immediately removes the user account and associated data. Accounts with settled/refunded financial records cannot be permanently deleted.'
              : 'This disables login immediately and moves the account to the Admin Recycle Bin (restorable for 30 days).'}
          </p>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-[#756366] block">Reason (Optional — recorded in Audit Log)</label>
          <input
            type="text"
            value={deleteReason}
            onChange={(e) => onDeleteReasonChange(e.target.value)}
            placeholder="e.g., Duplicate account, policy violation, user request..."
            className="w-full px-3 py-2 rounded-xl border border-[#E8DDD7] bg-white text-xs text-[#2D1F23] focus:outline-none focus:border-[#63474D]"
          />
        </div>

        <label className="flex items-start gap-2 p-2.5 rounded-xl bg-[#FAF7F5] border border-[#E8DDD7] cursor-pointer">
          <input
            type="checkbox"
            checked={deletePermanent}
            onChange={(e) => onDeletePermanentChange(e.target.checked)}
            className="mt-0.5 rounded border-[#E8DDD7] text-red-600 focus:ring-red-500"
          />
          <span className="text-[11px] text-[#2D1F23]">
            <strong>Permanently delete immediately</strong> (bypass Recycle Bin; cannot be undone)
          </span>
        </label>

        {deleteError && (
          <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-[11px]">{deleteError}</div>
        )}

        <div className="pt-2 flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={onCloseDelete}>Cancel</Button>
          <Button variant="primary" size="sm" isLoading={!!actionLoadingId} onClick={onConfirmDelete} className="bg-red-600 hover:bg-red-700 text-white">
            {deletePermanent ? 'Permanently Delete' : 'Move to Recycle Bin'}
          </Button>
        </div>
      </div>
    </Modal>
  </>
);
