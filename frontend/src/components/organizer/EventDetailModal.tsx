import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, ExternalLink, ShieldCheck, X } from 'lucide-react';
import type { Event } from '../../types/event';
import { Badge } from '../ui/Badge';
import { EditEventQuestionsModal } from './EditEventQuestionsModal';
import { EditEventModal } from './EditEventModal';
import { EventDetailMetricsTable } from './events-list/EventDetailMetricsTable';

interface EventDetailModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onDeleteClick?: (event: Event) => void;
  onEventUpdated?: (updatedEvent: Event) => void;
}

export const EventDetailModal: React.FC<EventDetailModalProps> = ({
  event, isOpen, onClose, onDeleteClick, onEventUpdated,
}) => {
  const [copied, setCopied] = useState(false);
  const [isEditQuestionsOpen, setIsEditQuestionsOpen] = useState(false);
  const [isEditEventOpen, setIsEditEventOpen] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<Event | null>(event);

  useEffect(() => { setCurrentEvent(event); }, [event]);
  if (!isOpen || !event || !currentEvent) return null;

  const publicUrl = `${window.location.origin}/e/${currentEvent.shareLinkToken}`;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-gray-100 z-10 space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge variant="primary" className="uppercase font-mono text-[10px]">{event.type}</Badge>
              <Badge variant={event.status === 'open' ? 'success' : 'gray'}>{event.status === 'open' ? 'Registration Active' : event.status}</Badge>
              <span className="text-xs font-bold text-[#C84B18]">{event.isPaid ? `${event.ticketPrice} ETB` : 'FREE'}</span>
            </div>
            <h2 className="font-serif font-bold text-xl sm:text-2xl text-sheeba-dark leading-tight pt-1">{event.title}</h2>
            <p className="text-xs text-gray-500 font-light">Organized by {event.organizerName} • Event ID: <span className="font-mono">{event.id}</span></p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <EventDetailMetricsTable
          event={event} currentEvent={currentEvent}
          onEditEvent={() => setIsEditEventOpen(true)} onEditQuestions={() => setIsEditQuestionsOpen(true)} onClose={onClose}
        />

        <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-600 font-light truncate w-full sm:w-auto">
            <ShieldCheck className="w-4 h-4 text-[#2A7B5F] shrink-0" /><span className="truncate font-mono text-[11px]">{publicUrl}</span>
          </div>
          <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
            <button type="button" onClick={() => { navigator.clipboard.writeText(publicUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-sheeba-dark text-xs font-semibold transition-colors cursor-pointer">
              {copied ? <img src="/tick.webp" alt="Copied" className="w-3.5 h-3.5 object-contain shrink-0" /> : <Copy className="w-3.5 h-3.5 text-[#C84B18]" />}
              <span>{copied ? 'Copied' : 'Copy Link'}</span>
            </button>
            <Link to={`/e/${event.shareLinkToken}`} target="_blank" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sheeba-purple text-white text-xs font-semibold hover:bg-sheeba-indigo transition-colors">
              <span>Public Form</span><ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {onDeleteClick && (
          <div className="pt-2 border-t border-gray-100 flex justify-end">
            <button type="button" onClick={() => { onClose(); onDeleteClick(currentEvent); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer">
              <span>Delete This Event</span>
            </button>
          </div>
        )}
      </div>

      <EditEventQuestionsModal
        event={currentEvent} isOpen={isEditQuestionsOpen} onClose={() => setIsEditQuestionsOpen(false)}
        onQuestionsUpdated={(updatedQuestions) => {
          const updated = { ...currentEvent, customQuestions: updatedQuestions };
          setCurrentEvent(updated);
          onEventUpdated?.(updated);
        }}
      />
      <EditEventModal
        event={currentEvent} isOpen={isEditEventOpen} onClose={() => setIsEditEventOpen(false)}
        onEventUpdated={(updated) => { setCurrentEvent(updated); onEventUpdated?.(updated); }}
      />
    </div>
  );
};
