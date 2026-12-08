import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';

interface ScannerSoftVoidModalProps {
  isOpen: boolean;
  onClose: () => void;
  voidReason: string;
  setVoidReason: (v: string) => void;
  isUndoing: boolean;
  onConfirm: () => void;
}

export const ScannerSoftVoidModal: React.FC<ScannerSoftVoidModalProps> = ({
  isOpen, onClose, voidReason, setVoidReason, isUndoing, onConfirm,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title="Soft-Void Check-In Record" maxWidth="md">
    <div className="space-y-4">
      <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <strong>Audit-Safe Undo:</strong> The check-in record will be marked as voided with your organizer ID and timestamp. The attendee's ticket will return to <code>ISSUED</code> status, and their "Attended" badge will be revoked.
        </div>
      </div>
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-[#756366] mb-1">Reason for Void:</label>
        <input type="text" value={voidReason} onChange={(e) => setVoidReason(e.target.value)} className="w-full text-sm py-2 px-3 border border-[#E8DDD7] rounded-xl bg-[#FAF7F5]" placeholder="e.g. Accidental scan, wrong session, testing" />
      </div>
      <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E8DDD7]">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={onConfirm} disabled={isUndoing} className="bg-amber-600 hover:bg-amber-700 text-white">{isUndoing ? 'Undoing...' : 'Confirm Soft-Void'}</Button>
      </div>
    </div>
  </Modal>
);
