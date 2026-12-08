import React from 'react';
import { AlertTriangle, QrCode, RefreshCw, Trash2, Users } from 'lucide-react';
import type { ScannerStaffItem } from '../../../types/event';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';

interface ScannersStaffTableProps {
  scanners: ScannerStaffItem[];
  loading: boolean;
  resendingId: string | null;
  removingId: string | null;
  onRefresh: () => void;
  onResendInvite: (id: string) => void;
  onRemoveScanner: (id: string) => void;
  isDisableModalOpen: boolean;
  isToggling: boolean;
  onCloseDisableModal: () => void;
  onConfirmDisable: () => void;
}

export const ScannersStaffTable: React.FC<ScannersStaffTableProps> = ({
  scanners, loading, resendingId, removingId, onRefresh, onResendInvite, onRemoveScanner,
  isDisableModalOpen, isToggling, onCloseDisableModal, onConfirmDisable,
}) => (
  <>
    <div className="bg-white border border-[#E8DDD7] rounded-3xl overflow-hidden space-y-4 p-6 sm:p-7">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2"><Users className="w-4 h-4 text-[#63474D]" />Active Scanners ({scanners.length})</h3>
          <p className="text-xs text-[#756366] mt-0.5">Staff members authorized to scan attendee passes at the door.</p>
        </div>
        <button type="button" onClick={onRefresh} disabled={loading} className="p-2 text-[#756366] hover:text-[#2D1F23] rounded-xl hover:bg-[#FAF7F5] transition cursor-pointer" title="Refresh scanner list">
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {scanners.length === 0 ? (
        <div className="p-8 text-center bg-[#FAF7F5] rounded-2xl border border-dashed border-[#E8DDD7] space-y-2">
          <QrCode className="w-8 h-8 text-[#AA767C] mx-auto opacity-70" />
          <p className="text-xs font-bold text-[#2D1F23]">No scanners assigned yet</p>
          <p className="text-[11px] text-[#756366] max-w-sm mx-auto">Add staff email addresses above to delegate door scanning and check-in for this event.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF7F5] text-[#756366] font-semibold border-b border-[#E8DDD7]">
              <tr>
                <th className="py-3 px-4 rounded-l-xl">Scanner Staff</th><th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Attendees Scanned</th><th className="py-3 px-4">Assigned On</th>
                <th className="py-3 px-4 text-right rounded-r-xl">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8DDD7]/60">
              {scanners.map((staff) => (
                <tr key={staff.id} className="hover:bg-[#FAF7F5]/50 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#63474D] text-white flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                        {staff.avatarUrl ? <img src={staff.avatarUrl} alt={staff.name} className="w-full h-full object-cover" /> : staff.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#2D1F23] truncate">{staff.name}</p>
                        <p className="text-[11px] text-[#756366] truncate">{staff.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />Active
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-[#2D1F23]">{staff.scannedCount} attendee{staff.scannedCount === 1 ? '' : 's'}</td>
                  <td className="py-3.5 px-4 text-[#756366]">{new Date(staff.assignedAt).toLocaleDateString()}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button type="button" onClick={() => onResendInvite(staff.scannerUserId)} disabled={resendingId === staff.scannerUserId} className="px-2.5 py-1 text-[11px] font-bold text-[#63474D] hover:bg-[#FAF7F5] border border-[#E8DDD7] rounded-lg transition cursor-pointer" title="Resend invitation email">
                        {resendingId === staff.scannerUserId ? 'Resending...' : 'Resend Invite'}
                      </button>
                      <button type="button" onClick={() => onRemoveScanner(staff.scannerUserId)} disabled={removingId === staff.scannerUserId} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition cursor-pointer" title="Revoke scanner access">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>

    <Modal isOpen={isDisableModalOpen} onClose={() => !isToggling && onCloseDisableModal()} title="Disable Scanner Functionality?">
      <div className="space-y-4">
        <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-900 text-xs">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="space-y-1 leading-relaxed">
            <p className="font-bold">Important Security & Access Notice:</p>
            <p>Disabling scanners will <strong>immediately revoke gate scanning access</strong> for all {scanners.length} assigned staff members.</p>
            <p>If you enable scanners again later, you will start with a <strong>fresh, clean list</strong> and must re-assign staff members explicitly.</p>
            <p className="text-amber-800/80 pt-1">Existing attendee registrations and attendance check-in records will <strong>NOT</strong> be affected.</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-3 pt-3">
          <Button type="button" variant="outline" onClick={onCloseDisableModal} disabled={isToggling} className="text-xs font-bold">Cancel</Button>
          <Button type="button" onClick={onConfirmDisable} disabled={isToggling} className="bg-red-600 hover:bg-red-700 text-white text-xs font-bold py-2 px-4 rounded-xl">
            {isToggling ? 'Deactivating...' : 'Confirm & Disable Scanners'}
          </Button>
        </div>
      </div>
    </Modal>
  </>
);
