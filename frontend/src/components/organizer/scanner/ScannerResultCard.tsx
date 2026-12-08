import React from 'react';
import { AlertTriangle, Award, CheckCircle2, Clock, HelpCircle, QrCode, RefreshCw, RotateCcw, ShieldCheck, Sparkles, XCircle } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { VerifiedScannerResult } from './scannerTypes';

interface ScannerResultCardProps {
  errorNotice: string | null;
  successNotice: string | null;
  verifiedResult: VerifiedScannerResult | null;
  isCheckingIn: boolean;
  isUndoing: boolean;
  onConfirmCheckIn: () => void;
  onOpenVoidModal: () => void;
  onResetForNext: () => void;
}

export const ScannerResultCard: React.FC<ScannerResultCardProps> = ({
  errorNotice, successNotice, verifiedResult, isCheckingIn, isUndoing,
  onConfirmCheckIn, onOpenVoidModal, onResetForNext,
}) => (
  <div className="lg:col-span-6 flex flex-col gap-4">
    {errorNotice && (
      <div className="bg-red-50 border-2 border-red-200 p-4 rounded-2xl flex items-start gap-3 text-red-800 animate-fade-in">
        <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <div className="text-sm"><div className="font-bold">Scan Rejection</div><div>{errorNotice}</div></div>
      </div>
    )}
    {successNotice && (
      <div className="bg-emerald-50 border-2 border-emerald-200 p-4 rounded-2xl flex items-start gap-3 text-emerald-800 animate-fade-in">
        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        <div className="text-sm"><div className="font-bold">Check-In Successful</div><div>{successNotice}</div></div>
      </div>
    )}

    {verifiedResult ? (
      <div className="bg-white rounded-2xl border-2 border-[#E8DDD7] shadow-lg overflow-hidden transition-all animate-fade-in">
        <div className={`px-6 py-4 flex items-center justify-between text-white ${verifiedResult.isExpired || verifiedResult.isCancelled ? 'bg-[#B91C1C]' : verifiedResult.ticket.status === 'CHECKED_IN' ? 'bg-amber-600' : 'bg-emerald-700'}`}>
          <div className="flex items-center gap-2 font-bold text-sm sm:text-base">
            {verifiedResult.isExpired ? <><AlertTriangle className="w-5 h-5" /><span>EXPIRED TICKET</span></>
              : verifiedResult.isCancelled ? <><XCircle className="w-5 h-5" /><span>CANCELLED TICKET</span></>
                : verifiedResult.ticket.status === 'CHECKED_IN' ? <><CheckCircle2 className="w-5 h-5" /><span>ALREADY CHECKED IN</span></>
                  : <><Sparkles className="w-5 h-5" /><span>VALID PASS • READY TO CHECK IN</span></>}
          </div>
          <span className="text-xs font-mono bg-black/20 px-2.5 py-1 rounded-lg">{verifiedResult.ticket.ticketCode}</span>
        </div>

        <div className="px-6 py-3.5 bg-white border-b border-[#E8DDD7] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {verifiedResult.ticket.status === 'CHECKED_IN' ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 bg-emerald-100 px-3 py-1.5 rounded-full border border-emerald-300"><CheckCircle2 className="w-4 h-4 text-emerald-600" />Attended • Verified</span>
            ) : verifiedResult.canCheckIn ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#631A86] bg-[#631A86]/10 px-3 py-1.5 rounded-full border border-[#631A86]/20"><Sparkles className="w-3.5 h-3.5" />Ready for Organizer Check-In</span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-red-800 bg-red-100 px-3 py-1.5 rounded-full"><AlertTriangle className="w-3.5 h-3.5" />Cannot Check In</span>
            )}
          </div>
          {verifiedResult.canCheckIn && (
            <Button onClick={onConfirmCheckIn} disabled={isCheckingIn} size="md" className="bg-[#2A7B5F] hover:bg-[#20634c] text-white font-bold px-5 py-2.5 shadow-sm shrink-0 cursor-pointer">
              {isCheckingIn ? <><RefreshCw className="w-4 h-4 mr-1.5 animate-spin" />Verifying...</> : <><CheckCircle2 className="w-4 h-4 mr-1.5" />Mark as Attended</>}
            </Button>
          )}
          {verifiedResult.canUndo && (
            <Button variant="outline" size="sm" onClick={onOpenVoidModal} disabled={isUndoing} className="text-amber-800 border-amber-300 hover:bg-amber-100 font-bold">
              <RotateCcw className="w-3.5 h-3.5 mr-1" />Soft-Void
            </Button>
          )}
        </div>

        <div className="p-6 border-b border-[#E8DDD7] bg-[#FAF7F5]">
          <div className="flex items-center gap-4">
            {verifiedResult.attendee.avatarUrl ? (
              <img src={verifiedResult.attendee.avatarUrl} alt={verifiedResult.attendee.name} className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-xs" />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-[#631A86] text-white font-serif font-bold text-xl flex items-center justify-center shadow-xs">{verifiedResult.attendee.name.charAt(0)}</div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl font-bold font-serif text-[#2D1F23] truncate">{verifiedResult.attendee.name}</h3>
              <p className="text-xs sm:text-sm text-[#756366] truncate">{verifiedResult.attendee.email}</p>
              {verifiedResult.attendee.organization && <p className="text-xs text-[#A2666F] font-semibold mt-0.5">{verifiedResult.attendee.organization}</p>}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-[#E8DDD7] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#756366]">Registered on <strong className="text-[#2D1F23]">{new Date(verifiedResult.attendee.registrationDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</strong></span>
            {verifiedResult.hasAttendedBadge
              ? <span className="inline-flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full"><Award className="w-3.5 h-3.5" />Attended Badge Awarded</span>
              : <span className="text-gray-500 italic">Badge unlocks on check-in</span>}
          </div>
        </div>

        {Object.keys(verifiedResult.attendee.answers || {}).length > 0 && (
          <div className="p-6 border-b border-[#E8DDD7] bg-white">
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#756366] mb-3 flex items-center gap-1.5"><HelpCircle className="w-3.5 h-3.5 text-[#A2666F]" />Registration Answers</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {Object.entries(verifiedResult.attendee.answers).map(([k, val]) => (
                <div key={k} className="bg-[#FAF7F5] p-2.5 rounded-xl border border-[#E8DDD7] text-xs"><div className="text-[#756366] font-medium">{k}</div><div className="text-[#2D1F23] font-bold mt-0.5">{String(val || 'N/A')}</div></div>
              ))}
            </div>
          </div>
        )}

        {verifiedResult.ticket.status === 'CHECKED_IN' && (
          <div className="p-4 bg-amber-50 border-b border-amber-200 text-amber-900 text-xs">
            <div className="font-bold flex items-center gap-1.5"><Clock className="w-4 h-4 text-amber-600" />Verified at {verifiedResult.checkIn?.approvedAt ? new Date(verifiedResult.checkIn.approvedAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' EAT' : 'Earlier Today'}</div>
            <p className="mt-1 text-amber-800">This ticket has already been used for entry. If this was a mistake, you can soft-void this check-in below.</p>
          </div>
        )}

        <div className="p-6 bg-[#FAF7F5] flex flex-col sm:flex-row items-center gap-3">
          {verifiedResult.canCheckIn && (
            <Button onClick={onConfirmCheckIn} disabled={isCheckingIn} size="lg" className="w-full sm:flex-1 bg-[#2A7B5F] hover:bg-[#20634c] text-white font-bold text-base py-3 shadow-md">
              {isCheckingIn ? <><RefreshCw className="w-5 h-5 mr-2 animate-spin" />Recording Check-In...</> : <><CheckCircle2 className="w-5 h-5 mr-2" />Check In Attendee</>}
            </Button>
          )}
          {verifiedResult.canUndo && (
            <Button variant="outline" onClick={onOpenVoidModal} disabled={isUndoing} className="w-full sm:w-auto text-amber-800 border-amber-300 hover:bg-amber-100 font-bold"><RotateCcw className="w-4 h-4 mr-2" />Soft-Void</Button>
          )}
          <Button variant="outline" onClick={onResetForNext} className="w-full sm:w-auto text-[#756366]">Scan Next</Button>
        </div>
      </div>
    ) : (
      <div className="bg-white p-10 rounded-2xl border-2 border-dashed border-[#E8DDD7] text-center flex flex-col items-center justify-center min-h-[360px]">
        <div className="w-16 h-16 rounded-2xl bg-[#FAF7F5] border border-[#E8DDD7] flex items-center justify-center text-[#A2666F] mb-4"><QrCode className="w-8 h-8" /></div>
        <h3 className="text-lg font-serif font-bold text-[#2D1F23]">Ready to Verify Tickets</h3>
        <p className="text-xs text-[#756366] max-w-sm mt-1 mb-4">Scan attendee QR code with your camera, paste the signed token, or search by name to view verification details and grant verified attendance badges.</p>
        <div className="inline-flex items-center gap-1.5 text-xs text-[#631A86] font-semibold bg-[#FAF7F5] px-3 py-1.5 rounded-full border border-[#E8DDD7]"><ShieldCheck className="w-4 h-4" />End-of-day automatic token expiry enforced</div>
      </div>
    )}
  </div>
);
