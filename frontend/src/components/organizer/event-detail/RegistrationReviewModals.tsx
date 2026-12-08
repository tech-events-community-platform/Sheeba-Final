import React from 'react';
import { Check, X } from 'lucide-react';
import type { Event } from '../../../types/event';
import type { AttendeeRosterItem } from '../../../types/attendance';
import { Button } from '../../ui/Button';

interface RegistrationReviewModalsProps {
  event: Event;
  selectedAnswersAttendee: AttendeeRosterItem | null;
  onCloseAnswers: () => void;
  onApproveFromAnswers: (att: AttendeeRosterItem) => void;
  onRejectFromAnswers: (att: AttendeeRosterItem) => void;
  rejectingAttendee: AttendeeRosterItem | null;
  onCloseReject: () => void;
  rejectionReason: string;
  setRejectionReason: (v: string) => void;
  isSubmittingReject: boolean;
  onConfirmReject: () => void;
}

export const RegistrationReviewModals: React.FC<RegistrationReviewModalsProps> = ({
  event, selectedAnswersAttendee, onCloseAnswers, onApproveFromAnswers, onRejectFromAnswers,
  rejectingAttendee, onCloseReject, rejectionReason, setRejectionReason, isSubmittingReject, onConfirmReject,
}) => (
  <>
    {selectedAnswersAttendee && (
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <div onClick={onCloseAnswers} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
        <div className="relative bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 animate-fade-in">
          <div className="flex items-start justify-between pb-3 border-b border-gray-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#63474D]">Registration Answers</span>
              <h3 className="font-serif font-bold text-xl text-[#2D1F23]">{selectedAnswersAttendee.name}</h3>
              <p className="text-xs text-gray-500">{selectedAnswersAttendee.email} • {selectedAnswersAttendee.status || 'Registered'}</p>
            </div>
            <button type="button" onClick={onCloseAnswers} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
          </div>

          <div className="space-y-3.5 max-h-[60vh] overflow-y-auto pr-1">
            {selectedAnswersAttendee.answers && Object.keys(selectedAnswersAttendee.answers).length > 0 ? (
              Object.entries(selectedAnswersAttendee.answers).map(([questionKey, answer], idx) => {
                const matchedQuestion = event?.customQuestions?.find((q) => q.id === questionKey);
                return (
                  <div key={idx} className="p-3.5 bg-[#FAF7F5] rounded-xl border border-[#E8DDD7] space-y-1.5">
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-xs font-bold text-[#63474D] bg-[#63474D]/10 px-1.5 py-0.5 rounded shrink-0">Q{idx + 1}</span>
                      {matchedQuestion?.questionText && <span className="text-xs font-bold text-[#2D1F23] pt-0.5 leading-snug">{matchedQuestion.questionText}</span>}
                    </div>
                    <p className="text-xs text-[#63474D] font-medium leading-relaxed pl-1">{answer || <span className="italic text-gray-400">No answer provided</span>}</p>
                  </div>
                );
              })
            ) : (
              <div className="py-6 text-center text-xs text-gray-400 space-y-1">
                <p className="font-medium text-gray-600">No Custom Answers</p>
                <p className="text-[11px] text-gray-400">No custom questionnaire responses were required or provided during registration.</p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
            {selectedAnswersAttendee.approvalStatus === 'pending' ? (
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => onApproveFromAnswers(selectedAnswersAttendee)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-all cursor-pointer">
                  <Check className="w-3.5 h-3.5" /><span>Approve Application</span>
                </button>
                <button type="button" onClick={() => onRejectFromAnswers(selectedAnswersAttendee)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-all cursor-pointer">
                  <X className="w-3.5 h-3.5" /><span>Decline</span>
                </button>
              </div>
            ) : <div />}
            <Button onClick={onCloseAnswers} variant="outline" size="sm">Close</Button>
          </div>
        </div>
      </div>
    )}

    {rejectingAttendee && (
      <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
        <div onClick={() => !isSubmittingReject && onCloseReject()} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
        <div className="relative bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-4 animate-fade-in">
          <div className="flex items-start justify-between pb-3 border-b border-gray-100">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-red-600">Decline Registration</span>
              <h3 className="font-serif font-bold text-lg text-[#2D1F23]">Reject Application</h3>
              <p className="text-xs text-gray-500">{rejectingAttendee.name} ({rejectingAttendee.email})</p>
            </div>
            <button type="button" onClick={onCloseReject} className="p-1.5 text-gray-400 hover:text-gray-700 rounded-lg cursor-pointer"><X className="w-4 h-4" /></button>
          </div>
          <div className="space-y-3">
            <p className="text-xs text-gray-600 leading-relaxed">
              Are you sure you want to decline this registration? An email notification will be sent to the attendee informing them that their application was not approved.
            </p>
            <div>
              <label className="block text-xs font-bold text-[#2D1F23] mb-1">Reason / Feedback (Optional)</label>
              <textarea rows={3} placeholder="e.g. Prerequisites not met, capacity reached, or duplicate entry..." value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} className="w-full px-3.5 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-red-500 resize-none" />
            </div>
          </div>
          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
            <button type="button" onClick={onCloseReject} disabled={isSubmittingReject} className="px-4 py-2 rounded-xl border border-gray-200 text-gray-600 text-xs font-semibold hover:bg-gray-50 cursor-pointer">Cancel</button>
            <button type="button" onClick={onConfirmReject} disabled={isSubmittingReject} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-xs cursor-pointer disabled:opacity-50">
              {isSubmittingReject ? 'Declining...' : 'Confirm Decline'}
            </button>
          </div>
        </div>
      </div>
    )}
  </>
);
