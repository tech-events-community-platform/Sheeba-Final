import React from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2, X } from 'lucide-react';
import type {
  ISponsorQuestionnaireQuestion,
  SponsorQuestionType,
} from '../../../types/sponsorship';

interface QuestionEditorItemProps {
  q: ISponsorQuestionnaireQuestion;
  idx: number;
  totalCount: number;
  onMove: (idx: number, direction: 'UP' | 'DOWN') => void;
  onRemove: (idx: number) => void;
  onChange: (idx: number, field: keyof ISponsorQuestionnaireQuestion, val: any) => void;
  onOptionChange: (qIdx: number, optIdx: number, val: string) => void;
  onAddOption: (qIdx: number) => void;
  onRemoveOption: (qIdx: number, optIdx: number) => void;
}

export const QuestionEditorItem: React.FC<QuestionEditorItemProps> = ({
  q,
  idx,
  totalCount,
  onMove,
  onRemove,
  onChange,
  onOptionChange,
  onAddOption,
  onRemoveOption,
}) => (
  <div className="p-4 sm:p-5 rounded-2xl border border-stone-200 bg-stone-50/50 space-y-4 transition-all hover:border-stone-300">
    <div className="flex items-start justify-between gap-3">
      <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-stone-200 text-stone-700">
        #{idx + 1}
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={idx === 0}
          onClick={() => onMove(idx, 'UP')}
          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200 disabled:opacity-30 cursor-pointer"
          title="Move up"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
        <button
          type="button"
          disabled={idx === totalCount - 1}
          onClick={() => onMove(idx, 'DOWN')}
          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-stone-200 disabled:opacity-30 cursor-pointer"
          title="Move down"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onRemove(idx)}
          className="p-1.5 rounded-lg text-red-400 hover:text-red-700 hover:bg-red-50 cursor-pointer ml-1"
          title="Delete question"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      <div className="sm:col-span-2 space-y-1">
        <label className="text-[11px] font-semibold text-stone-500">Question Prompt</label>
        <input
          type="text"
          value={q.question}
          onChange={(e) => onChange(idx, 'question', e.target.value)}
          placeholder="Type your question..."
          className="w-full px-3 py-2 bg-white rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#AA767C]"
        />
      </div>

      <div className="space-y-1">
        <label className="text-[11px] font-semibold text-stone-500">Answer Type</label>
        <select
          value={q.type}
          onChange={(e) => onChange(idx, 'type', e.target.value as SponsorQuestionType)}
          className="w-full px-3 py-2 bg-white rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#AA767C]"
        >
          <option value="SHORT_TEXT">Short Text</option>
          <option value="LONG_TEXT">Long Text / Paragraph</option>
          <option value="SINGLE_CHOICE">Single Choice (Radio)</option>
          <option value="MULTIPLE_CHOICE">Multiple Choice (Checkboxes)</option>
          <option value="RATING">Rating Scale (1-5)</option>
        </select>
      </div>
    </div>

    {(q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE') && (
      <div className="p-3 bg-white rounded-xl border border-stone-200 space-y-2">
        <label className="text-[11px] font-bold text-stone-500 uppercase tracking-wider block">
          Answer Choices
        </label>
        <div className="space-y-2">
          {(q.options || []).map((opt, optIdx) => (
            <div key={optIdx} className="flex items-center gap-2">
              <span className="w-4 text-center text-xs text-stone-400">
                {q.type === 'SINGLE_CHOICE' ? '○' : '□'}
              </span>
              <input
                type="text"
                value={opt}
                onChange={(e) => onOptionChange(idx, optIdx, e.target.value)}
                className="flex-1 px-2.5 py-1.5 bg-stone-50 rounded-lg border border-stone-200 text-xs text-stone-900 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#AA767C]"
              />
              {(q.options || []).length > 1 && (
                <button
                  type="button"
                  onClick={() => onRemoveOption(idx, optIdx)}
                  className="text-stone-400 hover:text-red-500 p-1 cursor-pointer"
                  title="Remove choice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onAddOption(idx)}
          className="text-[11px] font-bold text-[#63474D] hover:underline flex items-center gap-1 pt-1 cursor-pointer"
        >
          <Plus className="w-3 h-3" />
          <span>Add another choice</span>
        </button>
      </div>
    )}

    <div className="flex items-center justify-between pt-1">
      <label className="flex items-center gap-2 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={q.required}
          onChange={(e) => onChange(idx, 'required', e.target.checked)}
          className="w-4 h-4 text-[#63474D] rounded border-stone-300 focus:ring-[#AA767C]"
        />
        <span className="text-xs font-semibold text-stone-700">Required question</span>
      </label>
      <span className="text-[11px] text-stone-400">
        {q.required ? 'Mandatory for attendee submission' : 'Optional'}
      </span>
    </div>
  </div>
);
