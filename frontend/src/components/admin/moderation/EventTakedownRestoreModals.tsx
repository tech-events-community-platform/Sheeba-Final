import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';

interface EventTakedownRestoreModalsProps {
  takedownTarget: any | null;
  takedownReason: string;
  restoreTarget: any | null;
  restoreReason: string;
  actionLoading: boolean;
  onCloseTakedown: () => void;
  onTakedownReasonChange: (val: string) => void;
  onConfirmTakedown: () => void;
  onCloseRestore: () => void;
  onRestoreReasonChange: (val: string) => void;
  onConfirmRestore: () => void;
}

export const EventTakedownRestoreModals: React.FC<EventTakedownRestoreModalsProps> = ({
  takedownTarget, takedownReason, restoreTarget, restoreReason, actionLoading,
  onCloseTakedown, onTakedownReasonChange, onConfirmTakedown, onCloseRestore,
  onRestoreReasonChange, onConfirmRestore,
}) => (
  <>
    <Modal isOpen={!!takedownTarget} onClose={onCloseTakedown} title="Take Down Event from Community Discovery">
      {takedownTarget && (
        <div className="space-y-4 text-xs text-[#2D1F23]">
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1">
            <p className="font-bold flex items-center gap-1 text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />Administrative Action: Public Discovery Removal
            </p>
            <p className="text-[11px] leading-relaxed text-rose-700">
              Taking down <strong>"{takedownTarget.title}"</strong> will immediately remove it from the Sheeba community discovery feed and public listings.
            </p>
            <p className="text-[10px] text-rose-600 pt-1">
              ℹ️ The event will <em>not</em> be cancelled. Existing attendee tickets and the private direct registration link remain fully functional.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[#2D1F23] flex items-center gap-1">Specify Reason for Takedown <span className="text-red-500">*</span></label>
            <textarea
              value={takedownReason}
              onChange={(e) => onTakedownReasonChange(e.target.value)}
              placeholder="Explain clearly why this event does not meet community guidelines (e.g. misleading content, inappropriate material)..."
              rows={4}
              className="w-full p-2.5 text-xs bg-white border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-red-500 text-[#2D1F23]"
            />
            <p className="text-[10px] text-[#756366]">This reason will be recorded in the audit log and emailed to <strong>{takedownTarget.organizer_email}</strong>.</p>
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onCloseTakedown}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={actionLoading} onClick={onConfirmTakedown} className="bg-red-600 hover:bg-red-700 text-white font-bold">
              Confirm Takedown & Notify
            </Button>
          </div>
        </div>
      )}
    </Modal>

    <Modal isOpen={!!restoreTarget} onClose={onCloseRestore} title="Restore Event to Public Discovery">
      {restoreTarget && (
        <div className="space-y-4 text-xs text-[#2D1F23]">
          <p>Are you sure you want to restore <strong>"{restoreTarget.title}"</strong> to the Sheeba Community Discovery feed?</p>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Restoration Note (Optional)</label>
            <input
              type="text"
              value={restoreReason}
              onChange={(e) => onRestoreReasonChange(e.target.value)}
              placeholder="e.g. Content updated and approved by administration"
              className="w-full p-2 text-xs bg-white border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D]"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onCloseRestore}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={actionLoading} onClick={onConfirmRestore} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
              Restore Public Discovery
            </Button>
          </div>
        </div>
      )}
    </Modal>
  </>
);
