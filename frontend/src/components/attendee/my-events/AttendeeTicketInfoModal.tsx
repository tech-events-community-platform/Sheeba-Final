import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShieldCheck, X } from 'lucide-react';
import { Button } from '../../ui/Button';
import type { Ticket } from '../../../types/ticket';

interface AttendeeTicketInfoModalProps {
  ticket: Ticket | null;
  onClose: () => void;
}

export const AttendeeTicketInfoModal: React.FC<AttendeeTicketInfoModalProps> = ({
  ticket,
  onClose,
}) => {
  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div
        className="bg-white rounded-3xl max-w-md w-full border border-[#E8DDD7] shadow-2xl overflow-hidden relative animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-gradient-to-br from-[#63474D] to-[#43272D] text-white p-6 text-center relative overflow-hidden">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-full transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center justify-center gap-2 mb-3">
            <img
              src="/logo.webp"
              alt="Sheeba Logo"
              className="h-7 w-auto object-contain drop-shadow-xs"
            />
            <span className="font-serif font-bold text-sm tracking-wider text-white">
              SHEEBA<span className="text-[#FFA686]">.</span> ATTENDEE PASS
            </span>
          </div>

          <div className="w-20 h-20 rounded-full bg-white/20 border-2 border-white/60 mx-auto flex items-center justify-center font-serif text-3xl font-bold text-white shadow-inner mb-2">
            {ticket.attendeeName ? ticket.attendeeName.charAt(0).toUpperCase() : 'A'}
          </div>

          <h3 className="font-serif text-2xl font-bold text-white leading-tight">
            {ticket.attendeeName}
          </h3>
          <p className="text-xs text-[#FFA686] font-medium mt-0.5">{ticket.attendeeEmail}</p>
        </div>

        <div className="p-6 space-y-4 bg-[#FAF7F5]">
          <div className="p-4 bg-white rounded-2xl border border-[#E8DDD7] space-y-3 shadow-2xs">
            <div className="flex items-center justify-between text-xs pb-2 border-b border-[#E8DDD7]">
              <span className="text-[10px] uppercase font-bold text-[#756366]">Pass Code</span>
              <span className="font-mono font-bold text-[#63474D] bg-[#FAF7F5] px-2.5 py-0.5 rounded-md border border-[#E8DDD7]">
                {ticket.ticketCode || ticket.id}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] uppercase font-bold text-[#756366]">Status</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 px-3 py-1 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                {ticket.status}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] uppercase font-bold text-[#756366]">Event</span>
              <span className="font-bold text-[#2D1F23] truncate max-w-[210px]">
                {ticket.eventTitle}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] uppercase font-bold text-[#756366]">Date &amp; Time</span>
              <span className="text-[#2D1F23] font-medium">
                {ticket.eventDate} • {ticket.eventTime}
              </span>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="text-[10px] uppercase font-bold text-[#756366]">Location</span>
              <span className="text-[#756366] truncate max-w-[210px]">
                {ticket.eventLocation}
              </span>
            </div>
          </div>

          <div className="pt-2 space-y-2.5">
            <Link
              to={`/profile/${ticket.attendeeId}`}
              className="block w-full"
              onClick={onClose}
            >
              <Button
                variant="outline"
                fullWidth
                className="border-[#63474D] text-[#63474D] hover:bg-[#63474D]/10 font-bold py-2.5 text-sm"
                icon={<ExternalLink className="w-4 h-4" />}
              >
                View Attendee Profile
              </Button>
            </Link>

            <Button
              variant="outline"
              fullWidth
              onClick={onClose}
              className="border-gray-300 text-gray-700 hover:bg-black/5 text-xs py-2"
            >
              Close
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
