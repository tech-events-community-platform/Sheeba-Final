import React from 'react';
import { CheckCircle2, QrCode, RefreshCw, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import { Button } from '../ui/Button';
import type { VerifiedScannerResult } from './scannerUtils';
import { UndoCheckInModal } from './UndoCheckInModal';

interface ScannerInspectionPanelProps {
  successNotice: string | null;
  errorNotice: string | null;
  verifiedResult: VerifiedScannerResult | null;
  isCheckingIn: boolean;
  onCheckIn: () => void;
  isUndoModalOpen: boolean;
  setIsUndoModalOpen: (v: boolean) => void;
  undoReason: string;
  setUndoReason: (v: string) => void;
  isUndoing: boolean;
  onUndoCheckIn: () => void;
}

export const ScannerInspectionPanel: React.FC<ScannerInspectionPanelProps> = ({
  successNotice,
  errorNotice,
  verifiedResult,
  isCheckingIn,
  onCheckIn,
  isUndoModalOpen,
  setIsUndoModalOpen,
  undoReason,
  setUndoReason,
  isUndoing,
  onUndoCheckIn,
}) => (
  <>
    <div className="lg:col-span-5 space-y-4">
      {successNotice && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl flex items-center gap-2.5 text-xs animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="flex-1 font-semibold">{successNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-800 rounded-2xl flex items-center gap-2.5 text-xs animate-fade-in">
          <XCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span className="flex-1">{errorNotice}</span>
        </div>
      )}

      {verifiedResult ? (
        <div className="bg-white border border-[#E8DDD7] rounded-3xl p-6 space-y-5 shadow-xs animate-fade-in">
          <div className="flex items-center justify-between border-b border-[#E8DDD7] pb-4">
            <span className="text-xs font-bold text-[#756366]">Ticket Inspection</span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-bold ${
                verifiedResult.canCheckIn
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : verifiedResult.ticket?.status === 'CHECKED_IN'
                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                  : 'bg-red-100 text-red-800 border border-red-200'
              }`}
            >
              {verifiedResult.canCheckIn
                ? '✓ Valid for Entry'
                : verifiedResult.ticket?.status === 'CHECKED_IN'
                ? '⚠️ Already Checked In'
                : '✕ Invalid / Expired'}
            </span>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-[#63474D] text-white flex items-center justify-center font-bold text-base shrink-0 overflow-hidden">
              {verifiedResult.attendee.avatarUrl ? (
                <img
                  src={verifiedResult.attendee.avatarUrl}
                  alt={verifiedResult.attendee.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                verifiedResult.attendee.name.charAt(0).toUpperCase()
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-serif font-bold text-base text-[#2D1F23] truncate">
                {verifiedResult.attendee.name}
              </h3>
              <p className="text-xs text-[#756366] truncate">{verifiedResult.attendee.email}</p>
              {verifiedResult.attendee.phone && (
                <p className="text-[11px] text-[#756366]">{verifiedResult.attendee.phone}</p>
              )}
            </div>
          </div>

          <div className="bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#756366]">Pass Code:</span>
              <span className="font-mono font-bold text-[#63474D]">
                {verifiedResult.ticket.ticketCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#756366]">Admission:</span>
              <span className="font-bold text-[#2D1F23]">
                {verifiedResult.ticket.isPaid
                  ? `${verifiedResult.ticket.ticketPrice} ETB`
                  : 'Free Admission'}
              </span>
            </div>
            {verifiedResult.checkIn && (
              <div className="flex justify-between pt-1 border-t border-[#E8DDD7]">
                <span className="text-[#756366]">Checked In At:</span>
                <span className="font-semibold text-emerald-800">
                  {new Date(verifiedResult.checkIn.approvedAt).toLocaleTimeString()}
                </span>
              </div>
            )}
          </div>

          {Object.keys(verifiedResult.attendee.answers || {}).length > 0 && (
            <div className="space-y-1.5 pt-1 text-xs">
              <span className="text-[11px] font-bold text-[#756366] uppercase">
                Registration Answers:
              </span>
              <div className="bg-[#FAF7F5] rounded-xl p-3 space-y-1.5 border border-[#E8DDD7]">
                {Object.entries(verifiedResult.attendee.answers).map(([key, val]) => (
                  <div key={key} className="flex justify-between gap-2">
                    <span className="text-[#756366] truncate">{key}:</span>
                    <span className="font-bold text-[#2D1F23] text-right truncate">
                      {String(val)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-2 space-y-2">
            {verifiedResult.canCheckIn && (
              <Button
                type="button"
                onClick={onCheckIn}
                disabled={isCheckingIn}
                className="w-full bg-[#2A7B5F] hover:bg-[#236850] text-white text-xs font-bold py-3 rounded-2xl flex items-center justify-center gap-2 shadow-xs"
              >
                {isCheckingIn ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Confirming Check-In...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Check In Attendee
                  </>
                )}
              </Button>
            )}

            {verifiedResult.canUndo && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsUndoModalOpen(true)}
                className="w-full border-amber-300 text-amber-800 hover:bg-amber-50 text-xs font-bold py-2.5 rounded-2xl flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Undo Check-In
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-[#E8DDD7] rounded-3xl p-8 text-center space-y-3 shadow-xs">
          <QrCode className="w-10 h-10 text-[#AA767C] mx-auto opacity-60" />
          <h3 className="font-serif font-bold text-base text-[#2D1F23]">Ready to Scan Passes</h3>
          <p className="text-xs text-[#756366] leading-relaxed max-w-xs mx-auto">
            Point your camera at an attendee's QR ticket pass or type their ticket code to verify their admission.
          </p>
        </div>
      )}
    </div>

    <UndoCheckInModal
      isOpen={isUndoModalOpen}
      attendeeName={verifiedResult?.attendee.name}
      undoReason={undoReason}
      setUndoReason={setUndoReason}
      isUndoing={isUndoing}
      onClose={() => setIsUndoModalOpen(false)}
      onConfirm={onUndoCheckIn}
    />
  </>
);
