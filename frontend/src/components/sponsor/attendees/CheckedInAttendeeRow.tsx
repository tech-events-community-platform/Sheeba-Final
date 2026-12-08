import React from 'react';
import { CheckCircle2, ClipboardEdit, Clock } from 'lucide-react';
import type { ISponsorCheckedInAttendeeItem } from '../../../types/sponsorship';

interface CheckedInAttendeeRowProps {
  attendee: ISponsorCheckedInAttendeeItem;
  onRecord: (attendee: ISponsorCheckedInAttendeeItem) => void;
}

export const CheckedInAttendeeRow: React.FC<CheckedInAttendeeRowProps> = ({
  attendee,
  onRecord,
}) => {
  const isRecorded = attendee.is_recorded || attendee.record_status === 'RECORDED';

  return (
    <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-stone-50/80 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#63474D]/20 to-[#FFA686]/30 text-[#63474D] font-bold text-xs flex items-center justify-center shrink-0">
          {attendee.attendee_name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase() || 'A'}
        </div>
        <div className="min-w-0">
          <h4 className="text-xs sm:text-sm font-bold text-stone-900 truncate">
            {attendee.attendee_name}
          </h4>
          <div className="flex items-center gap-2 text-[11px] text-stone-500">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span className="text-emerald-700 font-medium">Verified check-in</span>
            </span>
            {attendee.checked_in_at && (
              <span className="flex items-center gap-1 text-stone-400">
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
          onClick={() => onRecord(attendee)}
          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer ${
            isRecorded
              ? 'bg-stone-900 hover:bg-black text-white'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
          }`}
          title="Record questionnaire responses for this attendee"
        >
          <ClipboardEdit className="w-3.5 h-3.5" />
          <span>{isRecorded ? 'Edit Record' : 'Record'}</span>
        </button>
      </div>
    </div>
  );
};
