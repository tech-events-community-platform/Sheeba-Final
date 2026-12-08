import React from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { Button } from '../ui/Button';
import { TicketCard } from '../ticket/TicketCard';
import type { Event } from '../../types/event';
import type { Ticket } from '../../types/ticket';

interface PendingApprovalViewProps {
  event: Event;
  weekday?: string;
  fullDate?: string;
  recipientEmail: string;
  backUrl: string;
}

export const PendingApprovalView: React.FC<PendingApprovalViewProps> = ({
  event,
  weekday,
  fullDate,
  recipientEmail,
  backUrl,
}) => (
  <div className="w-full py-16 px-4 flex items-center justify-center animate-fade-in">
    <div className="max-w-xl w-full mx-auto space-y-6 text-center">
      <div className="w-20 h-20 rounded-full bg-amber-100 flex items-center justify-center mx-auto text-amber-800 shadow-inner">
        <Clock className="w-10 h-10" />
      </div>

      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-amber-800 block">
          Application Under Review
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-black">
          Application Submitted!
        </h1>
        <p className="text-xs sm:text-sm text-black max-w-md mx-auto leading-relaxed">
          Your registration application for <strong className="text-black">{event.title}</strong> has been received and is currently under review by the event organizer.
        </p>
      </div>

      <div className="pt-2 space-y-1 text-xs sm:text-sm text-black max-w-sm mx-auto">
        <p className="font-semibold text-black flex items-center justify-center gap-1.5">
          <img src="/calendar.webp" alt="Calendar" className="w-4 h-4 object-contain shrink-0" />
          <span>
            {weekday ? `${weekday}, ${fullDate}` : event.date} •{' '}
            {event.time || `${event.startTime} - ${event.endTime}`}
          </span>
        </p>
        <p className="flex items-center justify-center gap-1.5 text-black">
          <img src="/location.webp" alt="Location" className="w-4 h-4 object-contain shrink-0" />
          <span>
            {event.venueName ? `${event.venueName}, ` : ''}
            {event.location}
          </span>
        </p>
      </div>

      <div className="p-5 bg-amber-50/80 border border-amber-200 rounded-3xl max-w-md mx-auto text-left space-y-3">
        <div className="flex items-start gap-2.5">
          <div className="p-1.5 bg-amber-200/80 text-amber-900 rounded-xl mt-0.5 shrink-0">
            <Clock className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-amber-950">What happens next?</h4>
            <p className="text-[11px] text-amber-800 mt-0.5 leading-relaxed">
              The event organizer is reviewing applicant questionnaire responses. Once your application is approved:
            </p>
          </div>
        </div>
        <ul className="text-[11px] text-amber-900 space-y-1.5 pl-8 list-disc">
          <li>
            You will receive an approval confirmation email at{' '}
            <strong className="text-black">{recipientEmail}</strong>.
          </li>
          <li>
            {event.isPaid && (event.ticketPrice || 0) > 0
              ? 'Your approval email will contain a checkout link to complete your ticket fee payment and unlock your entry pass.'
              : 'Your official digital ticket and dynamic QR entry pass will be generated and available in your account.'}
          </li>
          <li>You can check your application status at any time in your account.</li>
        </ul>
      </div>

      <div className="flex flex-wrap justify-center gap-3 pt-4">
        <Link to="/app/events">
          <Button variant="primary" size="sm">
            View in My Events
          </Button>
        </Link>
        <Link to={backUrl}>
          <Button variant="outline" size="sm" className="border-gray-400 text-black hover:bg-black/5">
            Back to Event
          </Button>
        </Link>
      </div>
    </div>
  </div>
);

export const ConfirmedTicketView: React.FC<{
  event: Event;
  ticket: Ticket | null;
  weekday?: string;
  fullDate?: string;
  recipientEmail: string;
  backUrl: string;
}> = ({ event, ticket, weekday, fullDate, recipientEmail, backUrl }) => (
  <div className="w-full py-16 px-4 flex items-center justify-center animate-fade-in">
    <div className="max-w-xl w-full mx-auto space-y-6 text-center">
      <img src="/tick.webp" alt="Success" className="w-20 h-20 sm:w-24 sm:h-24 object-contain mx-auto" />

      <div className="space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[#2A7B5F] block">
          Registration Confirmed
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-extrabold text-black">
          You have registered for this event!
        </h1>
        <p className="text-xs sm:text-sm text-black max-w-md mx-auto leading-relaxed">
          A confirmation email has been dispatched to{' '}
          <strong className="text-black">{recipientEmail}</strong>.
        </p>
      </div>

      <div className="pt-2 space-y-1 text-xs sm:text-sm text-black max-w-sm mx-auto">
        <p className="font-semibold text-black flex items-center justify-center gap-1.5">
          <img src="/calendar.webp" alt="Calendar" className="w-4 h-4 object-contain shrink-0" />
          <span>
            {weekday ? `${weekday}, ${fullDate}` : event.date} •{' '}
            {event.time || `${event.startTime} - ${event.endTime}`}
          </span>
        </p>
        <p className="flex items-center justify-center gap-1.5 text-black">
          <img src="/location.webp" alt="Location" className="w-4 h-4 object-contain shrink-0" />
          <span>
            {event.venueName ? `${event.venueName}, ` : ''}
            {event.location}
          </span>
        </p>
      </div>

      {ticket && (
        <div className="pt-4 max-w-sm mx-auto text-left animate-fade-in">
          <div className="text-center pb-2">
            <span className="text-xs font-bold text-[#63474D] uppercase tracking-wider">
              Your Digital Entry Pass
            </span>
          </div>
          <TicketCard ticket={ticket} />
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-4">
        <Link to="/app/events">
          <Button variant="primary" size="sm">
            View in My Events
          </Button>
        </Link>
        <Link to={`/app/ticket/${event.id}`}>
          <Button variant="outline" size="sm" className="border-gray-400 text-black hover:bg-black/5">
            Full Ticket Pass
          </Button>
        </Link>
        <Link to={backUrl}>
          <Button variant="outline" size="sm" className="border-gray-400 text-black hover:bg-black/5">
            Back to Event
          </Button>
        </Link>
      </div>
    </div>
  </div>
);
