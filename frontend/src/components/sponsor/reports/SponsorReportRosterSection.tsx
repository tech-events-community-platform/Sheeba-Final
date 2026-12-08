import React from 'react';
import { CheckCircle2, ClipboardEdit, Clock, Search, ShieldCheck, Users } from 'lucide-react';
import type { ISponsorCheckedInAttendeeItem } from '../../../types/sponsorship';

interface SponsorReportRosterSectionProps {
  allowAttendeeSharing?: boolean;
  attendeesCount: number;
  filteredAttendees: ISponsorCheckedInAttendeeItem[];
  attendeeSearch: string;
  setAttendeeSearch: (v: string) => void;
  onSelectAttendee: (attendee: ISponsorCheckedInAttendeeItem) => void;
}

export const SponsorReportRosterSection: React.FC<SponsorReportRosterSectionProps> = ({
  allowAttendeeSharing,
  attendeesCount,
  filteredAttendees,
  attendeeSearch,
  setAttendeeSearch,
  onSelectAttendee,
}) => (
  <div className="bg-white rounded-3xl border border-[#E8DDD7] p-6 sm:p-8 shadow-xs space-y-6">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
      <div>
        <h3 className="font-serif font-bold text-xl text-[#2D1F23]">Verified Attendee Roster</h3>
        <p className="text-xs text-gray-500">
          Authoritative door check-in attendance list for your activation. (Names only under Sheeba data minimization standards).
        </p>
      </div>

      {allowAttendeeSharing && attendeesCount > 0 && (
        <div className="relative min-w-[200px] sm:min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={attendeeSearch}
            onChange={(e) => setAttendeeSearch(e.target.value)}
            placeholder="Search attendee by name..."
            className="w-full pl-8 pr-3 py-1.5 bg-stone-50 rounded-xl border border-stone-200 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-[#AA767C]"
          />
        </div>
      )}
    </div>

    {!allowAttendeeSharing ? (
      <div className="py-12 text-center space-y-3 bg-stone-50/60 rounded-2xl border border-stone-200 p-6">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-stone-900">
          Attendee-Information Sharing Pending
        </h4>
        <p className="text-xs text-stone-500 max-w-sm mx-auto">
          The event organizer has accepted your sponsorship deal, but attendee roster access has not been activated yet. Contact the organizer to request attendee sharing.
        </p>
      </div>
    ) : attendeesCount === 0 ? (
      <div className="py-12 text-center space-y-3 bg-stone-50/60 rounded-2xl border border-stone-200 p-6">
        <div className="w-12 h-12 rounded-2xl bg-stone-100 text-stone-400 flex items-center justify-center mx-auto">
          <Users className="w-6 h-6" />
        </div>
        <h4 className="text-sm font-bold text-stone-800">No attendees have checked in yet</h4>
        <p className="text-xs text-stone-500 max-w-sm mx-auto">
          Checked-in attendees will populate automatically when the event door check-in begins.
        </p>
      </div>
    ) : (
      <div className="divide-y divide-gray-100 border border-gray-200 rounded-2xl overflow-hidden">
        {filteredAttendees.map((attendee) => {
          const isRecorded = attendee.is_recorded || attendee.record_status === 'RECORDED';
          return (
            <div
              key={attendee.attendee_id}
              className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-stone-50/60 transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#63474D]/20 to-[#FFA686]/30 text-[#63474D] font-bold text-xs flex items-center justify-center shrink-0">
                  {attendee.attendee_name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-bold text-[#2D1F23] truncate">
                    {attendee.attendee_name}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-gray-500">
                    <span className="flex items-center gap-1 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      Verified Check-in
                    </span>
                    {attendee.checked_in_at && (
                      <span className="flex items-center gap-1 text-gray-400">
                        <Clock className="w-3 h-3" />
                        <span>
                          {new Date(attendee.checked_in_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                {isRecorded ? (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Recorded ✓</span>
                  </span>
                ) : (
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-stone-100 text-stone-500">
                    Not Recorded
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => onSelectAttendee(attendee)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs ${
                    isRecorded
                      ? 'bg-stone-900 hover:bg-black text-white'
                      : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  }`}
                >
                  <ClipboardEdit className="w-3.5 h-3.5" />
                  <span>{isRecorded ? 'Edit' : 'Record'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    )}
  </div>
);
