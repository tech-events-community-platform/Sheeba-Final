import React from 'react';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface UndoCheckInModalProps {
  isOpen: boolean;
  attendeeName?: string;
  undoReason: string;
  setUndoReason: (v: string) => void;
  isUndoing: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const UndoCheckInModal: React.FC<UndoCheckInModalProps> = ({
  isOpen,
  attendeeName,
  undoReason,
  setUndoReason,
  isUndoing,
  onClose,
  onConfirm,
}) => (
  <Modal isOpen={isOpen} onClose={() => !isUndoing && onClose()} title="Undo Attendee Check-In">
    <div className="space-y-4">
      <p className="text-xs text-[#756366] leading-relaxed">
        Are you sure you want to revert check-in for <strong>{attendeeName}</strong>? This will
        revoke their door admission badge and mark their ticket as unused.
      </p>

      <div className="space-y-1.5">
        <label className="block text-xs font-bold text-[#2D1F23]">Reason for Undo:</label>
        <input
          type="text"
          value={undoReason}
          onChange={(e) => setUndoReason(e.target.value)}
          className="w-full text-xs px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isUndoing}
          className="text-xs font-bold"
        >
          Cancel
        </Button>
        <Button
          type="button"
          onClick={onConfirm}
          disabled={isUndoing}
          className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2 px-4 rounded-xl"
        >
          {isUndoing ? 'Reverting...' : 'Confirm Undo'}
        </Button>
      </div>
    </div>
  </Modal>
);
