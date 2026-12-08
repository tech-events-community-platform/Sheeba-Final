import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Award, BarChart3, Copy, QrCode, ShieldAlert, Store, Trash2 } from 'lucide-react';
import type { Event } from '../../../types/event';
import { Badge } from '../../ui/Badge';
import { Button } from '../../ui/Button';

interface OrganizerEventListRowProps {
  evt: Event;
  copiedId: string | null;
  onSelect: (evt: Event) => void;
  onCopyLink: (token: string, e: React.MouseEvent) => void;
  onRequestDelete: (evt: Event, e: React.MouseEvent) => void;
}

export const OrganizerEventListRow: React.FC<OrganizerEventListRowProps> = ({
  evt, copiedId, onSelect, onCopyLink, onRequestDelete,
}) => (
  <div onClick={() => onSelect(evt)} className="bg-white rounded-2xl p-5 border border-gray-200 shadow-2xs hover:border-[#63474D] hover:shadow-xs transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4 cursor-pointer group">
    <div className="space-y-2 flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <Badge variant="primary" className="uppercase font-mono text-[10px]">{evt.type}</Badge>
        <Badge variant={evt.status === 'open' ? 'success' : 'gray'}>{evt.status === 'open' ? 'Active Registration' : evt.status}</Badge>
        <span className="text-xs font-bold text-[#63474D]">{evt.isPaid ? `${evt.ticketPrice} ETB` : 'FREE'}</span>
      </div>
      <h3 className="font-serif font-bold text-lg text-[#2D1F23] group-hover:text-[#63474D] transition-colors truncate">{evt.title}</h3>
      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 font-light">
        <span className="flex items-center gap-1"><img src="/calendar.webp" alt="Calendar" className="w-3.5 h-3.5 object-contain shrink-0" />{evt.date} • {evt.time}</span>
        <span className="flex items-center gap-1"><img src="/location.webp" alt="Location" className="w-3.5 h-3.5 object-contain shrink-0" />{evt.location}</span>
      </div>
    </div>

    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 border-t lg:border-t-0 pt-3 lg:pt-0 border-gray-100" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center gap-4 text-xs pr-2">
        <div><span className="text-gray-400 block text-[10px]">Registered</span><span className="font-bold text-[#2D1F23]">{evt.registeredCount} / {evt.capacity}</span></div>
        <div><span className="text-gray-400 block text-[10px]">Checked In</span><span className="font-bold text-[#2A7B5F]">{evt.checkedInCount}</span></div>
      </div>

      <div className="flex items-center gap-1.5">
        <button type="button" onClick={(e) => onCopyLink(evt.shareLinkToken, e)} className="p-2 text-gray-500 hover:text-[#63474D] hover:bg-gray-100 rounded-xl transition-colors" title="Copy Registration Link">
          {copiedId === evt.shareLinkToken ? <img src="/tick.webp" alt="Copied" className="w-4 h-4 object-contain shrink-0" /> : <Copy className="w-4 h-4" />}
        </button>
        <Link to={`/organizer/events/${evt.id}/scanner`}><Button variant="accent" size="sm" icon={<QrCode className="w-3.5 h-3.5" />}>Scanner</Button></Link>
        <Link to={`/organizer/exhibitors/${evt.id}`}><Button variant="outline" size="sm" icon={<Store className="w-3.5 h-3.5 text-[#AA767C]" />}>Exhibitors</Button></Link>
        <Link to={`/organizer/events/${evt.id}/attendees`}><Button variant="outline" size="sm" icon={<Award className="w-3.5 h-3.5 text-[#AA767C]" />}>Badges</Button></Link>
        <Link to={`/organizer/reports/${evt.id}`}><Button variant="outline" size="sm" icon={<BarChart3 className="w-3.5 h-3.5 text-[#AA767C]" />}>Report</Button></Link>
        <button type="button" onClick={(e) => onRequestDelete(evt, e)} className="p-2 text-red-600 hover:bg-red-50 hover:border-red-200 border border-transparent rounded-xl transition-all cursor-pointer" title="Delete Event"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  </div>
);

interface EventDeleteModalProps {
  eventToDelete: Event | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const EventDeleteModal: React.FC<EventDeleteModalProps> = ({ eventToDelete, isDeleting, onClose, onConfirm }) => {
  if (!eventToDelete) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={() => !isDeleting && onClose()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-gray-100 z-10 space-y-6 text-center animate-fade-in">
        <div className="w-14 h-14 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto"><AlertTriangle className="w-7 h-7" /></div>
        <div className="space-y-2">
          <h3 className="font-serif text-xl font-bold text-[#2D1F23]">Delete Event</h3>
          <p className="text-xs text-gray-600 leading-relaxed">Are you sure you want to permanently delete <strong className="text-[#2D1F23]">"{eventToDelete.title}"</strong>?</p>
          <div className="bg-red-50 border border-red-200 rounded-2xl p-3 text-left space-y-1 text-xs text-red-800">
            <div className="flex items-center gap-1.5 font-bold"><ShieldAlert className="w-4 h-4 text-red-600 shrink-0" /><span>Important Notice:</span></div>
            <p className="text-[11px] leading-relaxed text-red-700">This will permanently delete this event, its public registration link, all <strong>{eventToDelete.registeredCount} attendee passes</strong>, and associated verification records. This action cannot be undone.</p>
          </div>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="button" disabled={isDeleting} onClick={onClose} className="flex-1 py-2.5 px-4 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors cursor-pointer">Cancel</button>
          <button type="button" disabled={isDeleting} onClick={onConfirm} className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-colors shadow-xs flex items-center justify-center gap-1.5 cursor-pointer">
            {isDeleting ? <span>Deleting...</span> : <><Trash2 className="w-3.5 h-3.5" /><span>Yes, Delete Event</span></>}
          </button>
        </div>
      </div>
    </div>
  );
};
