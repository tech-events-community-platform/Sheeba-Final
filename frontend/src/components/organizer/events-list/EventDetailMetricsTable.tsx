import React from 'react';
import { Link } from 'react-router-dom';
import { Award, BarChart3, DollarSign, Edit, HelpCircle, QrCode, Store, Users } from 'lucide-react';
import type { Event } from '../../../types/event';
import { getCalendarTile } from '../../../utils/date';

interface EventDetailMetricsTableProps {
  event: Event;
  currentEvent: Event;
  onEditEvent: () => void;
  onEditQuestions: () => void;
  onClose: () => void;
}

export const EventDetailMetricsTable: React.FC<EventDetailMetricsTableProps> = ({
  event, currentEvent, onEditEvent, onEditQuestions, onClose,
}) => {
  const fillRate = currentEvent.capacity > 0 ? Math.round((currentEvent.registeredCount / currentEvent.capacity) * 100) : 100;
  const turnoutRate = currentEvent.registeredCount > 0 ? Math.round((currentEvent.checkedInCount / currentEvent.registeredCount) * 100) : 0;
  const grossRevenue = currentEvent.isPaid ? currentEvent.registeredCount * currentEvent.ticketPrice : 0;
  const remainingSpots = Math.max(0, currentEvent.capacity - currentEvent.registeredCount);
  const tile = getCalendarTile(event.date);

  return (
    <>
      <div className="space-y-3">
        <div className="border border-gray-200 rounded-2xl overflow-hidden bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#fcfafc] border-b border-gray-200 text-gray-700 font-bold uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Operational Dimension</th>
                  <th className="py-3 px-4">Current Status &amp; Metric</th>
                  <th className="py-3 px-4 text-right">Ecosystem Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr className="hover:bg-gray-50/70">
                  <td className="py-3 px-4 font-semibold text-sheeba-dark flex items-center gap-1.5"><img src="/calendar.webp" alt="Calendar" className="w-3.5 h-3.5 object-contain shrink-0" /> Schedule &amp; Time</td>
                  <td className="py-3 px-4 font-medium text-gray-800">{tile.weekday ? `${tile.weekday}, ${tile.fullDate}` : event.date} • {event.time || `${event.startTime} - ${event.endTime}`}</td>
                  <td className="py-3 px-4 text-right text-gray-400 font-light">Single-Day Session</td>
                </tr>
                <tr className="hover:bg-gray-50/70">
                  <td className="py-3 px-4 font-semibold text-sheeba-dark flex items-center gap-1.5"><img src="/location.webp" alt="Location" className="w-3.5 h-3.5 object-contain shrink-0" /> Venue &amp; Hall</td>
                  <td className="py-3 px-4 font-medium text-gray-800">{event.venueName || event.location}</td>
                  <td className="py-3 px-4 text-right text-gray-400 font-light">Addis Ababa, Ethiopia</td>
                </tr>
                <tr className="hover:bg-gray-50/70">
                  <td className="py-3 px-4 font-semibold text-sheeba-dark flex items-center gap-1.5"><Users className="w-3.5 h-3.5 text-sheeba-purple" /> Registration Capacity</td>
                  <td className="py-3 px-4"><span className="font-bold text-sheeba-dark">{event.registeredCount}</span><span className="text-gray-400"> / {event.capacity} spots ({fillRate}% full)</span></td>
                  <td className="py-3 px-4 text-right font-medium text-[#2A7B5F]">{remainingSpots > 0 ? `${remainingSpots} spots remaining` : 'Capacity Reached'}</td>
                </tr>
                <tr className="hover:bg-gray-50/70">
                  <td className="py-3 px-4 font-semibold text-sheeba-dark flex items-center gap-1.5"><QrCode className="w-3.5 h-3.5 text-[#2A7B5F]" /> Door Scanned Turnout</td>
                  <td className="py-3 px-4"><span className="font-bold text-[#2A7B5F]">{event.checkedInCount} checked in</span><span className="text-gray-400"> ({turnoutRate}% verified)</span></td>
                  <td className="py-3 px-4 text-right text-gray-400 font-light">Door Scanner Active</td>
                </tr>
                <tr className="hover:bg-gray-50/70">
                  <td className="py-3 px-4 font-semibold text-sheeba-dark flex items-center gap-1.5"><DollarSign className="w-3.5 h-3.5 text-[#C84B18]" /> Ticketing &amp; Revenue</td>
                  <td className="py-3 px-4 font-bold text-sheeba-dark">{event.isPaid ? `${grossRevenue.toLocaleString()} ETB` : 'Free Community Event'}</td>
                  <td className="py-3 px-4 text-right text-gray-400 font-light">{event.isPaid ? 'Chapa Direct Payout' : 'Zero Ticket Fee'}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
        <button type="button" onClick={onEditEvent} className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white border border-gray-200 hover:border-[#63474D] text-[#63474D] text-xs font-semibold transition-colors shadow-2xs text-center cursor-pointer">
          <Edit className="w-3.5 h-3.5" /><span>Edit Form</span>
        </button>
        <button type="button" onClick={onEditQuestions} className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white border border-gray-200 hover:border-[#63474D] text-[#63474D] text-xs font-semibold transition-colors shadow-2xs text-center cursor-pointer">
          <HelpCircle className="w-3.5 h-3.5" /><span>Edit Question</span>
        </button>
        <Link to={`/organizer/events/${currentEvent.id}/scanner`} onClick={onClose} className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white border border-gray-200 hover:border-[#C84B18] text-[#C84B18] text-xs font-semibold transition-colors shadow-2xs text-center">
          <QrCode className="w-3.5 h-3.5" /><span>Check-in</span>
        </Link>
        <Link to={`/organizer/exhibitors/${currentEvent.id}`} onClick={onClose} className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white border border-gray-200 hover:border-[#63474D] text-[#63474D] text-xs font-semibold transition-colors shadow-2xs text-center">
          <Store className="w-3.5 h-3.5" /><span>Exhibitors</span>
        </Link>
        <Link to={`/organizer/events/${currentEvent.id}/attendees`} onClick={onClose} className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white border border-gray-200 hover:border-[#C84B18] text-[#C84B18] text-xs font-semibold transition-colors shadow-2xs text-center">
          <Award className="w-3.5 h-3.5" /><span>Badges</span>
        </Link>
        <Link to={`/organizer/reports/${currentEvent.id}`} onClick={onClose} className="flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white border border-gray-200 hover:border-[#C84B18] text-[#C84B18] text-xs font-semibold transition-colors shadow-2xs text-center">
          <BarChart3 className="w-3.5 h-3.5" /><span>Report</span>
        </Link>
      </div>
    </>
  );
};
