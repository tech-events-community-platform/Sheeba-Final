import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  QrCode,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { isEventPassed } from '../../utils/date';
import { useVerifyTicket } from '../../components/ticket/verify/useVerifyTicket';
import { VerifyTicketStatusBanner } from '../../components/ticket/verify/VerifyTicketStatusBanner';
import { VerifyTicketAttendeeCard } from '../../components/ticket/verify/VerifyTicketAttendeeCard';

export const VerifyTicketPage: React.FC = () => {
  const {
    user,
    loading,
    error,
    verificationData,
    isMarkingAttended,
    successMessage,
    handleMarkAttended,
  } = useVerifyTicket();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF7F5] py-12 px-4 flex flex-col items-center justify-center">
        <div className="bg-white p-8 rounded-3xl border border-[#E8DDD7] shadow-sm max-w-md w-full text-center space-y-4">
          <RefreshCw className="w-10 h-10 text-[#631A86] animate-spin mx-auto" />
          <h2 className="font-serif text-xl font-bold text-[#2D1F23]">Verifying Sheeba Pass...</h2>
          <p className="text-xs text-[#756366]">Evaluating cryptographic signature and attendee records...</p>
        </div>
      </div>
    );
  }

  if (error || !verificationData) {
    return (
      <div className="min-h-screen bg-[#FAF7F5] py-12 px-4 flex flex-col items-center justify-center">
        <div className="bg-white p-8 rounded-3xl border border-[#E8DDD7] shadow-sm max-w-md w-full text-center space-y-4">
          <XCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="font-serif text-2xl font-bold text-[#2D1F23]">Invalid Ticket Pass</h2>
          <p className="text-sm text-[#756366]">{error || 'This ticket could not be found or verified.'}</p>
          <div className="pt-2 flex flex-col gap-2">
            <Link to="/">
              <Button variant="outline" fullWidth>Back to Sheeba Home</Button>
            </Link>
            {user?.role?.toUpperCase() === 'ORGANIZER' && (
              <Link to="/organizer/scanner">
                <Button variant="primary" fullWidth icon={<QrCode className="w-4 h-4" />}>
                  Open Organizer Scanner
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const { ticket, event, attendee, checkIn, hasAttendedBadge, isOrganizer, isAlreadyCheckedIn } = verificationData;
  const isTicketExpired = Boolean(
    ticket.isExpired ||
    ticket.status === 'EXPIRED' ||
    ticket.status === 'Expired' ||
    isEventPassed(ticket.rawEventDate || event.date || ticket.expiresAt)
  );

  return (
    <div className="min-h-screen bg-[#FAF7F5] py-8 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to={isOrganizer ? `/organizer/events/${event.id}/scanner` : '/'}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#756366] hover:text-[#2D1F23]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{isOrganizer ? 'Back to Organizer Scanner' : 'Back to Sheeba'}</span>
          </Link>

          <span className="font-mono text-xs font-bold text-[#631A86] bg-[#631A86]/10 px-3 py-1 rounded-full border border-[#631A86]/20">
            {ticket.ticketCode}
          </span>
        </div>

        {successMessage && (
          <div className="p-4 bg-emerald-50 border-2 border-emerald-300 rounded-2xl flex items-center gap-3 text-emerald-900 shadow-sm animate-fade-in">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div className="text-sm font-semibold">{successMessage}</div>
          </div>
        )}

        <VerifyTicketStatusBanner
          isAlreadyCheckedIn={isAlreadyCheckedIn}
          isTicketExpired={isTicketExpired}
          isOrganizer={isOrganizer}
          isLoggedIn={Boolean(user)}
          isMarkingAttended={isMarkingAttended}
          event={event}
          checkIn={checkIn}
          onMarkAttended={handleMarkAttended}
        />

        <VerifyTicketAttendeeCard
          attendee={attendee}
          event={event}
          ticket={ticket}
          hasAttendedBadge={hasAttendedBadge}
        />
      </div>
    </div>
  );
};
