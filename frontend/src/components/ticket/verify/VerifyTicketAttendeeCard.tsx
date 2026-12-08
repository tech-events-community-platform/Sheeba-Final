import React from 'react';
import {
  Building,
  Calendar,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';

interface Props {
  attendee: any;
  event: any;
  ticket: any;
  hasAttendedBadge: boolean;
}

export const VerifyTicketAttendeeCard: React.FC<Props> = ({
  attendee,
  event,
  ticket,
  hasAttendedBadge,
}) => (
  <div className="bg-white rounded-3xl border border-[#E8DDD7] p-6 shadow-sm space-y-6">
    <div className="flex items-center justify-between border-b border-[#E8DDD7] pb-4">
      <h3 className="font-serif text-lg font-bold text-[#2D1F23] flex items-center gap-2">
        <User className="w-5 h-5 text-[#631A86]" />
        <span>Attendee Profile & Information</span>
      </h3>
      <span className="text-xs text-[#756366]">
        Registered {new Date(attendee.registrationDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
      </span>
    </div>

    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
      {attendee.avatarUrl ? (
        <img
          src={attendee.avatarUrl}
          alt={attendee.name}
          className="w-20 h-20 rounded-2xl object-cover border-2 border-white shadow-xs"
        />
      ) : (
        <div className="w-20 h-20 rounded-2xl bg-[#631A86] text-white font-serif font-bold text-2xl flex items-center justify-center shadow-xs">
          {attendee.name.charAt(0)}
        </div>
      )}

      <div className="flex-1 text-center sm:text-left space-y-1">
        <h4 className="font-serif text-2xl font-bold text-[#2D1F23]">{attendee.name}</h4>
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-[#756366]">
          <span className="flex items-center gap-1">
            <Mail className="w-3.5 h-3.5" />
            {attendee.email}
          </span>
          {attendee.organization && (
            <span className="flex items-center gap-1 font-semibold text-[#A2666F]">
              <Building className="w-3.5 h-3.5" />
              {attendee.organization}
            </span>
          )}
          {attendee.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              {attendee.phone}
            </span>
          )}
        </div>
      </div>
    </div>

    {Object.keys(attendee.answers || {}).length > 0 && (
      <div className="space-y-3 pt-2">
        <h5 className="text-xs font-bold uppercase tracking-wider text-[#756366] flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-[#A2666F]" />
          Registration Details & Responses
        </h5>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(attendee.answers).map(([key, val]) => {
            const matchedQ = (attendee.customQuestions || []).find(
              (q: any) => String(q.id) === key || q.questionText === key
            );
            const label = matchedQ?.questionText || matchedQ?.title || key.replace(/^sheeba_/, '').replace(/_/g, ' ');

            return (
              <div
                key={key}
                className="bg-[#FAF7F5] p-3 rounded-2xl border border-[#E8DDD7] text-xs space-y-1"
              >
                <span className="font-semibold text-[#756366] capitalize block">{label}</span>
                <p className="font-bold text-[#2D1F23] text-sm break-words">
                  {Array.isArray(val) ? val.join(', ') : String(val || 'N/A')}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    )}

    <div className="pt-4 border-t border-[#E8DDD7] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
      <div className="space-y-2">
        <span className="font-bold text-[#756366] uppercase text-[10px] tracking-wider block">
          Event Logistics
        </span>
        <div className="space-y-1 text-[#2D1F23]">
          <p className="font-bold text-sm">{event.title}</p>
          <p className="text-xs text-[#756366] flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {event.date} • {event.time}
          </p>
          <p className="text-xs text-[#756366] flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            {event.venueName || event.location}
          </p>
        </div>
      </div>

      <div className="space-y-2">
        <span className="font-bold text-[#756366] uppercase text-[10px] tracking-wider block">
          Ticket Details
        </span>
        <div className="bg-[#FAF7F5] p-3 rounded-2xl border border-[#E8DDD7] space-y-1">
          <div className="flex justify-between">
            <span className="text-[#756366]">Pass Type:</span>
            <span className="font-bold text-[#2D1F23]">{ticket.isPaid ? 'Paid Ticket' : 'Free Admission'}</span>
          </div>
          {ticket.isPaid && (
            <div className="flex justify-between">
              <span className="text-[#756366]">Price:</span>
              <span className="font-bold text-[#2D1F23]">{ticket.ticketPrice} {ticket.currency}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-[#756366]">Badge Status:</span>
            <span className="font-bold text-emerald-700">
              {hasAttendedBadge ? 'Attended Credential Awarded' : 'Unlocks upon check-in'}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
);
