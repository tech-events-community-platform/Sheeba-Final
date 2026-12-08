import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { ISponsorshipApplication } from '../../../types/sponsorship';

interface PitchTakedownRestoreModalsProps {
  takedownTarget: ISponsorshipApplication | null;
  takedownReason: string;
  restoreTarget: ISponsorshipApplication | null;
  restoreReason: string;
  actionLoading: boolean;
  onCloseTakedown: () => void;
  onTakedownReasonChange: (val: string) => void;
  onConfirmTakedown: () => void;
  onCloseRestore: () => void;
  onRestoreReasonChange: (val: string) => void;
  onConfirmRestore: () => void;
}

export const PitchTakedownRestoreModals: React.FC<PitchTakedownRestoreModalsProps> = ({
  takedownTarget, takedownReason, restoreTarget, restoreReason, actionLoading,
  onCloseTakedown, onTakedownReasonChange, onConfirmTakedown, onCloseRestore,
  onRestoreReasonChange, onConfirmRestore,
}) => (
  <>
    <Modal isOpen={!!takedownTarget} onClose={onCloseTakedown} title="Take Down Sponsorship Pitch (Code of Conduct)">
      {takedownTarget && (
        <div className="space-y-4 text-xs text-[#2D1F23]">
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-1.5">
            <p className="font-bold flex items-center gap-1 text-rose-800"><AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />Administrative Policy Enforcement</p>
            <p className="text-[11px] leading-relaxed text-rose-700">
              Taking down <strong>"{takedownTarget.event_title}"</strong> will immediately remove this pitch from the Sponsor Marketplace and discovery feed. Sponsors will not be able to submit new proposals.
            </p>
            <p className="text-[10px] text-rose-600 font-medium pt-1">
              🛡️ Safeguard: Existing confirmed sponsor deals and historical financial pledges are preserved without alteration.
            </p>
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-[#2D1F23] flex items-center gap-1">Specify Code of Conduct / Violation Reason <span className="text-red-500">*</span></label>
            <textarea
              value={takedownReason}
              onChange={(e) => onTakedownReasonChange(e.target.value)}
              placeholder="Explain the specific Code of Conduct or policy violation (e.g. misleading funding statements, unauthorized affiliations, improper promotional material)..."
              rows={4}
              className="w-full p-2.5 text-xs bg-white border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-red-500 text-[#2D1F23]"
            />
            <p className="text-[10px] text-[#756366]">
              This reason will be recorded in the immutable audit log and emailed to the organizer at <strong>{takedownTarget.contact_email}</strong>.
            </p>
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

    <Modal isOpen={!!restoreTarget} onClose={onCloseRestore} title="Reinstate Sponsorship Pitch">
      {restoreTarget && (
        <div className="space-y-4 text-xs text-[#2D1F23]">
          <p>
            Are you sure you want to reinstate <strong>"{restoreTarget.event_title}"</strong> to the Sheeba Sponsorship Marketplace? Corporate sponsors will once again be able to explore and apply to this pitch.
          </p>
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#756366]">Reinstatement Reason / Compliance Note (Optional)</label>
            <input
              type="text"
              value={restoreReason}
              onChange={(e) => onRestoreReasonChange(e.target.value)}
              placeholder="e.g. Content reviewed and verified compliant with Sheeba Code of Conduct"
              className="w-full p-2 text-xs bg-white border border-[#E8DDD7] rounded-xl focus:outline-none focus:border-[#63474D]"
            />
          </div>
          <div className="pt-2 flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onCloseRestore}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={actionLoading} onClick={onConfirmRestore} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold">
              Reinstate Pitch to Marketplace
            </Button>
          </div>
        </div>
      )}
    </Modal>
  </>
);
