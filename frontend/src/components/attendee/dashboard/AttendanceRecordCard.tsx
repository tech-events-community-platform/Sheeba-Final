import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, QrCode, ShieldCheck, Ticket as TicketIcon } from 'lucide-react';
import type { Ticket } from '../../../types/ticket';
import { isEventPassed } from '../../../utils/date';
import { getBadgeImage } from './dashboardExportHelpers';

interface AttendanceRecordCardProps {
  ticket: Ticket;
}

export const AttendanceRecordCard: React.FC<AttendanceRecordCardProps> = ({ ticket: t }) => {
  const badgeImg = getBadgeImage(t.eventType);
  const isCheckedIn = (t.status as string) === 'Checked in' || (t.status as string) === 'Used';
  const isPassed = Boolean(t.isExpired || isEventPassed((t as any).rawEventDate || t.eventDate || t.expiresAt));

  return (
    <div className="p-5 rounded-2xl bg-[#d4c5d6] border border-[#c3b0c5] shadow-2xs hover:shadow-xs space-y-3 transition-all duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          {isCheckedIn ? (
            <img
              src={badgeImg}
              alt={`${t.eventType} Badge`}
              className="w-12 h-12 sm:w-14 sm:h-14 object-contain shrink-0 mix-blend-multiply transition-transform hover:scale-105"
              title="Verified Attendance Badge Earned"
            />
          ) : (
            <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/70 border border-black/10 flex items-center justify-center text-[#4f0820] shrink-0 shadow-2xs ${isPassed ? 'opacity-60' : ''}`}>
              <TicketIcon className="w-6 h-6 text-[#63474D]" />
            </div>
          )}
          <div className="min-w-0">
            <h3 className="font-serif font-bold text-base sm:text-lg text-[#0e0622] truncate">
              {t.eventTitle}
            </h3>
            {isCheckedIn ? (
              <p className="text-xs text-[#1b4332] font-bold capitalize mt-0.5 flex items-center gap-1">
                <img src="/tick.webp" alt="Done" className="w-3.5 h-3.5 object-contain" />
                <span>{t.eventType} • Verified Turnout & Official Badge Earned</span>
              </p>
            ) : isPassed ? (
              <p className="text-xs text-[#756366] font-semibold capitalize mt-0.5 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#756366]" />
                <span>{t.eventType} • Event Concluded • Pass Expired at End of Day</span>
              </p>
            ) : (
              <p className="text-xs text-[#4f0820] font-semibold capitalize mt-0.5 flex items-center gap-1">
                <QrCode className="w-3 h-3 text-[#AA767C]" />
                <span>{t.eventType} • Registered Pass (Awaiting Door QR Scan for Badge)</span>
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {isCheckedIn ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1b4332]/15 text-xs font-bold text-[#1b4332] border border-[#1b4332]/30 shadow-2xs">
              <img src="/tick.webp" alt="Done" className="w-3.5 h-3.5 object-contain" />
              Verified Attended
            </span>
          ) : isPassed ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/60 text-xs font-bold text-[#756366] border border-black/10 shadow-2xs">
              <Clock className="w-3.5 h-3.5 text-[#756366]" />
              Event Passed • Expired
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/80 text-xs font-bold text-[#63474D] border border-black/10 shadow-2xs">
              <QrCode className="w-3.5 h-3.5 text-[#AA767C]" />
              Registered (Upcoming)
            </span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-black/10 text-xs text-gray-800">
        <div className="space-y-0.5">
          <span className="text-[11px] uppercase tracking-wider font-bold text-gray-600 flex items-center gap-1">
            <img src="/calendar.webp" alt="Calendar" className="w-3 h-3 object-contain shrink-0" /> Schedule
          </span>
          <p className="font-bold text-[#0e0622]">{t.eventDate}</p>
          <p className="text-gray-600 font-light flex items-center gap-1">
            <Clock className="w-3 h-3 text-gray-500" /> {t.eventTime}
          </p>
        </div>

        <div className="space-y-0.5">
          <span className="text-[11px] uppercase tracking-wider font-bold text-gray-600 flex items-center gap-1">
            <img src="/location.webp" alt="Location" className="w-3 h-3 object-contain shrink-0" /> Venue
          </span>
          <p className="font-bold text-[#0e0622]">{t.eventLocation}</p>
          <p className="text-gray-600 font-light">Addis Ababa, Ethiopia</p>
        </div>

        <div className="space-y-0.5">
          <span className="text-[11px] uppercase tracking-wider font-bold text-gray-600 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-[#1b4332]" /> Pass Credential
          </span>
          <p className="font-mono text-xs font-bold text-[#0e0622]">Pass #{t.id}</p>
          <Link
            to={`/app/ticket/${t.eventId}`}
            className="inline-flex items-center gap-1 text-[#4f0820] hover:text-black font-bold text-xs pt-0.5 underline"
          >
            <QrCode className="w-3 h-3 text-sheeba-pink" />
            <span>{isPassed && !isCheckedIn ? 'View Expired Pass Record →' : 'View Dynamic QR Pass →'}</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
