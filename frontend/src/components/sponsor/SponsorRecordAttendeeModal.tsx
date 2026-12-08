import React from 'react';
import { AlertCircle, CheckCircle2, ClipboardEdit, Clock, Save, X } from 'lucide-react';
import type { ISponsorCheckedInAttendeeItem } from '../../types/sponsorship';
import { useRecordAttendeeForm } from './attendees/useRecordAttendeeForm';
import { AttendeeQuestionInput } from './attendees/AttendeeQuestionInput';

interface SponsorRecordAttendeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  dealId: string;
  eventTitle?: string;
  attendee: ISponsorCheckedInAttendeeItem | null;
  onRecordedSuccess?: (attendeeId: string) => void;
}

export const SponsorRecordAttendeeModal: React.FC<SponsorRecordAttendeeModalProps> = ({
  isOpen,
  onClose,
  dealId,
  eventTitle,
  attendee,
  onRecordedSuccess,
}) => {
  const {
    loading,
    submitting,
    error,
    success,
    questions,
    answers,
    previouslyRecorded,
    handleInputChange,
    handleCheckboxToggle,
    handleSubmit,
  } = useRecordAttendeeForm(isOpen, dealId, attendee, onClose, onRecordedSuccess);

  if (!isOpen || !attendee) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh] z-10">
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#2D1F23] to-[#402A30] text-white flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-white/10 text-[#FFA686]">
                <ClipboardEdit className="w-5 h-5" />
              </span>
              <h3 className="font-serif font-bold text-lg text-white">Record Attendee Response</h3>
              {previouslyRecorded && (
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  Recorded ✓
                </span>
              )}
            </div>
            <p className="text-xs text-stone-300 truncate max-w-md">
              {eventTitle || 'Event Activation'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Attendee Context Banner */}
        <div className="bg-[#FAF7F5] border-b border-stone-200 px-5 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#63474D]/15 text-[#63474D] font-bold text-xs flex items-center justify-center">
              {attendee.attendee_name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>
            <div>
              <h4 className="text-xs sm:text-sm font-bold text-stone-900">
                {attendee.attendee_name}
              </h4>
              <p className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                Verified door check-in
              </p>
            </div>
          </div>

          {attendee.checked_in_at && (
            <span className="text-[11px] text-stone-500 flex items-center gap-1">
              <Clock className="w-3 h-3 text-stone-400" />
              {new Date(attendee.checked_in_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          )}
        </div>

        {error && (
          <div className="px-5 py-3 bg-red-50 border-b border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="px-5 py-3 bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {loading ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs text-stone-500">Loading attendee questionnaire...</p>
            </div>
          ) : questions.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-xs text-stone-500">No questions found in this questionnaire.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {questions.map((q, idx) => (
                <AttendeeQuestionInput
                  key={q.id || idx}
                  q={q}
                  idx={idx}
                  answerVal={answers[q.id]}
                  onInputChange={handleInputChange}
                  onCheckboxToggle={handleCheckboxToggle}
                />
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-stone-200 flex items-center justify-between">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 font-semibold text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || loading}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>
                {submitting
                  ? 'Saving...'
                  : previouslyRecorded
                  ? 'Update Response'
                  : 'Save Response'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
