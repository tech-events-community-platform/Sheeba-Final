import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Download, ShieldCheck, X } from 'lucide-react';
import type { Ticket } from '../../types/ticket';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { printTicketPass } from '../../utils/printTicket';
import { isEventPassed } from '../../utils/date';
import { TicketQrSection } from './TicketQrSection';
import { TicketAttendeeModal } from './TicketAttendeeModal';

interface TicketCardProps {
  ticket: Ticket;
  onDownload?: () => void;
}

export const TicketCard: React.FC<TicketCardProps> = ({ ticket, onDownload }) => {
  const [isAttendeeBoxOpen, setIsAttendeeBoxOpen] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [checkInDone, setCheckInDone] = useState(
    ticket.status === 'Checked in' || ticket.status === 'Used'
  );
  const { user } = useAuth();
  const navigate = useNavigate();

  const isPassed = Boolean(ticket.isExpired || isEventPassed((ticket as any).rawEventDate || ticket.eventDate || ticket.expiresAt));
  const isAttended = Boolean(checkInDone || ticket.status === 'Checked in' || ticket.status === 'Used');
  const isPending = Boolean(ticket.isPending || ticket.approvalStatus === 'pending' || ticket.status === 'Pending Approval');
  const isRejected = Boolean(ticket.approvalStatus === 'rejected' || ticket.status === 'Rejected');

  const handlePrint = () => {
    if (onDownload) {
      onDownload();
      return;
    }
    printTicketPass(`ticket-card-${ticket.id}`);
  };

  const handleMarkAttended = async () => {
    setIsCheckingIn(true);
    try {
      await api.checkIn.markAttended({
        eventId: ticket.eventId,
        attendeeId: ticket.attendeeId,
        notes: 'Verified via Sheeba Ticket Pass',
      });
      setCheckInDone(true);
      setTimeout(() => {
        setIsAttendeeBoxOpen(false);
        navigate(`/profile/${ticket.attendeeId}`);
      }, 700);
    } catch (err: any) {
      alert(err.data?.message || err.message || 'Failed to mark attendance.');
    } finally {
      setIsCheckingIn(false);
    }
  };

  const qrAttendeeOnlyValue = ticket.attendeeName || 'Attendee';
  const isOrganizerOrAdmin =
    user?.role?.toUpperCase() === 'ORGANIZER' || user?.role?.toUpperCase() === 'ADMIN';

  return (
    <div className="max-w-md mx-auto w-full">
      <div
        id={`ticket-card-${ticket.id}`}
        className="bg-white rounded-3xl shadow-md border border-[#E8DDD7] overflow-hidden relative"
      >
        <div className="bg-[#63474D] text-white p-6 text-center relative overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.webp"
                alt="Sheeba Logo"
                className="h-9 sm:h-10 w-auto object-contain shrink-0 drop-shadow-xs"
              />
              <span className="font-serif font-bold text-lg tracking-wider text-white">
                SHEEBA<span className="text-[#FFA686]">.</span>
              </span>
            </div>
            {isPending ? (
              <Badge variant="warning" icon={<Clock className="w-3 h-3 text-amber-700" />}>
                Pending Review
              </Badge>
            ) : isRejected ? (
              <Badge variant="error" icon={<X className="w-3 h-3 text-red-600" />}>
                Declined
              </Badge>
            ) : isAttended ? (
              <Badge variant="success" icon={<ShieldCheck className="w-3 h-3" />}>
                Attended
              </Badge>
            ) : isPassed ? (
              <Badge variant="secondary" icon={<Clock className="w-3 h-3 text-[#756366]" />}>
                Pass Expired
              </Badge>
            ) : (
              <Badge variant="success" icon={<ShieldCheck className="w-3 h-3" />}>
                {(ticket.status as string) === 'ISSUED' || ticket.status === 'Valid' ? 'Valid' : ticket.status}
              </Badge>
            )}
          </div>
          <h2 className="font-serif text-2xl font-bold mb-1">{ticket.eventTitle}</h2>
          <p className="text-xs text-[#FFA686] font-medium tracking-wide">
            {isPending ? 'APPLICATION UNDER REVIEW' : isRejected ? 'REGISTRATION DECLINED' : 'VERIFIED ATTENDANCE PASS'}
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-[#756366] block">ATTENDEE</span>
              <p className="font-bold text-sm text-[#2D1F23] mt-0.5">{ticket.attendeeName}</p>
            </div>
            <div>
              <span className="text-[#756366] block">TICKET CODE</span>
              <p className="font-mono font-bold text-sm text-[#2D1F23] mt-0.5">{ticket.ticketCode}</p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-[#E8DDD7] text-xs">
            <div className="flex items-center gap-2 text-[#756366]">
              <img src="/calendar.webp" alt="Date" className="w-4 h-4 object-contain flex-shrink-0" />
              <div>
                <p className="font-semibold text-[#2D1F23]">{ticket.eventDate}</p>
                <p className="text-[11px] text-[#756366]">{ticket.eventTime}</p>
              </div>
            </div>

            <div className="flex items-start gap-2 text-[#756366]">
              <img src="/location.webp" alt="Location" className="w-4 h-4 object-contain mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold text-[#2D1F23]">{ticket.eventLocation}</p>
              </div>
            </div>
          </div>

          <div className="relative py-2 flex items-center justify-center">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full w-4 h-8 bg-[#FAF7F5] rounded-r-full border-r border-[#E8DDD7]"></div>
            <div className="w-full border-t-2 border-dashed border-[#E8DDD7]"></div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full w-4 h-8 bg-[#FAF7F5] rounded-l-full border-l border-[#E8DDD7]"></div>
          </div>

          <TicketQrSection
            ticket={ticket}
            isAttended={isAttended}
            isPassed={isPassed}
            isPending={isPending}
            isRejected={isRejected}
            qrValue={qrAttendeeOnlyValue}
            onOpenModal={() => setIsAttendeeBoxOpen(true)}
          />
        </div>

        {!isPending && !isRejected && (
          <div className="bg-[#FAF7F5] px-6 py-4 border-t border-[#E8DDD7] flex items-center justify-between text-xs text-[#756366] no-print">
            <span className="flex items-center gap-1 text-[11px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#63474D]" />
              Dynamic Signed Token Pass
              Verified Sheeba Pass
            </span>
            <button
              onClick={handlePrint}
              className="flex items-center gap-1 text-[#63474D] hover:underline font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Print / Save Pass
            </button>
          </div>
        )}
      </div>

      <TicketAttendeeModal
        ticket={ticket}
        isOpen={isAttendeeBoxOpen}
        isOrganizerOrAdmin={isOrganizerOrAdmin}
        checkInDone={checkInDone}
        isCheckingIn={isCheckingIn}
        onClose={() => setIsAttendeeBoxOpen(false)}
        onMarkAttended={handleMarkAttended}
      />
    </div>
  );
};
