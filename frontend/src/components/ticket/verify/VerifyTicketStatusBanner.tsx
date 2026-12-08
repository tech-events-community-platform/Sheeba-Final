import React from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Lock,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Button } from '../../ui/Button';
import { Badge } from '../../ui/Badge';

interface Props {
  isAlreadyCheckedIn: boolean;
  isTicketExpired: boolean;
  isOrganizer: boolean;
  isLoggedIn: boolean;
  isMarkingAttended: boolean;
  event: any;
  checkIn: any;
  onMarkAttended: () => void;
}

export const VerifyTicketStatusBanner: React.FC<Props> = ({
  isAlreadyCheckedIn,
  isTicketExpired,
  isOrganizer,
  isLoggedIn,
  isMarkingAttended,
  event,
  checkIn,
  onMarkAttended,
}) => {
  if (isAlreadyCheckedIn) {
    return (
      <div className="p-5 bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-3xl shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7 text-white" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-200 block">
              Verified Entrance Status
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white leading-tight">
              ATTENDED / CHECKED IN
            </h2>
            <p className="text-xs text-emerald-100 mt-0.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>
                Verified at{' '}
                {checkIn?.approvedAt
                  ? new Date(checkIn.approvedAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    }) + ' EAT'
                  : 'Today'}
              </span>
              {checkIn?.approvedByName && <span>by {checkIn.approvedByName}</span>}
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-white text-emerald-800 px-3.5 py-1.5 rounded-full shadow-xs shrink-0">
          <Award className="w-4 h-4 text-emerald-600" />
          Attended Badge Active
        </span>
      </div>
    );
  }

  if (isTicketExpired) {
    return (
      <div className="p-5 bg-white border-2 border-stone-300 rounded-3xl shadow-sm space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block">
              Ticket Status
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-stone-800">
              PASS EXPIRED • EVENT CONCLUDED
            </h2>
            <p className="text-xs text-stone-600 mt-0.5">
              This event took place on {event.date}. Ticket passes expired at 11:59 PM EAT on the event day.
            </p>
          </div>

          <Badge variant="secondary" icon={<Clock className="w-3.5 h-3.5 text-stone-600" />}>
            Expired
          </Badge>
        </div>

        <div className="p-3 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-700 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            This pass can no longer be used for door check-in or badge accreditation because the event has already concluded.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 bg-white border-2 border-[#E8DDD7] rounded-3xl shadow-sm space-y-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#A2666F] block">
            Ticket Status
          </span>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2D1F23]">
            VALID PASS • READY FOR ENTRY
          </h2>
          <p className="text-xs text-[#756366] mt-0.5">
            Cryptographically authentic pass for {event.title}.
          </p>
        </div>

        <Badge variant="success" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
          Valid
        </Badge>
      </div>

      {isOrganizer ? (
        <div className="pt-2 border-t border-[#E8DDD7]">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-[#631A86] block">Organizer Verification</span>
              <span className="text-xs text-[#756366]">
                Click below to verify attendee entrance and issue the official credential badge.
              </span>
            </div>

            <Button
              variant="primary"
              size="lg"
              onClick={onMarkAttended}
              disabled={isMarkingAttended}
              className="bg-[#2A7B5F] hover:bg-[#20634c] text-white font-bold text-base py-3 px-6 shadow-md shrink-0 cursor-pointer"
            >
              {isMarkingAttended ? (
                <>
                  <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                  Verifying...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5 mr-2" />
                  Mark as Attended
                </>
              )}
            </Button>
          </div>
        </div>
      ) : isLoggedIn ? (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-amber-700 shrink-0" />
          <span>
            Only the verified organizer of <strong>{event.title}</strong> can confirm attendance and issue badges.
          </span>
        </div>
      ) : (
        <div className="p-3.5 bg-purple-50 border border-[#631A86]/20 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#631A86]">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 shrink-0" />
            <span>Are you the event organizer? Log in to verify and check in this attendee.</span>
          </div>
          <Link
            to={`/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`}
            className="shrink-0"
          >
            <Button variant="primary" size="sm" className="bg-[#631A86] hover:bg-[#521370] text-white">
              Organizer Login
            </Button>
          </Link>
        </div>
      )}
    </div>
  );
};
