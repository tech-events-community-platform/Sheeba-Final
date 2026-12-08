import React from 'react';
import { AlertCircle, Check, Sparkles, Trash2, X } from 'lucide-react';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem, BadgeCode } from '../../../types/attendance';
import { Button } from '../../ui/Button';

interface EventActionModalsProps {
  event: Event;
  approvalActionMsg: string | null;
  onCloseApprovalMsg: () => void;
  deleteConfirmToast: AttendeeRosterItem | null;
  onCancelDeleteAttendee: () => void;
  onConfirmDeleteAttendee: (att: AttendeeRosterItem) => void;
  isDeletingAttendee: boolean;
  isDeleteEventModalOpen: boolean;
  onCancelDeleteEvent: () => void;
  onConfirmDeleteEvent: () => void;
  isDeletingEvent: boolean;
  awardingAttendee: AttendeeRosterItem | null;
  onCancelAward: () => void;
  selectedBadgeCode: BadgeCode;
  setSelectedBadgeCode: (code: BadgeCode) => void;
  isSubmittingAward: boolean;
  onConfirmAward: () => void;
}

export const EventActionModals: React.FC<EventActionModalsProps> = ({
  event, approvalActionMsg, onCloseApprovalMsg,
  deleteConfirmToast, onCancelDeleteAttendee, onConfirmDeleteAttendee, isDeletingAttendee,
  isDeleteEventModalOpen, onCancelDeleteEvent, onConfirmDeleteEvent, isDeletingEvent,
  awardingAttendee, onCancelAward, selectedBadgeCode, setSelectedBadgeCode, isSubmittingAward, onConfirmAward,
}) => (
  <>
    {approvalActionMsg && (
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-fade-in">
        <div className="bg-[#2D1F23] text-white px-4.5 py-3 rounded-2xl shadow-2xl border border-emerald-500/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs"><Check className="w-4 h-4 text-emerald-400 shrink-0" /><span>{approvalActionMsg}</span></div>
          <button type="button" onClick={onCloseApprovalMsg} className="text-gray-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      </div>
    )}

    {deleteConfirmToast && (
      <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-full px-4 animate-fade-in">
        <div className="bg-[#2D1F23] text-white p-4.5 rounded-3xl shadow-2xl border border-red-500/30 space-y-3 backdrop-blur-md">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <div className="p-2 bg-red-500/20 text-red-400 rounded-xl shrink-0 mt-0.5"><AlertCircle className="w-4 h-4" /></div>
              <div>
                <h4 className="font-serif font-bold text-sm text-white">Remove Attendee from Event?</h4>
                <p className="text-xs text-gray-300 mt-0.5 leading-relaxed">
                  Are you sure you want to remove <strong className="text-white">{deleteConfirmToast.name}</strong> ({deleteConfirmToast.email}) from this event?
                </p>
              </div>
            </div>
            <button type="button" onClick={onCancelDeleteAttendee} className="p-1 text-gray-400 hover:text-white rounded-lg transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/10">
            <button type="button" onClick={onCancelDeleteAttendee} disabled={isDeletingAttendee} className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-gray-200 transition-colors cursor-pointer">Cancel</button>
            <button type="button" onClick={() => onConfirmDeleteAttendee(deleteConfirmToast)} disabled={isDeletingAttendee} className="px-4 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5">
              {isDeletingAttendee ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              <span>{isDeletingAttendee ? 'Removing...' : 'Confirm Remove'}</span>
            </button>
          </div>
        </div>
      </div>
    )}

    {isDeleteEventModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
        <div className="bg-[#2D1F23] text-white p-6 rounded-3xl max-w-md w-full shadow-2xl border border-red-500/30 space-y-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-red-500/20 text-red-400 rounded-2xl shrink-0"><AlertCircle className="w-5 h-5" /></div>
            <div>
              <h4 className="font-serif font-bold text-base text-white">Permanently Delete Event?</h4>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                Are you sure you want to delete <strong className="text-white">"{event.title}"</strong>? This will permanently remove the event, its roster, passes, and all associated reports.
              </p>
            </div>
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/10">
            <button type="button" onClick={onCancelDeleteEvent} disabled={isDeletingEvent} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-gray-200 transition-colors cursor-pointer">Cancel</button>
            <button type="button" onClick={onConfirmDeleteEvent} disabled={isDeletingEvent} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5">
              {isDeletingEvent ? <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
              <span>{isDeletingEvent ? 'Deleting...' : 'Confirm Delete'}</span>
            </button>
          </div>
        </div>
      </div>
    )}

    {awardingAttendee && (
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <div onClick={() => !isSubmittingAward && onCancelAward()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
        <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in">
          <div className="flex items-start justify-between pb-3 border-b border-gray-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">Award Verified Badge</span>
              <h3 className="font-serif font-bold text-xl text-[#2D1F23]">{awardingAttendee.name}</h3>
              <p className="text-xs text-gray-500">{event.title} • Floor status: Attended (Verified)</p>
            </div>
          </div>
          <div className="space-y-3">
            <label className="text-xs font-bold text-[#2D1F23] block">Select Higher-Tier Badge Type:</label>
            <div className="grid grid-cols-3 gap-2.5">
              {([
                { code: 'participant' as BadgeCode, label: 'Participant', icon: '🎖️' },
                { code: 'winner' as BadgeCode, label: 'Winner', icon: '🏆' },
                { code: 'speaker' as BadgeCode, label: 'Speaker', icon: '🎤' },
              ]).map((b) => (
                <button key={b.code} type="button" onClick={() => setSelectedBadgeCode(b.code)} className={`p-3.5 rounded-2xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${selectedBadgeCode === b.code ? 'border-[#63474D] bg-[#63474D]/10 text-[#63474D] font-bold shadow-xs' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                  <span className="text-2xl">{b.icon}</span><span className="text-xs">{b.label}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3">
            <button type="button" onClick={onCancelAward} disabled={isSubmittingAward} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
            <Button onClick={onConfirmAward} isLoading={isSubmittingAward} variant="primary" size="sm" icon={<Sparkles className="w-4 h-4" />}>Confirm & Issue Badge</Button>
          </div>
        </div>
      </div>
    )}
  </>
);
