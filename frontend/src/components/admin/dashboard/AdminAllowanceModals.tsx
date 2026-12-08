import React from 'react';
import { CheckCircle2, RefreshCw } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { OrganizerAllowanceHistory, OrganizerSubscription } from '../../../types/subscription';

interface AdminAllowanceModalsProps {
  selectedSubForEdit: OrganizerSubscription | null;
  editPlanName: string;
  editMaxEvents: number;
  editPaymentStatus: string;
  editSubStatus: string;
  editAgreementRef: string;
  editReason: string;
  savingAllowance: boolean;
  allowanceFeedback: string | null;
  selectedSubForHistory: OrganizerSubscription | null;
  allowanceHistory: OrganizerAllowanceHistory[];
  loadingHistory: boolean;
  onCloseEdit: () => void;
  onPlanNameChange: (val: string) => void;
  onMaxEventsChange: (val: number | ((prev: number) => number)) => void;
  onPaymentStatusChange: (val: string) => void;
  onSubStatusChange: (val: string) => void;
  onAgreementRefChange: (val: string) => void;
  onReasonChange: (val: string) => void;
  onSaveAllowance: () => void;
  onCloseHistory: () => void;
}

export const AdminAllowanceModals: React.FC<AdminAllowanceModalsProps> = ({
  selectedSubForEdit, editPlanName, editMaxEvents, editPaymentStatus, editSubStatus,
  editAgreementRef, editReason, savingAllowance, allowanceFeedback, selectedSubForHistory,
  allowanceHistory, loadingHistory, onCloseEdit, onPlanNameChange, onMaxEventsChange,
  onPaymentStatusChange, onSubStatusChange, onAgreementRefChange, onReasonChange,
  onSaveAllowance, onCloseHistory,
}) => (
  <>
    {selectedSubForEdit && (
      <Modal isOpen={true} onClose={onCloseEdit} title={`Configure Allowance: ${selectedSubForEdit.organization}`}>
        <div className="space-y-4 text-xs">
          {allowanceFeedback && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-xl text-green-800 font-bold animate-fade-in flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span>{allowanceFeedback}</span>
            </div>
          )}

          <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#756366] block">Current Usage</span>
              <span className="font-bold text-sm text-[#2D1F23]">{selectedSubForEdit.eventsUsed} events created</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-[#756366] block">Current Limit</span>
              <span className="font-bold text-sm text-[#63474D]">{selectedSubForEdit.maxEvents} events maximum</span>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#2D1F23] mb-1">Assigned Plan Agreement *</label>
            <select
              value={editPlanName}
              onChange={(e) => {
                onPlanNameChange(e.target.value);
                if (e.target.value.includes('1 Event')) onMaxEventsChange(1);
                else if (e.target.value.includes('3 Events')) onMaxEventsChange(3);
                else if (e.target.value.includes('5 Events')) onMaxEventsChange(5);
              }}
              className="w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none"
            >
              <option value="Starter (1 Event)">Starter (1 Event)</option>
              <option value="Growth (3 Events)">Growth (3 Events)</option>
              <option value="Enterprise (5 Events)">Enterprise (5 Events)</option>
              <option value="Custom Agreement">Custom Agreement</option>
            </select>
          </div>

          <div>
            <label className="block font-bold text-[#2D1F23] mb-1">Maximum Number of Events Allowed *</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={editMaxEvents}
                onChange={(e) => onMaxEventsChange(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="flex-1 px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs font-mono font-bold text-[#2D1F23] focus:outline-none"
              />
              <button type="button" onClick={() => onMaxEventsChange((prev) => prev + 1)} className="px-2.5 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold cursor-pointer" title="Add 1 event credit">+1</button>
              <button type="button" onClick={() => onMaxEventsChange((prev) => prev + 2)} className="px-2.5 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold cursor-pointer" title="Add 2 event credits">+2</button>
            </div>
            <p className="text-[10px] text-[#756366] mt-1">Allowance can be increased or decreased at any time. Changes apply immediately.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-[#2D1F23] mb-1">Payment Status</label>
              <select value={editPaymentStatus} onChange={(e) => onPaymentStatusChange(e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none">
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="waived">Waived</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-[#2D1F23] mb-1">Subscription Status</label>
              <select value={editSubStatus} onChange={(e) => onSubStatusChange(e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none">
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
                <option value="expired">Expired</option>
                <option value="depleted">Depleted</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold text-[#2D1F23] mb-1">Agreement / Invoice Reference</label>
            <input type="text" placeholder="e.g. CHAPA-TX-889912 or CONTRACT-2026-004" value={editAgreementRef} onChange={(e) => onAgreementRefChange(e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none" />
          </div>

          <div>
            <label className="block font-bold text-[#2D1F23] mb-1">Reason for Adjustment (Audit Log)</label>
            <input type="text" placeholder="e.g. Organizer purchased 2 additional event credits via local transfer" value={editReason} onChange={(e) => onReasonChange(e.target.value)} className="w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none" />
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
            <Button variant="outline" size="sm" onClick={onCloseEdit}>Cancel</Button>
            <Button variant="primary" size="sm" isLoading={savingAllowance} onClick={onSaveAllowance}>Save Allowance Changes</Button>
          </div>
        </div>
      </Modal>
    )}

    {selectedSubForHistory && (
      <Modal isOpen={true} onClose={onCloseHistory} title={`Allowance History: ${selectedSubForHistory.organization}`}>
        <div className="space-y-4 text-xs max-h-[460px] overflow-y-auto">
          {loadingHistory ? (
            <div className="py-8 text-center text-[#756366]"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#63474D] mb-1" />Loading audit trail...</div>
          ) : allowanceHistory.length === 0 ? (
            <div className="py-8 text-center text-[#756366]">No historical allowance modifications recorded for this organizer.</div>
          ) : (
            <div className="space-y-2.5">
              {allowanceHistory.map((hist) => (
                <div key={hist.id} className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#63474D]">Quota Adjusted: {hist.previousMaxEvents} → {hist.newMaxEvents} Events</span>
                    <span className="text-[10px] text-gray-400 font-mono">{new Date(hist.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="text-[11px] text-[#2D1F23]">{hist.reason || 'No description provided'}</div>
                  <div className="text-[10px] text-[#756366] flex items-center gap-1">
                    <span>Authorized by:</span><strong>{hist.changedByName || 'Administrator'}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="pt-2 text-right">
            <Button variant="outline" size="sm" onClick={onCloseHistory}>Close</Button>
          </div>
        </div>
      </Modal>
    )}
  </>
);
