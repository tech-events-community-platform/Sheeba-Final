import React from 'react';
import { AlertCircle, ChevronRight, Clock, Copy, Trash2 } from 'lucide-react';
import type { Event } from '../../../types/event';
import { Badge } from '../../ui/Badge';

interface OrganizerEventRowCardProps {
  evt: Event;
  state: 'ongoing' | 'upcoming' | 'past';
  countLabel: string;
  copiedId: string | null;
  onNavigate: (id: string) => void;
  onCopyLink: (token: string, e: React.MouseEvent) => void;
  onRequestDelete: (evt: Event) => void;
}

export const OrganizerEventRowCard: React.FC<OrganizerEventRowCardProps> = ({
  evt, state, countLabel, copiedId, onNavigate, onCopyLink, onRequestDelete,
}) => {
  const posterImage = evt.posterImageUrl || evt.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80';
  return (
    <div onClick={() => onNavigate(evt.id)} className="bg-white rounded-2xl border border-gray-200 shadow-2xs hover:border-[#63474D] hover:shadow-xs transition-all overflow-hidden flex flex-row items-stretch cursor-pointer group h-28 sm:h-28">
      <div className="w-28 sm:w-36 md:w-40 h-full shrink-0 overflow-hidden relative bg-[#FAF7F5] border-r border-gray-100 flex items-center justify-center">
        <img src={posterImage} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover blur-md scale-110 opacity-30 select-none pointer-events-none" />
        <img src={posterImage} alt={evt.title} className="relative z-10 w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" />
      </div>

      <div className="flex-1 px-3.5 sm:px-4 py-2 flex flex-col justify-between min-w-0">
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-serif font-bold text-sm sm:text-base text-[#2D1F23] group-hover:text-[#63474D] transition-colors truncate">{evt.title}</h3>
          <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
            <button type="button" onClick={(e) => onCopyLink(evt.shareLinkToken, e)} className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FAF7F5] border border-gray-200 hover:bg-gray-100 rounded-lg text-xs font-semibold text-[#2D1F23] transition-colors cursor-pointer" title="Copy Registration Link">
              {copiedId === evt.shareLinkToken ? <><img src="/tick.webp" alt="Copied" className="w-3.5 h-3.5 object-contain shrink-0" /><span className="text-[11px] text-[#2A7B5F]">copied!</span></>
                : <><Copy className="w-3.5 h-3.5 text-[#AA767C]" /><span className="text-[11px]">link</span></>}
            </button>
            <button type="button" onClick={(e) => { e.stopPropagation(); onRequestDelete(evt); }} className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer" title={`Delete event "${evt.title}"`}>
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <div className="hidden sm:flex items-center text-[#AA767C] group-hover:text-[#63474D] group-hover:translate-x-0.5 transition-all"><ChevronRight className="w-4 h-4" /></div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="primary" className="uppercase font-mono text-[9px] py-0.5 px-2">{evt.type}</Badge>
          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${state === 'ongoing' ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse' : state === 'upcoming' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-gray-100 text-gray-700 border border-gray-200'}`}>
            {state === 'ongoing' ? '● Ongoing Today' : state === 'upcoming' ? 'Upcoming' : 'Past Event'}
          </span>
          <span className="text-xs font-semibold text-[#63474D]">{countLabel}</span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[11px] text-[#756366] font-normal pt-1 border-t border-gray-100">
          <span className="flex items-center gap-1"><img src="/calendar.webp" alt="Calendar" className="w-3 h-3 object-contain shrink-0" />{evt.date}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-[#AA767C]" />{evt.time || `${evt.startTime} - ${evt.endTime}`}</span>
          <span className="flex items-center gap-1 truncate"><img src="/location.webp" alt="Location" className="w-3.5 h-3.5 object-contain shrink-0" />{evt.location}</span>
        </div>
      </div>
    </div>
  );
};

interface DeleteOrganizerEventModalProps {
  target: Event | null;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DeleteOrganizerEventModal: React.FC<DeleteOrganizerEventModalProps> = ({
  target, isDeleting, onCancel, onConfirm,
}) => {
  if (!target) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#2D1F23] text-white p-6 rounded-3xl max-w-md w-full shadow-2xl border border-red-500/30 space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-red-500/20 text-red-400 rounded-2xl shrink-0"><AlertCircle className="w-5 h-5" /></div>
          <div>
            <h4 className="font-serif font-bold text-base text-white">Permanently Delete Event?</h4>
            <p className="text-xs text-gray-300 mt-1 leading-relaxed">Are you sure you want to delete <strong className="text-white">"{target.title}"</strong>? This will permanently remove the event, its roster, passes, and all associated reports.</p>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
          <button type="button" onClick={onCancel} disabled={isDeleting} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-gray-200 transition-colors cursor-pointer">Cancel</button>
          <button type="button" onClick={onConfirm} disabled={isDeleting} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5">
            {isDeleting ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
