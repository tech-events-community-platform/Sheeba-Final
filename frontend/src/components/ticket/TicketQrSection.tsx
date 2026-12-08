import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Clock, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Ticket } from '../../types/ticket';

interface Props {
  ticket: Ticket;
  isAttended: boolean;
  isPassed: boolean;
  isPending: boolean;
  isRejected: boolean;
  qrValue: string;
  onOpenModal: () => void;
}

export const TicketQrSection: React.FC<Props> = ({
  ticket,
  isAttended,
  isPassed,
  isPending,
  isRejected,
  qrValue,
  onOpenModal,
}) => (
  <div className="text-center space-y-3 pt-2">
    {isPending ? (
      <div className="bg-[#FAF7F5] p-6 rounded-2xl border-2 border-dashed border-amber-300 inline-block w-full max-w-[280px]">
        <div className="flex flex-col items-center justify-center space-y-3 py-4 text-center">
          <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
            <Clock className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-amber-950">Application Pending Review</p>
            <p className="text-[11px] text-amber-800 mt-1 leading-relaxed">
              The organizer will review your registration responses. Your dynamic QR pass will be issued once approved.
            </p>
          </div>
          <span className="text-[10px] uppercase font-bold text-amber-700 bg-amber-100/80 px-2.5 py-0.5 rounded-full">
            Awaiting Organizer Action
          </span>
        </div>
      </div>
    ) : isRejected ? (
      <div className="bg-[#FAF7F5] p-6 rounded-2xl border-2 border-dashed border-red-300 inline-block w-full max-w-[280px]">
        <div className="flex flex-col items-center justify-center space-y-3 py-4 text-center">
          <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center text-red-700">
            <X className="w-7 h-7" />
          </div>
          <div>
            <p className="text-xs font-bold text-red-950">Application Not Approved</p>
            <p className="text-[11px] text-red-800 mt-1 leading-relaxed">
              This registration was not approved by the event organizer. No digital entry pass is available.
            </p>
          </div>
        </div>
      </div>
    ) : (
      <div
        onClick={onOpenModal}
        title="Click QR Code to view Attendee Information"
        className="bg-[#FAF7F5] p-5 rounded-2xl border-2 border-[#D6A184]/50 inline-block shadow-inner w-full max-w-[280px] cursor-pointer hover:border-[#63474D] hover:shadow-md transition-all group"
      >
        <div className="relative inline-block">
          <div className={`bg-white p-3 rounded-xl border border-[#E8DDD7] inline-block shadow-xs group-hover:scale-105 transition-transform ${isPassed && !isAttended ? 'opacity-35 grayscale' : ''}`}>
            <QRCodeSVG
              value={qrValue}
              size={190}
              bgColor="#ffffff"
              fgColor="#63474D"
              level="M"
              includeMargin={false}
            />
          </div>
          {isPassed && !isAttended && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="bg-[#2D1F23]/90 text-white font-mono text-xs font-bold px-3 py-1.5 rounded-lg shadow-lg tracking-wider uppercase border border-white/20">
                Pass Expired
              </span>
              <span className="text-[10px] text-white/90 font-semibold mt-1 bg-black/60 px-2 py-0.5 rounded">
                Event Concluded
              </span>
            </div>
          )}
          {isAttended && (
            <div className="absolute top-2 right-2 pointer-events-none">
              <span className="bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Verified
              </span>
            </div>
          )}
        </div>

        <div className="mt-2.5 text-center">
          <span className="text-[11px] font-bold text-[#63474D] bg-[#63474D]/10 px-3 py-1 rounded-full inline-flex items-center gap-1.5 group-hover:bg-[#63474D] group-hover:text-white transition-colors">
            <Sparkles className="w-3.5 h-3.5 text-[#FFA686]" />
            Click QR for Attendee Box
          </span>
        </div>

        <div className="mt-3 pt-3 border-t border-[#E8DDD7] text-left space-y-1.5 bg-white p-3 rounded-xl border border-[#E8DDD7]/70">
          <div>
            <span className="text-[10px] uppercase font-bold text-[#756366] block">Attendee Name</span>
            <span className="font-bold text-xs text-[#2D1F23] block">{ticket.attendeeName || 'Registered Attendee'}</span>
          </div>
          {ticket.attendeeEmail && (
            <div>
              <span className="text-[10px] uppercase font-bold text-[#756366] block">Email</span>
              <span className="text-[#63474D] font-medium text-xs block truncate">{ticket.attendeeEmail}</span>
            </div>
          )}
          <div className="flex items-center justify-between pt-1 border-t border-[#FAF7F5]">
            <div>
              <span className="text-[9px] uppercase font-bold text-[#756366] block">Pass Code</span>
              <span className="font-mono font-bold text-[#63474D] text-xs">{ticket.ticketCode || 'SHB-PASS'}</span>
            </div>
            {isAttended ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Attended
              </span>
            ) : isPassed ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-stone-600 bg-stone-100 px-2 py-0.5 rounded-full border border-stone-300">
                <Clock className="w-3 h-3 text-stone-500" />
                Expired
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Verified Pass
              </span>
            )}
          </div>
        </div>
      </div>
    )}

    {isAttended ? (
      <div className="flex items-center justify-center gap-1.5 text-xs text-emerald-800 font-semibold bg-emerald-50 py-2 px-4 rounded-xl border border-emerald-200">
        <img src="/tick.webp" alt="Attended" className="w-4 h-4 object-contain shrink-0" />
        <span>Attendance confirmed at event door. Official credential awarded.</span>
      </div>
    ) : isPassed ? (
      <div className="flex items-center justify-center gap-1.5 text-xs text-stone-700 font-medium bg-stone-100 py-2 px-4 rounded-xl border border-stone-300">
        <Clock className="w-4 h-4 text-stone-500 shrink-0" />
        <span>Pass expired at the end of event day ({ticket.eventDate}). No longer valid for entry.</span>
      </div>
    ) : isPending ? (
      <div className="flex items-center justify-center gap-1.5 text-xs text-amber-800 font-semibold bg-amber-50 py-2 px-4 rounded-xl border border-amber-200">
        <Clock className="w-4 h-4 text-amber-600 shrink-0" />
        <span>Awaiting organizer review and pass generation</span>
      </div>
    ) : isRejected ? (
      <div className="flex items-center justify-center gap-1.5 text-xs text-red-800 font-semibold bg-red-50 py-2 px-4 rounded-xl border border-red-200">
        <X className="w-4 h-4 text-red-600 shrink-0" />
        <span>Application was declined by organizer</span>
      </div>
    ) : (
      <div className="flex items-center justify-center gap-1.5 text-xs text-[#2A7B5F] font-semibold bg-[#2A7B5F]/10 py-2 px-4 rounded-xl border border-[#2A7B5F]/20">
        <img src="/tick.webp" alt="Valid" className="w-4 h-4 object-contain shrink-0" />
        <span>Scanning returns attendee name. Click QR for profile box.</span>
      </div>
    )}

    <p className="text-[11px] text-[#756366]">
      {isPassed ? 'Archived digital pass record.' : isPending ? 'Check back once approved by organizer.' : isRejected ? 'Contact organizer for inquiries.' : 'Displays attendee info and validates entry credentials.'}
    </p>
  </div>
);
