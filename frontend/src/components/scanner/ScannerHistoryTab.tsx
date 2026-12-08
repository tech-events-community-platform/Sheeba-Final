import React from 'react';
import { Lock } from 'lucide-react';
import type { ScannedAttendeeItem, ScannerAttendanceData } from './scannerUtils';

interface ScannerHistoryTabProps {
  attendanceData: ScannerAttendanceData | null;
  historySearch: string;
  setHistorySearch: (v: string) => void;
  filteredHistory: ScannedAttendeeItem[];
}

export const ScannerHistoryTab: React.FC<ScannerHistoryTabProps> = ({
  attendanceData,
  historySearch,
  setHistorySearch,
  filteredHistory,
}) => (
  <div className="space-y-4 animate-fade-in">
    {attendanceData?.isEventToday ? (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#2D1F23]">
            Attendees Checked In Today ({filteredHistory.length})
          </span>
          <input
            type="text"
            placeholder="Search scanned attendees..."
            value={historySearch}
            onChange={(e) => setHistorySearch(e.target.value)}
            className="text-xs px-3 py-1.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl focus:outline-none max-w-[200px]"
          />
        </div>

        {filteredHistory.length === 0 ? (
          <div className="p-8 text-center text-[#756366] text-xs bg-[#FAF7F5] rounded-2xl border border-dashed border-[#E8DDD7]">
            No scanned attendees match your query today.
          </div>
        ) : (
          <div className="divide-y divide-[#E8DDD7]/60 max-h-80 overflow-y-auto pr-1">
            {filteredHistory.map((att) => (
              <div key={att.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-bold text-[#2D1F23]">{att.attendeeName}</p>
                  <p className="text-[11px] text-[#756366]">
                    {att.ticketCode} • {att.attendeeEmail}
                  </p>
                </div>
                <span className="text-[10px] text-[#AA767C] font-semibold">
                  {new Date(att.approvedAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    ) : (
      <div className="p-6 bg-[#FAF7F5] border border-[#E8DDD7] rounded-2xl text-center space-y-3">
        <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <h4 className="font-serif font-bold text-sm text-[#2D1F23]">
          Attendee Data Privacy Sealed
        </h4>
        <p className="text-xs text-[#756366] leading-relaxed max-w-sm mx-auto">
          {attendanceData?.privacyNotice ||
            'In accordance with attendee data protection rules, individual attendee details are only accessible on the day of the event.'}
        </p>
        <div className="pt-2">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#E8DDD7] text-xs">
            <span className="text-[#756366]">Total Attendees Scanned by You:</span>
            <strong className="text-[#63474D] font-bold text-sm">
              {attendanceData?.totalScannedCount || 0}
            </strong>
          </div>
        </div>
      </div>
    )}
  </div>
);
