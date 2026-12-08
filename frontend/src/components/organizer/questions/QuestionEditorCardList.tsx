import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, X } from 'lucide-react';
import type { QuestionType, RegistrationQuestion } from '../../../types/event';

interface QuestionEditorCardListProps {
  questions: RegistrationQuestion[];
  variant: 'exhibitor' | 'event';
  onMove: (idx: number, dir: 'up' | 'down') => void;
  onRemove: (id: string) => void;
  onTextChange: (id: string, text: string) => void;
  onTypeChange: (id: string, type: QuestionType) => void;
  onRequiredChange: (id: string, req: boolean) => void;
  onAddOption: (id: string) => void;
  onOptionChange: (id: string, optIdx: number, val: string) => void;
  onRemoveOption: (id: string, optIdx: number) => void;
}

export const QuestionEditorCardList: React.FC<QuestionEditorCardListProps> = ({
  questions, variant, onMove, onRemove, onTextChange, onTypeChange, onRequiredChange,
  onAddOption, onOptionChange, onRemoveOption,
}) => {
  const minOptionsToKeep = variant === 'exhibitor' ? 2 : 1;

  return (
    <>
      {questions.map((q, idx) => {
        const isChoiceType = ['choice', 'multi_choice', 'select', 'radio', 'checkbox'].includes(q.type || '');
        const isDefault = variant === 'exhibitor' && q.id.startsWith('default_exhibitor_');

        return (
          <div
            key={q.id || idx}
            className={variant === 'exhibitor'
              ? 'p-4 bg-white border border-[#E8DDD7] rounded-2xl shadow-2xs space-y-3 relative hover:border-[#AA767C] transition-colors'
              : 'p-4 bg-[#FAF7F5] rounded-2xl border border-[#E8DDD7] space-y-3'}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {variant === 'exhibitor' ? (
                  <>
                    <span className="w-6 h-6 rounded-lg bg-[#FAF7F5] border border-[#E8DDD7] text-[11px] font-bold text-[#63474D] flex items-center justify-center shrink-0">{idx + 1}</span>
                    {isDefault && <span className="text-[10px] font-semibold bg-[#FFA686]/20 text-[#2D1F23] px-2 py-0.5 rounded-full">Default Question</span>}
                  </>
                ) : (
                  <>
                    <span className="text-xs font-bold text-[#63474D] font-mono bg-white px-2 py-0.5 rounded-md border border-[#E8DDD7]">Q{idx + 1}</span>
                    <span className="text-xs font-semibold text-[#2D1F23]">Question Prompt</span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-1">
                <button type="button" disabled={idx === 0} onClick={() => onMove(idx, 'up')} className="p-1 text-gray-400 hover:text-[#63474D] disabled:opacity-30 cursor-pointer" title="Move Up"><ArrowUp className="w-3.5 h-3.5" /></button>
                <button type="button" disabled={idx === questions.length - 1} onClick={() => onMove(idx, 'down')} className="p-1 text-gray-400 hover:text-[#63474D] disabled:opacity-30 cursor-pointer" title="Move Down"><ArrowDown className="w-3.5 h-3.5" /></button>
                <button type="button" onClick={() => onRemove(q.id)} className="p-1 text-red-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer ml-1" title="Remove Question"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>

            <div className="space-y-2">
              {variant === 'exhibitor' && <label className="block text-[11px] font-bold text-gray-600 mb-1">Question Prompt *</label>}
              <input
                type="text"
                placeholder={variant === 'exhibitor' ? 'e.g. Showcase details, power requirements...' : 'Enter question text (e.g. What best describes your current role?)...'}
                value={q.questionText}
                onChange={(e) => onTextChange(q.id, e.target.value)}
                className={variant === 'exhibitor'
                  ? 'w-full px-3 py-2 bg-[#FAF7F5] border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] font-medium focus:outline-none focus:ring-2 focus:ring-[#63474D]'
                  : 'w-full px-3 py-2 bg-white border border-[#E8DDD7] rounded-xl text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]'}
              />

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-[11px] font-bold text-[#756366]">{variant === 'exhibitor' ? 'Response Type:' : 'Answer Type:'}</span>
                <select value={q.type || 'text'} onChange={(e) => onTypeChange(q.id, e.target.value as QuestionType)} className="px-2.5 py-1 bg-white border border-[#E8DDD7] rounded-lg text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D] cursor-pointer">
                  <option value="text">Text Field (Open-ended response)</option>
                  <option value="choice">Single Choice (Radio / Dropdown)</option>
                  <option value="multi_choice">Multiple Choice (Checkboxes)</option>
                </select>
                <label className="flex items-center gap-2 text-xs text-[#756366] cursor-pointer ml-auto select-none">
                  <input type="checkbox" checked={Boolean(q.isRequired)} onChange={(e) => onRequiredChange(q.id, e.target.checked)} className="rounded text-[#63474D] cursor-pointer" />
                  <span>{variant === 'exhibitor' ? 'Mandatory Question' : 'Required'}</span>
                </label>
              </div>

              {isChoiceType && (
                <div className="mt-2 p-3 bg-white rounded-xl border border-[#E8DDD7] space-y-2">
                  <span className="text-[10px] font-bold text-[#756366] uppercase tracking-wider block">
                    {variant === 'exhibitor' ? 'Answer Options (At least 2 required)' : q.type === 'choice' ? 'Radio Choice Options' : 'Multi-Tick Checkbox Options'}
                  </span>
                  <div className="space-y-1.5">
                    {(q.options || []).map((opt, optIdx) => (
                      <div key={optIdx} className="flex items-center gap-2">
                        <span className="text-xs text-gray-400 font-mono w-4 text-center">{q.type === 'choice' ? '○' : '□'}</span>
                        <input type="text" value={opt} onChange={(e) => onOptionChange(q.id, optIdx, e.target.value)} placeholder={`Option ${optIdx + 1}`} className="flex-1 px-2.5 py-1.5 bg-[#FAF7F5] border border-[#E8DDD7] rounded-lg text-xs text-[#2D1F23] focus:outline-none focus:ring-2 focus:ring-[#63474D]" />
                        {(q.options || []).length > minOptionsToKeep && (
                          <button type="button" onClick={() => onRemoveOption(q.id, optIdx)} className="p-1 text-gray-400 hover:text-red-500 rounded cursor-pointer" title="Remove Option"><X className="w-3.5 h-3.5" /></button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => onAddOption(q.id)} className="inline-flex items-center gap-1 text-xs font-semibold text-[#63474D] hover:underline cursor-pointer pt-1">
                    <Plus className="w-3.5 h-3.5" /><span>Add Option</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </>
  );
};
