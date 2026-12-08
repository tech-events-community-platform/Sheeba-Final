import React from 'react';
import { AlertCircle, X } from 'lucide-react';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem, BadgeCode } from '../../../types/attendance';
import { Button } from '../../ui/Button';

interface ApproveBadgeModalProps {
  isOpen: boolean;
  modalMode: 'single' | 'bulk';
  selectedCount: number;
  targetAttendee: AttendeeRosterItem | null;
  selectedAttendeesList: AttendeeRosterItem[];
  currentEvent: Event | null;
  selectedBadgeCode: BadgeCode;
  setSelectedBadgeCode: (code: BadgeCode) => void;
  organizerNote: string;
  setOrganizerNote: (v: string) => void;
  modalError: string | null;
  isSubmittingAward: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

const BADGE_OPTIONS: { code: BadgeCode; label: string; image: string; description: string }[] = [
  { code: 'participant', label: 'Participant', image: '/badges/participant-badge.webp', description: 'Awarded for active project submission and verified participation.' },
  { code: 'winner', label: 'Winner', image: '/badges/hackathon-winner-badge.webp', description: 'Awarded for podium placement and competitive track achievements.' },
  { code: 'speaker', label: 'Speaker', image: '/badges/speaker-badge.webp', description: 'Awarded to keynote speakers, workshop hosts, and mentors.' },
];

export const ApproveBadgeModal: React.FC<ApproveBadgeModalProps> = ({
  isOpen, modalMode, selectedCount, targetAttendee, selectedAttendeesList, currentEvent,
  selectedBadgeCode, setSelectedBadgeCode, organizerNote, setOrganizerNote, modalError, isSubmittingAward, onClose, onConfirm,
}) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={() => !isSubmittingAward && onClose()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in">
        <div className="flex items-start justify-between pb-3 border-b border-gray-100">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">
              {modalMode === 'bulk' ? `Bulk Badge Approval (${selectedCount} Users)` : 'Approve Badge'}
            </span>
            <h3 className="font-serif font-bold text-xl text-[#2D1F23]">
              {modalMode === 'bulk' ? `${selectedCount} Selected Attendees` : targetAttendee?.name}
            </h3>
            <p className="text-xs text-gray-500">{currentEvent?.title}</p>
          </div>
          <button type="button" onClick={() => !isSubmittingAward && onClose()} className="p-1 text-gray-400 hover:text-gray-600 rounded-lg"><X className="w-5 h-5" /></button>
        </div>

        {modalMode === 'bulk' && (
          <div className="p-3 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] block">Selected Attendees ({selectedAttendeesList.length}):</span>
            <p className="text-xs text-[#2D1F23] font-medium leading-relaxed">
              {selectedAttendeesList.slice(0, 5).map((a) => a.name).join(', ')}
              {selectedAttendeesList.length > 5 && ` and ${selectedAttendeesList.length - 5} more...`}
            </p>
          </div>
        )}

        <div className="space-y-4">
          {modalError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-600 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" /><span>{modalError}</span>
            </div>
          )}

          <label className="text-xs font-bold text-[#2D1F23] block">Choose Badge Type to Approve:</label>
          <div className="flex flex-col gap-3">
            {BADGE_OPTIONS.map((b) => {
              const isSelected = selectedBadgeCode === b.code;
              return (
                <div key={b.code} onClick={() => setSelectedBadgeCode(b.code)} className={`flex items-center gap-4 p-3 rounded-2xl cursor-pointer transition-all ${isSelected ? 'bg-[#FAF7F5] border-2 border-[#63474D]' : 'border border-gray-200 hover:border-gray-300'}`}>
                  <img src={b.image} alt={`${b.label} Badge`} className="w-16 h-16 sm:w-18 sm:h-18 object-contain rounded-xl shrink-0" />
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <h4 className="font-serif font-bold text-base text-[#2D1F23]">{b.label}</h4>
                      {isSelected && <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D] bg-[#63474D]/10 px-2 py-0.5 rounded-md">Selected</span>}
                    </div>
                    <p className="text-xs text-gray-500 leading-snug">{b.description}</p>
                  </div>
                  <div className="shrink-0 pr-1">
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-[#63474D] bg-[#63474D]' : 'border-gray-300'}`}>
                      {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-[#2D1F23] flex items-center justify-between">
              <span>Organizer Citation / Note (Optional):</span><span className="text-[10px] font-normal text-gray-400">Max 1000 characters</span>
            </label>
            <textarea value={organizerNote} onChange={(e) => setOrganizerNote(e.target.value)} placeholder="e.g. Completed frontend hackathon track, 1st place winner, keynote speaker..." rows={2} maxLength={1000} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
          </div>
        </div>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
          <button type="button" onClick={onClose} disabled={isSubmittingAward} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
          <Button onClick={onConfirm} isLoading={isSubmittingAward} variant="primary" size="sm">
            {modalMode === 'bulk' ? `Confirm & Approve Badges (${selectedCount})` : 'Confirm & Approve Badge'}
          </Button>
        </div>
      </div>
    </div>
  );
};
