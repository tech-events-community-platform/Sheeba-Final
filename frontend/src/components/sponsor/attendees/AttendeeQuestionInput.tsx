import React from 'react';
import { Star } from 'lucide-react';
import type { ISponsorQuestionnaireQuestion } from '../../../types/sponsorship';

interface AttendeeQuestionInputProps {
  q: ISponsorQuestionnaireQuestion;
  idx: number;
  answerVal: any;
  onInputChange: (questionId: string, value: any) => void;
  onCheckboxToggle: (questionId: string, option: string) => void;
}

export const AttendeeQuestionInput: React.FC<AttendeeQuestionInputProps> = ({
  q,
  idx,
  answerVal,
  onInputChange,
  onCheckboxToggle,
}) => (
  <div className="space-y-2 bg-stone-50/60 p-4 rounded-2xl border border-stone-200">
    <label className="text-xs font-bold text-stone-800 block">
      <span className="text-stone-400 mr-1.5">#{idx + 1}</span>
      {q.question}
      {q.required && <span className="text-red-500 ml-1 font-bold">*</span>}
    </label>

    {q.type === 'SHORT_TEXT' && (
      <input
        type="text"
        value={answerVal || ''}
        onChange={(e) => onInputChange(q.id, e.target.value)}
        placeholder="Enter attendee's response..."
        className="w-full px-3 py-2 bg-white rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#AA767C]"
      />
    )}

    {q.type === 'LONG_TEXT' && (
      <textarea
        rows={3}
        value={answerVal || ''}
        onChange={(e) => onInputChange(q.id, e.target.value)}
        placeholder="Detailed response..."
        className="w-full px-3 py-2 bg-white rounded-xl border border-stone-200 text-xs text-stone-900 focus:outline-none focus:ring-2 focus:ring-[#AA767C]"
      />
    )}

    {q.type === 'SINGLE_CHOICE' && (
      <div className="space-y-1.5 pt-1">
        {(q.options || []).map((opt, oIdx) => (
          <label
            key={oIdx}
            className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
              answerVal === opt
                ? 'bg-[#63474D]/10 border-[#63474D] text-[#63474D] font-bold'
                : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
            }`}
          >
            <input
              type="radio"
              name={`question_${q.id}`}
              value={opt}
              checked={answerVal === opt}
              onChange={() => onInputChange(q.id, opt)}
              className="text-[#63474D] focus:ring-[#AA767C]"
            />
            <span>{opt}</span>
          </label>
        ))}
      </div>
    )}

    {q.type === 'MULTIPLE_CHOICE' && (
      <div className="space-y-1.5 pt-1">
        {(q.options || []).map((opt, oIdx) => {
          const isSelected = Array.isArray(answerVal) && answerVal.includes(opt);
          return (
            <label
              key={oIdx}
              className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                isSelected
                  ? 'bg-[#63474D]/10 border-[#63474D] text-[#63474D] font-bold'
                  : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
              }`}
            >
              <input
                type="checkbox"
                checked={isSelected}
                onChange={() => onCheckboxToggle(q.id, opt)}
                className="w-4 h-4 text-[#63474D] rounded border-stone-300 focus:ring-[#AA767C]"
              />
              <span>{opt}</span>
            </label>
          );
        })}
      </div>
    )}

    {q.type === 'RATING' && (
      <div className="flex items-center gap-2 pt-1">
        {['1', '2', '3', '4', '5'].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onInputChange(q.id, star)}
            className={`flex-1 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer flex flex-col items-center gap-1 ${
              answerVal === star
                ? 'bg-amber-50 border-amber-400 text-amber-800 shadow-xs'
                : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-100'
            }`}
          >
            <Star
              className={`w-4 h-4 ${
                answerVal === star ? 'text-amber-500 fill-amber-500' : 'text-stone-300'
              }`}
            />
            <span>{star}</span>
          </button>
        ))}
      </div>
    )}
  </div>
);
