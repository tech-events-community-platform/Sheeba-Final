import React, { useEffect, useState } from 'react';
import { CheckCircle2, HelpCircle, Plus, RotateCcw, Save } from 'lucide-react';
import type { User } from '../../types/user';
import type { RegistrationQuestion } from '../../types/event';
import {
  type DefaultQuestion,
  STANDARD_DEFAULT_QUESTIONS,
  getOrganizerDefaultQuestions,
  saveOrganizerDefaultQuestions,
} from '../../utils/defaultQuestions';
import { Button } from '../ui/Button';
import { useQuestionListEditor } from './questions/useQuestionListEditor';
import { QuestionEditorCardList } from './questions/QuestionEditorCardList';

interface OrganizerDefaultQuestionsSettingsProps {
  user: User;
}

const mapToRegQuestions = (list: DefaultQuestion[]): RegistrationQuestion[] =>
  list.map((q, idx) => ({ id: q.id, questionText: q.questionText, type: q.type, options: [...q.options], isRequired: q.isRequired, order: idx + 1 }));

export const OrganizerDefaultQuestionsSettings: React.FC<OrganizerDefaultQuestionsSettingsProps> = ({ user }) => {
  const ed = useQuestionListEditor('def_q_');
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  useEffect(() => {
    ed.setQuestions(mapToRegQuestions(getOrganizerDefaultQuestions(user.id)));
  }, [user.id]);

  const handleResetToStandard = () => {
    const standard = STANDARD_DEFAULT_QUESTIONS.map((q) => ({ ...q, options: [...q.options] }));
    ed.setQuestions(mapToRegQuestions(standard));
    saveOrganizerDefaultQuestions(standard, user.id);
    setSaveSuccess('Reset to the 4 standard Sheeba default questions.');
    setTimeout(() => setSaveSuccess(null), 3500);
  };

  const handleSave = () => {
    const validQuestions: DefaultQuestion[] = ed.questions
      .filter((q) => q.questionText.trim().length > 0)
      .map((q) => ({
        id: q.id, questionText: q.questionText, type: q.type || 'text', isRequired: Boolean(q.isRequired),
        options: q.type === 'choice' || q.type === 'multi_choice' ? (q.options || []).filter((opt) => opt.trim().length > 0) : [],
      }));
    saveOrganizerDefaultQuestions(validQuestions, user.id);
    ed.setQuestions(mapToRegQuestions(validQuestions));
    setSaveSuccess('Default organization questions saved successfully!');
    setTimeout(() => setSaveSuccess(null), 3500);
  };

  return (
    <div className="pt-6 border-t border-[#E8DDD7] space-y-5 max-w-3xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif font-bold text-base text-[#2D1F23] flex items-center gap-2"><HelpCircle className="w-4 h-4 text-[#63474D]" />Default Organization Questions</h2>
          <p className="text-xs text-[#756366] mt-0.5">Configure the default questions that automatically populate on every event you create. You can toggle them on or off per event during creation.</p>
        </div>
        <button type="button" onClick={handleResetToStandard} className="inline-flex items-center gap-1.5 text-xs text-[#756366] hover:text-[#2D1F23] font-semibold transition-colors shrink-0 cursor-pointer self-start sm:self-auto bg-[#FAF7F5] border border-[#E8DDD7] px-3 py-1.5 rounded-xl hover:bg-white" title="Reset to Sheeba's original 4 standard questions">
          <RotateCcw className="w-3.5 h-3.5 text-[#AA767C]" /><span>Reset to 4 Standard Questions</span>
        </button>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 flex items-center gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /><span>{saveSuccess}</span>
        </div>
      )}

      <div className="space-y-4">
        {ed.questions.length === 0 ? (
          <div className="p-6 bg-[#FAF7F5] border border-dashed border-[#E8DDD7] rounded-2xl text-center space-y-2">
            <p className="text-xs text-[#756366]">No default questions configured. You will write event-specific questions manually during event creation.</p>
            <Button type="button" variant="outline" size="sm" onClick={handleResetToStandard} icon={<RotateCcw className="w-3.5 h-3.5" />}>Load 4 Standard Questions</Button>
          </div>
        ) : (
          <QuestionEditorCardList
            questions={ed.questions} variant="event" onMove={ed.handleMoveQuestion} onRemove={ed.handleRemoveQuestion}
            onTextChange={ed.handleQuestionTextChange} onTypeChange={ed.handleQuestionTypeChange} onRequiredChange={ed.handleQuestionRequiredChange}
            onAddOption={ed.handleAddOption} onOptionChange={ed.handleOptionChange} onRemoveOption={ed.handleRemoveOption}
          />
        )}

        <button type="button" onClick={ed.handleAddQuestion} className="w-full py-3 px-4 bg-[#FAF7F5] hover:bg-[#F3ECE8] border-2 border-dashed border-[#AA767C]/50 hover:border-[#63474D] rounded-2xl text-xs font-bold text-[#63474D] flex items-center justify-center gap-2 transition-all cursor-pointer group">
          <Plus className="w-4 h-4 text-[#AA767C] group-hover:text-[#63474D] transition-colors" /><span>+ Add Default Question</span>
        </button>
      </div>

      <div className="pt-2 flex justify-start">
        <Button type="button" variant="primary" size="sm" onClick={handleSave} icon={<Save className="w-3.5 h-3.5" />}>Save Default Questions</Button>
      </div>
    </div>
  );
};
