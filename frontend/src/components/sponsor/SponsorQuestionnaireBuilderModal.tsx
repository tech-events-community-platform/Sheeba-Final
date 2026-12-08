import React from 'react';
import { AlertCircle, CheckCircle2, Plus, Save, Sliders, X } from 'lucide-react';
import { useSponsorQuestionnaireBuilder } from './questionnaire/useSponsorQuestionnaireBuilder';
import { QuestionEditorItem } from './questionnaire/QuestionEditorItem';

interface SponsorQuestionnaireBuilderModalProps {
  isOpen: boolean;
  onClose: () => void;
  dealId: string;
  eventTitle?: string;
  onSaved?: () => void;
}

export const SponsorQuestionnaireBuilderModal: React.FC<
  SponsorQuestionnaireBuilderModalProps
> = ({ isOpen, onClose, dealId, eventTitle, onSaved }) => {
  const {
    loading,
    saving,
    error,
    success,
    title,
    setTitle,
    versionNumber,
    questions,
    handleAddQuestion,
    handleRemoveQuestion,
    handleMoveQuestion,
    handleQuestionChange,
    handleOptionChange,
    handleAddOption,
    handleRemoveOption,
    handleSave,
  } = useSponsorQuestionnaireBuilder(isOpen, dealId, eventTitle, onSaved);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 sm:p-6 animate-fade-in">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative bg-white rounded-3xl max-w-3xl w-full shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh] z-10">
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#2D1F23] to-[#402A30] text-white flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-white/10 text-[#FFA686]">
                <Sliders className="w-5 h-5" />
              </span>
              <h3 className="font-serif font-bold text-lg text-white">
                Sponsor Questionnaire Builder
              </h3>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-stone-200">
                v{versionNumber}
              </span>
            </div>
            <p className="text-xs text-stone-300">
              Customize questions asked to checked-in attendees at {eventTitle || 'the event'}.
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

        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-700 uppercase tracking-wider block">
              Questionnaire Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. VIP Partner Attendee Survey"
              className="w-full px-4 py-2.5 bg-stone-50 rounded-xl border border-stone-200 text-sm font-semibold text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#AA767C]"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-stone-600 uppercase tracking-wider">
                Survey Questions ({questions.length})
              </span>
              <button
                type="button"
                onClick={handleAddQuestion}
                className="px-3 py-1.5 rounded-xl bg-[#63474D]/10 hover:bg-[#63474D]/20 text-[#63474D] text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Question</span>
              </button>
            </div>

            {loading ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-8 h-8 border-3 border-[#63474D] border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs text-stone-500">Loading questionnaire template...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {questions.map((q, idx) => (
                  <QuestionEditorItem
                    key={q.id || idx}
                    q={q}
                    idx={idx}
                    totalCount={questions.length}
                    onMove={handleMoveQuestion}
                    onRemove={handleRemoveQuestion}
                    onChange={handleQuestionChange}
                    onOptionChange={handleOptionChange}
                    onAddOption={handleAddOption}
                    onRemoveOption={handleRemoveOption}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5 bg-stone-50 border-t border-stone-200 flex items-center justify-between">
          <p className="text-[11px] text-stone-500">
            Historical integrity: Saving creates an immutable snapshot for attendee responses.
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-white border border-stone-200 text-stone-700 hover:bg-stone-100 font-semibold text-xs cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={saving || loading}
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md hover:shadow-lg transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Questionnaire'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
