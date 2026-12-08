import React from 'react';
import { AlertCircle, CheckCircle2, QrCode } from 'lucide-react';
import { useEventScanners } from './scanners/useEventScanners';
import { AssignScannersCard } from './scanners/AssignScannersCard';
import { ScannersStaffTable } from './scanners/ScannersStaffTable';

interface EventScannersTabProps {
  eventId: string;
  eventTitle: string;
  initialRequiresScanners?: boolean;
  onScannersToggled?: (enabled: boolean) => void;
}

export const EventScannersTab: React.FC<EventScannersTabProps> = ({
  eventId, eventTitle: _eventTitle, initialRequiresScanners = false, onScannersToggled,
}) => {
  const s = useEventScanners(eventId, initialRequiresScanners, onScannersToggled);

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-[#FAF7F5] border border-[#E8DDD7] rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif font-bold text-xl text-[#2D1F23] flex items-center gap-2.5">
              <QrCode className="w-5 h-5 text-[#63474D]" />Do you need event scanners?
            </h2>
            <p className="text-xs text-[#756366] max-w-xl leading-relaxed">
              Enable this option if you want to assign people to manage QR code scanning and attendee check-in at your event.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer shrink-0 self-start sm:self-center">
            <input type="checkbox" checked={s.requiresScanners} onChange={s.handleToggleClick} disabled={s.isToggling} className="sr-only peer" />
            <div className="w-12 h-7 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#63474D]" />
          </label>
        </div>

        <div className="pt-4 border-t border-[#E8DDD7]/70 flex items-center justify-between text-xs text-[#756366]">
          <span>
            Status: <strong className={s.requiresScanners ? 'text-emerald-700' : 'text-gray-500'}>{s.requiresScanners ? 'Active (Scanners Allowed)' : 'Disabled (Only Organizer Can Scan)'}</strong>
          </span>
          {s.requiresScanners && <span className="font-bold text-[#63474D]">{s.scanners.length} assigned gatekeeper{s.scanners.length === 1 ? '' : 's'}</span>}
        </div>
      </div>

      {s.actionSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2.5 text-xs animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="flex-1 font-semibold">{s.actionSuccessMsg}</span>
          <button type="button" onClick={() => s.setActionSuccessMsg(null)} className="text-emerald-600 hover:text-emerald-900 cursor-pointer font-bold text-sm">✕</button>
        </div>
      )}

      {s.assignError && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-2.5 text-xs animate-fade-in">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span className="flex-1">{s.assignError}</span>
          <button type="button" onClick={() => s.setAssignError(null)} className="text-red-500 hover:text-red-800 cursor-pointer font-bold text-sm">✕</button>
        </div>
      )}

      {s.requiresScanners ? (
        <div className="space-y-8 animate-fade-in">
          <AssignScannersCard
            newEmails={s.newEmails} isAssigning={s.isAssigning} onAddEmailRow={s.handleAddEmailRow}
            onUpdateEmail={s.handleUpdateEmail} onRemoveEmailRow={s.handleRemoveEmailRow} onSubmit={s.handleAssignScanners}
          />
          <ScannersStaffTable
            scanners={s.scanners} loading={s.loading} resendingId={s.resendingId} removingId={s.removingId}
            onRefresh={s.loadScanners} onResendInvite={s.handleResendInvite} onRemoveScanner={s.handleRemoveScanner}
            isDisableModalOpen={s.isDisableModalOpen} isToggling={s.isToggling}
            onCloseDisableModal={() => s.setIsDisableModalOpen(false)} onConfirmDisable={() => s.executeToggle(false)}
          />
        </div>
      ) : (
        <div className="p-8 text-center bg-[#FAF7F5] rounded-3xl border border-[#E8DDD7] space-y-3">
          <QrCode className="w-10 h-10 text-[#AA767C] mx-auto opacity-70" />
          <h3 className="font-serif font-bold text-base text-[#2D1F23]">Event Scanners are Currently Disabled</h3>
          <p className="text-xs text-[#756366] max-w-md mx-auto leading-relaxed">
            Only you (the event organizer) can verify attendee passes. Turn on the toggle above whenever you want to delegate gate check-ins to volunteers or staff members.
          </p>
        </div>
      )}
    </div>
  );
};
