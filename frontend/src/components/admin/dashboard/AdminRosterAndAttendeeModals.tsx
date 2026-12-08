import React from 'react';
import { RefreshCw } from 'lucide-react';
import { Button } from '../../ui/Button';
import { Modal } from '../../ui/Modal';
import type { Event } from '../../../types/event';
import type { AttendeeRegistrationRecord, PlatformAttendee } from '../../../types/subscription';

interface AdminRosterAndAttendeeModalsProps {
  selectedAttendeeForHistory: PlatformAttendee | null;
  attendeeEvents: AttendeeRegistrationRecord[];
  loadingAttendeeEvents: boolean;
  selectedEventRoster: { event: Event; roster: any[] } | null;
  rosterLoading: boolean;
  onCloseAttendeeHistory: () => void;
  onCloseEventRoster: () => void;
}

export const AdminRosterAndAttendeeModals: React.FC<AdminRosterAndAttendeeModalsProps> = ({
  selectedAttendeeForHistory,
  attendeeEvents,
  loadingAttendeeEvents,
  selectedEventRoster,
  rosterLoading,
  onCloseAttendeeHistory,
  onCloseEventRoster,
}) => (
  <>
    {selectedAttendeeForHistory && (
      <Modal isOpen={true} onClose={onCloseAttendeeHistory} title={`Event History: ${selectedAttendeeForHistory.name}`}>
        <div className="space-y-4 text-xs max-h-[460px] overflow-y-auto">
          <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl flex items-center justify-between">
            <div>
              <div className="font-bold text-[#2D1F23]">{selectedAttendeeForHistory.name}</div>
              <div className="text-[11px] text-[#756366]">{selectedAttendeeForHistory.email}</div>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-gray-500 block uppercase font-bold">Total Check-Ins</span>
              <span className="font-bold text-[#2A7B5F] text-sm">
                {selectedAttendeeForHistory.checkInsCount} / {selectedAttendeeForHistory.registrationsCount}
              </span>
            </div>
          </div>

          {loadingAttendeeEvents ? (
            <div className="py-8 text-center text-[#756366]"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#63474D] mb-1" />Loading registration records...</div>
          ) : attendeeEvents.length === 0 ? (
            <div className="py-8 text-center text-[#756366]">No event registrations recorded for this attendee.</div>
          ) : (
            <div className="space-y-2">
              {attendeeEvents.map((rec) => (
                <div key={rec.registrationId} className="p-3 bg-white border border-[#E8DDD7] rounded-xl space-y-1 hover:border-[#63474D] transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#2D1F23] text-sm">{rec.eventTitle}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${rec.isCheckedIn ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                      {rec.isCheckedIn ? 'Checked In' : 'Registered'}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#63474D] font-medium">
                    Host: {rec.organizerName} • {rec.eventDate} ({rec.eventType})
                  </div>
                  {rec.ticketCode && (
                    <div className="text-[10px] text-gray-400 font-mono">Ticket Code: {rec.ticketCode} ({rec.ticketStatus || 'Valid'})</div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="pt-2 text-right">
            <Button variant="outline" size="sm" onClick={onCloseAttendeeHistory}>Close</Button>
          </div>
        </div>
      </Modal>
    )}

    {selectedEventRoster && (
      <Modal isOpen={true} onClose={onCloseEventRoster} title={`Attendee Roster: ${selectedEventRoster.event.title}`}>
        <div className="space-y-4 text-xs max-h-[500px] overflow-y-auto">
          <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl flex items-center justify-between">
            <div>
              <span className="font-bold text-[#2D1F23] block">{selectedEventRoster.event.title}</span>
              <span className="text-[11px] text-[#756366]">Host: {selectedEventRoster.event.organizerName} • {selectedEventRoster.event.date}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-gray-500 uppercase font-bold block">Capacity</span>
              <span className="font-bold text-[#63474D]">{selectedEventRoster.event.registeredCount} / {selectedEventRoster.event.capacity}</span>
            </div>
          </div>

          {rosterLoading ? (
            <div className="py-8 text-center text-[#756366]"><RefreshCw className="w-5 h-5 animate-spin mx-auto text-[#63474D] mb-1" />Loading roster...</div>
          ) : selectedEventRoster.roster.length === 0 ? (
            <div className="py-8 text-center text-[#756366]">No attendees registered yet.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-gray-200 text-[#756366] text-[10px] uppercase font-bold">
                  <th className="pb-2">Attendee</th>
                  <th className="pb-2">Registered</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {selectedEventRoster.roster.map((r) => (
                  <tr key={r.id || r.registrationId}>
                    <td className="py-2.5 font-bold text-[#2D1F23]">
                      {r.name}
                      <div className="text-[11px] text-[#756366] font-normal">{r.email}</div>
                    </td>
                    <td className="py-2.5 text-gray-500">{r.registrationDate}</td>
                    <td className="py-2.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${r.status === 'Checked in' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'}`}>
                        {r.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="pt-2 text-right">
            <Button variant="outline" size="sm" onClick={onCloseEventRoster}>Close</Button>
          </div>
        </div>
      </Modal>
    )}
  </>
);
