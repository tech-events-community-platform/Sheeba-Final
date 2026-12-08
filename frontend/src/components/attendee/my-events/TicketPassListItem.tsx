import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, ExternalLink, Printer, ShieldCheck, X } from 'lucide-react';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';
import type { Ticket } from '../../../types/ticket';
import { isEventPassed } from '../../../utils/date';
import { TicketPassQrColumn } from './TicketPassQrColumn';

interface TicketPassListItemProps {
  ticket: Ticket;
  isHighlighted: boolean;
  onSelectTicket: (ticket: Ticket) => void;
  onPrint: (ticketId: string) => void;
}

export const TicketPassListItem: React.FC<TicketPassListItemProps> = ({
  ticket,
  isHighlighted,
  onSelectTicket,
  onPrint,
}) => {
  const isPassed = Boolean(
    ticket.isExpired ||
      isEventPassed((ticket as any).rawEventDate || ticket.eventDate || ticket.expiresAt)
  );
  const isAttended = ticket.status === 'Checked in' || ticket.status === 'Used';
  const isPending = Boolean(
    ticket.isPending || ticket.approvalStatus === 'pending' || ticket.status === 'Pending Approval'
  );
  const isRejected = Boolean(ticket.approvalStatus === 'rejected' || ticket.status === 'Rejected');

  return (
    <div
      id={`ticket-card-${ticket.id}`}
      className={`bg-white rounded-3xl border transition-all duration-300 overflow-hidden shadow-xs ${
        isHighlighted
          ? 'border-[#63474D] ring-2 ring-[#63474D]/20 shadow-md'
          : 'border-[#E8DDD7] hover:border-[#63474D]/50'
      }`}
    >
      <div className="bg-[#63474D] text-white px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <img src="/logo.webp" alt="Sheeba Logo" className="h-7 sm:h-8 w-auto object-contain shrink-0" />
          <span className="font-serif font-bold text-sm tracking-wider text-white">
            SHEEBA<span className="text-[#FFA686]">.</span> PASS
          </span>
          <span className="text-[11px] text-[#E8DDD7] font-mono ml-2 border-l border-white/20 pl-2">
            {ticket.id}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {isPending ? (
            <Badge variant="warning" icon={<Clock className="w-3 h-3 text-amber-700" />}>Pending Review</Badge>
          ) : isRejected ? (
            <Badge variant="error" icon={<X className="w-3 h-3 text-red-600" />}>Declined</Badge>
          ) : isAttended ? (
            <Badge variant="success" icon={<ShieldCheck className="w-3 h-3" />}>Attended • Badge Earned</Badge>
          ) : isPassed ? (
            <Badge variant="secondary" icon={<Clock className="w-3 h-3 text-[#756366]" />}>Pass Expired • Event Concluded</Badge>
          ) : (
            <Badge variant="success" icon={<ShieldCheck className="w-3 h-3" />}>
              {ticket.status === 'Valid' ? 'Valid for Entry' : ticket.status}
            </Badge>
          )}
        </div>
      </div>

      <div className="p-6 flex flex-col md:flex-row items-center md:items-stretch gap-6">
        <TicketPassQrColumn
          ticket={ticket}
          isPending={isPending}
          isRejected={isRejected}
          isAttended={isAttended}
          isPassed={isPassed}
          onSelectTicket={onSelectTicket}
        />

        <div className="flex-1 flex flex-col justify-between space-y-4 text-left w-full">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-[#AA767C]">
                {ticket.eventType} ENTRANCE PASS
              </span>
              <span className="text-xs font-bold text-[#63474D]">
                {ticket.isPaid ? `${ticket.ticketPrice} ${ticket.currency}` : 'FREE PASS'}
              </span>
            </div>

            <h2 className="font-serif text-xl font-bold text-[#2D1F23] leading-snug">{ticket.eventTitle}</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#2D1F23] pt-1">
              <div className="flex items-start gap-2">
                <img src="/calendar.webp" alt="Calendar" className="w-4 h-4 object-contain mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">{ticket.eventDate}</p>
                  <p className="text-[#756366] text-[11px]">{ticket.eventTime}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <img src="/location.webp" alt="Location" className="w-4 h-4 object-contain mt-0.5 shrink-0" />
                <div>
                  <p className="font-semibold">{ticket.eventLocation}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-3 bg-[#FAF7F5] rounded-xl border border-[#E8DDD7] text-xs flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[10px] text-[#756366] uppercase font-bold block">Attendee Name</span>
              <span className="font-bold text-[#2D1F23]">{ticket.attendeeName}</span>
            </div>
            <div>
              <span className="text-[10px] text-[#756366] uppercase font-bold block">Email</span>
              <span className="text-[#756366] text-[11px]">{ticket.attendeeEmail}</span>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E8DDD7] flex flex-wrap items-center justify-between gap-3 no-print">
            <div className="flex items-center gap-1.5 text-xs font-semibold">
              {isPending ? (
                <div className="flex items-center gap-1.5 text-amber-700">
                  <Clock className="w-4 h-4 text-amber-600" />
                  <span>Awaiting organizer review. You will receive an email upon status change.</span>
                </div>
              ) : isRejected ? (
                <div className="flex items-center gap-1.5 text-red-600">
                  <X className="w-4 h-4 text-red-600" />
                  <span>Application was declined by the organizer.</span>
                </div>
              ) : isAttended ? (
                <div className="flex items-center gap-1.5 text-[#2A7B5F]">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Attendance verified at event door</span>
                </div>
              ) : isPassed ? (
                <div className="flex items-center gap-1.5 text-[#756366]">
                  <Clock className="w-4 h-4 text-[#756366]" />
                  <span>Event concluded. Pass expired at 11:59 PM EAT.</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[#2A7B5F]">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Present live QR at the door for badge accreditation</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Link to={`/app/ticket/${ticket.eventId}`}>
                <Button type="button" variant="outline" size="sm" icon={<ExternalLink className="w-3.5 h-3.5" />}>
                  Ticket Card View
                </Button>
              </Link>
              {!isPending && !isRejected && (
                <Button type="button" variant="accent" size="sm" onClick={() => onPrint(ticket.id)} icon={<Printer className="w-3.5 h-3.5" />}>
                  Print / Save Pass
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
