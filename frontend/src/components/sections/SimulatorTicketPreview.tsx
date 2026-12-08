import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, MapPin, ShieldCheck } from 'lucide-react';

interface Props {
  eventName: string;
  eventDate: string;
  eventVenue: string;
  attendeeName: string;
  jobTitle: string;
  passCode: string;
  qrTokenPayload: string;
}

export const SimulatorTicketPreview: React.FC<Props> = ({
  eventName,
  eventDate,
  eventVenue,
  attendeeName,
  jobTitle,
  passCode,
  qrTokenPayload,
}) => (
  <div className="lg:col-span-4 flex justify-center w-full">
    <div className="w-full max-w-[290px] bg-white rounded-2xl shadow-lg border border-[#AA767C]/25 overflow-hidden transition-all duration-300">
      <div className="bg-[#63474D] text-white px-4 py-3.5 text-center">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <img
              src="/logo.webp"
              alt="Sheeba Logo"
              className="h-6 w-auto object-contain shrink-0 drop-shadow-xs"
            />
            <span className="font-serif font-bold text-sm tracking-wider text-white">
              SHEEBA<span className="text-[#FFA686]">.</span>
            </span>
          </div>

          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 flex items-center gap-1 shadow-xs">
            <ShieldCheck className="w-3 h-3 text-emerald-700" />
            <span>VALID</span>
          </span>
        </div>

        <h3 className="font-serif text-sm font-bold text-white leading-snug">{eventName}</h3>
        <p className="text-[9px] text-[#E8DDD7] font-mono tracking-wider mt-0.5">
          OFFICIAL DIGITAL PASS
        </p>
      </div>

      <div className="p-4 space-y-3.5">
        <div className="flex items-start justify-between gap-2 text-xs">
          <div className="min-w-0 flex-1">
            <span className="text-[9px] uppercase tracking-wider font-bold text-[#756366] block">ATTENDEE</span>
            <p className="font-bold text-[#2D1F23] text-xs truncate">{attendeeName || 'Sara Tesfaye'}</p>
            <p className="text-[10px] text-[#756366] truncate">{jobTitle || 'Founder & Lead Organizer'}</p>
          </div>

          <div className="text-right shrink-0">
            <span className="text-[9px] uppercase tracking-wider font-bold text-[#756366] block">PASS NO.</span>
            <span className="font-mono font-bold text-[10px] text-[#2D1F23] bg-stone-100 px-1.5 py-0.5 rounded border border-gray-200">
              {passCode}
            </span>
          </div>
        </div>

        <div className="space-y-1.5 pt-2 border-t border-gray-100 text-[11px] text-[#2D1F23]">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#63474D] shrink-0" />
            <span className="truncate">{eventDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#63474D] shrink-0" />
            <span className="truncate">{eventVenue}</span>
          </div>
        </div>

        <div className="relative py-1 flex items-center justify-center">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full w-3 h-6 bg-[#fcfafc] rounded-r-full border-r border-[#AA767C]/30" />
          <div className="w-full border-t border-dashed border-gray-300" />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full w-3 h-6 bg-[#fcfafc] rounded-l-full border-l border-[#AA767C]/30" />
        </div>

        <div className="text-center space-y-2">
          <div className="p-2.5 rounded-xl border border-gray-200 bg-[#FAF7F5] inline-block shadow-inner">
            <QRCodeSVG
              value={qrTokenPayload}
              size={88}
              bgColor="#FAF7F5"
              fgColor="#63474D"
              level="M"
              includeMargin={false}
            />
          </div>
          <p className="text-[10px] text-[#756366] font-medium">Signed QR entrance pass</p>
        </div>
      </div>
    </div>
  </div>
);
