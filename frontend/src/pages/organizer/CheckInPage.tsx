import React from 'react';
import { useParams } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { api } from '../../services/api';
import { Badge } from '../../components/ui/Badge';
import { validateForm } from '../../utils/validation';
import { checkinNoteFormSchema } from '../../schemas/checkin.schema';
import { ManualAddAttendeeModal } from '../../components/organizer/ManualAddAttendeeModal';
import { useCheckInPage } from '../../components/organizer/check-in/useCheckInPage';
import { CheckInEventBanner } from '../../components/organizer/check-in/CheckInEventBanner';
import { CheckInRosterList } from '../../components/organizer/check-in/CheckInRosterList';
import { CheckInNoteModal } from '../../components/organizer/check-in/CheckInNoteModal';

export const CheckInPage: React.FC = () => {
  const { id } = useParams<{ id?: string }>();
  const c = useCheckInPage(id);

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#63474D]">Door Duty Screen</span>
            <Badge variant="primary" className="text-[10px]">Built for Speed</Badge>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-extrabold text-[#2D1F23]">Check-In Console</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => c.setIsAddModalOpen(true)} className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#63474D] hover:bg-[#523a3f] text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer">
            <UserPlus className="w-4 h-4 text-[#FFA686]" /><span>+ Add User Manually</span>
          </button>

          {c.events.length > 0 && (
            <div className="relative min-w-64">
              <label className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Active Door Event:</label>
              <select value={c.selectedEventId} onChange={(e) => c.handleSelectEvent(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs font-bold text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer">
                {c.events.map((e) => {
                  const status = api.getEventTimeStatus(e);
                  return (
                    <option key={e.id} value={e.id}>
                      {status === 'ongoing' ? '🔴 [ONGOING] ' : status === 'upcoming' ? '⏳ [UPCOMING] ' : '📁 [PAST] '}
                      {e.title} ({e.date})
                    </option>
                  );
                })}
              </select>
            </div>
          )}
        </div>
      </div>

      <CheckInEventBanner
        currentEvent={c.currentEvent} checkedInCount={c.checkedInCount} totalCount={c.totalCount}
        lastActionToast={c.lastActionToast} onDismissToast={() => c.setLastActionToast(null)}
      />

      <CheckInRosterList
        loading={c.loading} filteredRoster={c.filteredRoster} searchQuery={c.searchQuery} setSearchQuery={c.setSearchQuery}
        searchInputRef={c.searchInputRef} actionInProgressId={c.actionInProgressId}
        onOpenNoteModal={(att) => { c.setOrganizerNoteInput(''); c.setNoteModalAttendee(att); }}
        onUndoCheckIn={c.handleUndoCheckIn}
      />

      {c.isAddModalOpen && c.currentEvent && (
        <ManualAddAttendeeModal
          isOpen={c.isAddModalOpen} onClose={() => c.setIsAddModalOpen(false)} event={c.currentEvent}
          onSuccess={() => {
            c.setLastActionToast({ type: 'registered', name: 'Attendee', attendeeId: 'manual' });
            if (c.selectedEventId) c.loadRoster(c.selectedEventId);
          }}
        />
      )}

      <CheckInNoteModal
        attendee={c.noteModalAttendee} organizerNoteInput={c.organizerNoteInput} setOrganizerNoteInput={c.setOrganizerNoteInput}
        noteError={c.noteError} clearNoteError={() => c.setNoteError(null)} isSubmittingNote={c.isSubmittingNote}
        onClose={() => { c.setNoteError(null); c.setNoteModalAttendee(null); }}
        onConfirm={async () => {
          if (!c.noteModalAttendee) return;
          const validation = validateForm(checkinNoteFormSchema, { organizerNote: c.organizerNoteInput.trim() || undefined });
          if (!validation.success) { c.setNoteError(validation.error || 'Invalid note.'); return; }
          c.setIsSubmittingNote(true);
          try { await c.handleMarkAttended(c.noteModalAttendee, c.organizerNoteInput.trim() || undefined); c.setNoteError(null); c.setNoteModalAttendee(null); }
          finally { c.setIsSubmittingNote(false); }
        }}
      />
    </div>
  );
};
