import React, { useEffect } from 'react';
import { AlertCircle, Check, HelpCircle, Layers, Plus, RotateCcw, X } from 'lucide-react';
import type { QuestionType, RegistrationQuestion } from '../../types/event';
import { Button } from '../ui/Button';
import { useQuestionListEditor } from './questions/useQuestionListEditor';
import { QuestionEditorCardList } from './questions/QuestionEditorCardList';

export interface DefaultExhibitorQuestion {
  id: string; questionText: string; type: QuestionType; options: string[]; isRequired: boolean; enabled: boolean;
}

export const STANDARD_EXHIBITOR_DEFAULT_QUESTIONS: DefaultExhibitorQuestion[] = [
  { id: 'default_exhibitor_showcase', questionText: 'Product or service showcase description', type: 'text', options: [], isRequired: true, enabled: true },
  { id: 'default_exhibitor_power', questionText: 'Power and booth setup requirements', type: 'choice', options: ['Standard 220V Outlet', 'High Power / 3-Phase', 'No Special Power Required'], isRequired: false, enabled: true },
  { id: 'default_exhibitor_retail', questionText: 'Do you intend to conduct on-site direct retail sales?', type: 'choice', options: ['Yes, direct retail sales intended', 'No, exhibition & lead generation only'], isRequired: true, enabled: true },
];

interface EditExhibitorQuestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  questions: RegistrationQuestion[];
  onQuestionsUpdated: (updatedQuestions: RegistrationQuestion[]) => void;
}

const mapDefaultExhibitorQuestions = (): RegistrationQuestion[] =>
  STANDARD_EXHIBITOR_DEFAULT_QUESTIONS.map((q, idx) => ({
    id: q.id, questionText: q.questionText, type: q.type, options: [...q.options], isRequired: q.isRequired, order: idx + 1,
  }));

export const EditExhibitorQuestionsModal: React.FC<EditExhibitorQuestionsModalProps> = ({
  isOpen, onClose, questions: initialQuestions, onQuestionsUpdated,
}) => {
  const ed = useQuestionListEditor('exhibitor_q_');

  useEffect(() => {
    if (isOpen) {
      ed.setQuestions(initialQuestions?.length ? JSON.parse(JSON.stringify(initialQuestions)) : mapDefaultExhibitorQuestions());
      ed.setErrorMsg(null); ed.setSuccessMsg(null);
    }
  }, [isOpen, initialQuestions]);

  if (!isOpen) return null;

  const handleSave = () => {
    ed.setErrorMsg(null); ed.setSuccessMsg(null);
    if (!ed.validateAllQuestions()) return;
    const sanitized: RegistrationQuestion[] = ed.questions.map((q, idx) => ({
      id: q.id || `exhibitor_q_${Date.now()}_${idx}`,
      questionText: q.questionText.trim(),
      type: q.type || 'text',
      options: ['choice', 'multi_choice', 'select', 'radio', 'checkbox', 'dropdown'].includes(q.type || '')
        ? (q.options || []).map((o) => o.trim()).filter(Boolean) : [],
      isRequired: Boolean(q.isRequired),
      order: idx + 1,
    }));
    onQuestionsUpdated(sanitized);
    ed.setSuccessMsg('Exhibitor application questions updated successfully!');
    setTimeout(() => { onClose(); }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-gray-100 shrink-0">
          <div>
            <div className="flex items-center gap-2"><span className="p-1.5 bg-[#63474D]/10 text-[#63474D] rounded-xl"><HelpCircle className="w-5 h-5" /></span><h3 className="font-serif font-bold text-lg sm:text-xl text-[#2D1F23]">Exhibitor Application Questions</h3></div>
            <p className="text-xs text-gray-500 mt-1">Configure the questions applicants answer when requesting a booth at this event.</p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 text-gray-400 hover:text-[#2D1F23] rounded-xl hover:bg-gray-100 transition-colors cursor-pointer shrink-0"><X className="w-5 h-5" /></button>
        </div>

        {ed.errorMsg && <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl flex items-center gap-2"><AlertCircle className="w-4 h-4 shrink-0" /><span>{ed.errorMsg}</span></div>}
        {ed.successMsg && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-2xl flex items-center gap-2"><Check className="w-4 h-4 shrink-0" /><span>{ed.successMsg}</span></div>}

        <div className="flex flex-wrap items-center justify-between gap-2 shrink-0 bg-[#FAF7F5] p-3 rounded-2xl border border-[#E8DDD7]">
          <div className="text-xs text-[#63474D] font-semibold">{ed.questions.length} Question{ed.questions.length === 1 ? '' : 's'} Configured</div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => { ed.setQuestions(mapDefaultExhibitorQuestions()); ed.setErrorMsg(null); }} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#E8DDD7] text-xs font-semibold text-[#63474D] hover:bg-gray-50 transition-colors cursor-pointer" title="Reset to the 3 standard exhibitor default questions">
              <RotateCcw className="w-3.5 h-3.5" /><span>Reset to Defaults</span>
            </button>
            <Button type="button" variant="primary" size="sm" onClick={ed.handleAddQuestion} icon={<Plus className="w-4 h-4" />}>Add Question</Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin">
          {ed.questions.length === 0 ? (
            <div className="text-center py-10 space-y-3 bg-[#FAF7F5] rounded-3xl border border-dashed border-[#E8DDD7]">
              <Layers className="w-8 h-8 text-gray-300 mx-auto" />
              <div className="space-y-1"><p className="text-xs font-bold text-[#2D1F23]">No exhibitor questions configured</p><p className="text-[11px] text-gray-400">Applicants will only provide standard company and contact details.</p></div>
              <Button type="button" variant="outline" size="sm" onClick={() => { ed.setQuestions(mapDefaultExhibitorQuestions()); ed.setErrorMsg(null); }} icon={<RotateCcw className="w-3.5 h-3.5" />}>Load Default Questions</Button>
            </div>
          ) : (
            <QuestionEditorCardList
              questions={ed.questions} variant="exhibitor" onMove={ed.handleMoveQuestion} onRemove={ed.handleRemoveQuestion}
              onTextChange={ed.handleQuestionTextChange} onTypeChange={ed.handleQuestionTypeChange} onRequiredChange={ed.handleQuestionRequiredChange}
              onAddOption={ed.handleAddOption} onOptionChange={ed.handleOptionChange} onRemoveOption={ed.handleRemoveOption}
            />
          )}
        </div>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-3 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
          <Button type="button" variant="primary" size="sm" onClick={handleSave} icon={<Check className="w-4 h-4" />}>Apply Questions</Button>
        </div>
      </div>
    </div>
  );
};
