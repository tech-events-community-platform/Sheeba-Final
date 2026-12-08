import React from 'react';
import { HelpCircle, Plus, Trash2, X } from 'lucide-react';
import type { QuestionType } from '../../../types/event';
import type { QuestionDraft } from './useCreateEventQuestions';

interface EventQuestionsBuilderSectionProps {
  includeDefaultQuestions: boolean;
  onToggleDefaultQuestions: () => void;
  questions: QuestionDraft[];
  onAddQuestion: () => void;
  onRemoveQuestion: (id: string) => void;
  onTextChange: (id: string, text: string) => void;
  onTypeChange: (id: string, type: QuestionType) => void;
  onRequiredChange: (id: string, req: boolean) => void;
  onAddOption: (qId: string) => void;
  onOptionChange: (qId: string, idx: number, val: string) => void;
  onRemoveOption: (qId: string, idx: number) => void;
}

export const EventQuestionsBuilderSection: React.FC<EventQuestionsBuilderSectionProps> = ({
  includeDefaultQuestions, onToggleDefaultQuestions, questions,
  onAddQuestion, onRemoveQuestion, onTextChange, onTypeChange, onRequiredChange,
  onAddOption, onOptionChange, onRemoveOption,
}) => (
  <div className="space-y-4 pt-6 border-t border-gray-100">
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div>
        <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2"><HelpCircle className="w-4 h-4 text-[#63474D]" />Registration Questions</h2>
        <p className="text-xs text-[#756366] mt-0.5">Customize the questions and answer types (text, choice options, multi-tick) for attendees.</p>
      </div>
      <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center bg-[#FAF7F5] border border-[#E8DDD7] px-3 py-1.5 rounded-2xl">
        <span className="text-xs font-semibold text-[#2D1F23]">{includeDefaultQuestions ? 'Default questions on' : 'Default questions off'}</span>
        <button type="button" role="switch" aria-checked={includeDefaultQuestions} onClick={onToggleDefaultQuestions} className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${includeDefaultQuestions ? 'bg-[#63474D]' : 'bg-gray-300'}`} title={includeDefaultQuestions ? '4 default organization questions included' : 'Default questions excluded (write your own)'}>
          <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${includeDefaultQuestions ? 'translate-x-4' : 'translate-x-0'}`} />
        </button>
      </div>
    </div>

    <div className="space-y-4">
      {questions.length === 0 ? (
        <div className="p-6 bg-[#FAF7F5] border border-dashed border-[#E8DDD7] rounded-2xl text-center space-y-2">
          <p className="text-xs text-[#756366]">No questions added for this event. Click below to add custom questions.</p>
        </div>
      ) : (
        questions.map((q, idx) => (
          <div key={q.id} className="p-4 sm:p-5 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2"><span className="text-xs font-bold text-[#63474D] font-mono">Q{idx + 1}</span><span className="text-xs font-semibold text-[#2D1F23]">Question Details</span></div>
              <button type="button" onClick={() => onRemoveQuestion(q.id)} className="p-1.5 text-gray-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer" title="Remove Question"><Trash2 className="w-4 h-4" /></button>
            </div>
            <div className="space-y-2">
              <input type="text" placeholder="Enter question text (e.g. What is your experience level? Or GitHub URL)..." value={q.questionText} onChange={(e) => onTextChange(q.id, e.target.value)} className="w-full px-3.5 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-[11px] font-bold text-[#756366]">Answer Type:</span>
                <select value={q.type} onChange={(e) => onTypeChange(q.id, e.target.value as QuestionType)} className="px-2.5 py-1.5 bg-white border border-[#E8DDD7] rounded-lg text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]">
                  <option value="text">Text Answer (Free text field)</option>
                  <option value="choice">Single Choice (Radio selection)</option>
                  <option value="multi_choice">Multiple Choice (Checkboxes / Multi-tick)</option>
                </select>
                <label className="flex items-center gap-2 text-xs text-[#756366] cursor-pointer ml-auto">
                  <input type="checkbox" checked={q.isRequired} onChange={(e) => onRequiredChange(q.id, e.target.checked)} className="rounded text-[#63474D]" />
                  <span>Required response</span>
                </label>
              </div>
              {(q.type === 'choice' || q.type === 'multi_choice') && (
                <div className="mt-3 p-3 bg-white rounded-xl border border-[#E8DDD7] space-y-2.5">
                  <span className="text-[10px] font-bold text-[#756366] uppercase tracking-wider block">
                    {q.type === 'choice' ? 'Single Choice Options' : 'Multiple Choice / Multi-Tick Options'}
                  </span>
                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 font-mono w-4 text-center">{q.type === 'choice' ? '○' : '□'}</span>
                        <input type="text" value={opt} onChange={(e) => onOptionChange(q.id, optIdx, e.target.value)} placeholder={`Option ${optIdx + 1}`} className="flex-1 px-3 py-1.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-lg text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                        {q.options.length > 1 && (
                          <button type="button" onClick={() => onRemoveOption(q.id, optIdx)} className="p-1 text-gray-400 hover:text-red-500 rounded cursor-pointer" title="Remove option"><X className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => onAddOption(q.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#63474D] hover:underline cursor-pointer pt-1"><Plus className="w-3.5 h-3.5" /><span>Add Option</span></button>
                </div>
              )}
            </div>
          </div>
        ))
      )}

      <button type="button" onClick={onAddQuestion} className="w-full py-4 px-4 bg-[#FAF7F5] hover:bg-[#F3ECE8] border-2 border-dashed border-[#AA767C]/50 hover:border-[#63474D] rounded-2xl text-xs sm:text-sm font-bold text-[#63474D] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-2xs group">
        <Plus className="w-4 h-4 text-[#AA767C] group-hover:text-[#63474D] transition-colors" /><span>+ Add Question</span>
      </button>
    </div>
  </div>
);
