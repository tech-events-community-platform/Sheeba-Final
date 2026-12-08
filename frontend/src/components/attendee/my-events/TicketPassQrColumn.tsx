import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Clock, ShieldCheck, Sparkles, X } from 'lucide-react';
import type { Ticket } from '../../../types/ticket';

interface Props {
  ticket: Ticket;
  isPending: boolean;
  isRejected: boolean;
  isAttended: boolean;
  isPassed: boolean;
  onSelectTicket: (ticket: Ticket) => void;
}

export const TicketPassQrColumn: React.FC<Props> = ({
  ticket,
  isPending,
  isRejected,
  isAttended,
  isPassed,
  onSelectTicket,
}) => {
  if (isPending) {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-amber-50/60 rounded-2xl border border-amber-200 shrink-0 text-center w-full md:w-56">
        <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mb-3">
          <Clock className="w-8 h-8 text-amber-600 animate-pulse" />
        </div>
        <span className="text-xs font-bold text-amber-900 mb-1">Application Pending</span>
        <p className="text-[11px] text-amber-700 leading-relaxed max-w-[170px]">
          Organizer review in progress. Your entry pass and QR code will appear here once approved.
        </p>
      </div>
    );
  }

  if (isRejected) {
    return (
      <div className="flex flex-col items-center justify-center p-6 bg-red-50/60 rounded-2xl border border-red-200 shrink-0 text-center w-full md:w-56">
        <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-3">
          <X className="w-8 h-8 text-red-600" />
        </div>
        <span className="text-xs font-bold text-red-900 mb-1">Application Declined</span>
        <p className="text-[11px] text-red-700 leading-relaxed max-w-[170px]">
          This registration was not approved by the event organizer.
        </p>
      </div>
    );
  }

  return (
    <div
      onClick={() => onSelectTicket(ticket)}
      title="Click QR Code to view Attendee Information Box"
      className="flex flex-col items-center justify-center p-4 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] shrink-0 text-center w-full md:w-auto cursor-pointer hover:border-[#63474D] hover:shadow-md transition-all group"
    >
      <div className="bg-white p-3 rounded-xl border border-[#E8DDD7] shadow-2xs group-hover:scale-105 transition-transform relative">
        <QRCodeSVG
          value={ticket.attendeeName || 'Attendee'}
          size={160}
          bgColor="#ffffff"
          fgColor="#2D1F23"
          level="M"
          includeMargin={false}
          className={isPassed && !isAttended ? 'opacity-30 grayscale' : ''}
        />
        {isPassed && !isAttended && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-2 text-center bg-white/70 backdrop-blur-[1px] rounded-xl">
            <span className="text-[10px] font-bold text-[#8C2838] bg-[#8C2838]/10 px-2 py-0.5 rounded-full border border-[#8C2838]/20 shadow-xs">
              Pass Expired
            </span>
          </div>
        )}
      </div>
      <div className="mt-2.5 text-center w-full max-w-[180px]">
        <span className="text-[10px] font-bold text-[#63474D] bg-[#63474D]/10 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 group-hover:bg-[#63474D] group-hover:text-white transition-colors">
          <Sparkles className="w-3 h-3 text-[#FFA686]" />
          Click QR for Info
        </span>
        <p className="text-xs font-bold text-[#2D1F23] truncate mt-1">{ticket.attendeeName}</p>
        <p className="text-[11px] font-mono font-bold text-[#63474D]">{ticket.ticketCode || 'SHB-PASS'}</p>
        {isAttended ? (
          <span className="text-[10px] font-bold text-[#2A7B5F] mt-1 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#2A7B5F]" />
            <span>Attended &amp; Verified</span>
          </span>
        ) : isPassed ? (
          <span className="text-[10px] font-bold text-[#756366] mt-1 flex items-center justify-center gap-1">
            <Clock className="w-3 h-3 text-[#756366]" />
            <span>Expired at End of Day</span>
          </span>
        ) : (
          <span className="text-[10px] font-bold text-[#2A7B5F] mt-1 flex items-center justify-center gap-1">
            <Sparkles className="w-3 h-3 text-[#2A7B5F]" />
            <span>Scan to Verify Attendee</span>
          </span>
        )}
      </div>
    </div>
  );
};
