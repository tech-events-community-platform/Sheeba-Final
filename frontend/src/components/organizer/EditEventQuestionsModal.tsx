import React, { useEffect, useState } from 'react';
import { AlertCircle, Check, HelpCircle, Layers, Plus, X } from 'lucide-react';
import type { Event, RegistrationQuestion } from '../../types/event';
import { api } from '../../services/api';
import { Button } from '../ui/Button';
import { getOrganizerDefaultQuestions, type DefaultQuestion } from '../../utils/defaultQuestions';
import { useQuestionListEditor } from './questions/useQuestionListEditor';
import { QuestionEditorCardList } from './questions/QuestionEditorCardList';

interface EditEventQuestionsModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
  onQuestionsUpdated: (updatedQuestions: RegistrationQuestion[]) => void;
}

export const EditEventQuestionsModal: React.FC<EditEventQuestionsModalProps> = ({
  event, isOpen, onClose, onQuestionsUpdated,
}) => {
  const ed = useQuestionListEditor('q_', event?.id);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (event && isOpen) {
      ed.setQuestions(event.customQuestions?.length ? JSON.parse(JSON.stringify(event.customQuestions)) : []);
      ed.setErrorMsg(null); ed.setSuccessMsg(null);
    }
  }, [event, isOpen]);

  if (!isOpen || !event) return null;

  const handleLoadDefaults = () => {
    const defaults = getOrganizerDefaultQuestions(event.organizerId).map((q: DefaultQuestion, idx: number) => ({
      ...q, id: `q_default_${Date.now()}_${idx}`, eventId: event.id, order: ed.questions.length + idx + 1,
    }));
    ed.setQuestions((prev) => [...prev, ...defaults]);
  };

  const handleSave = async () => {
    ed.setErrorMsg(null); ed.setSuccessMsg(null);
    if (!ed.validateAllQuestions()) return;
    setIsSaving(true);
    try {
      const sanitized = ed.questions.map((q, idx) => ({
        id: q.id || `q_${Date.now()}_${idx}`, eventId: event.id, questionText: q.questionText.trim(),
        type: q.type || 'text',
        options: q.type === 'choice' || q.type === 'multi_choice' ? (q.options || []).map((o) => o.trim()).filter(Boolean) : [],
        isRequired: Boolean(q.isRequired), order: idx + 1,
      }));
      await api.events.update(event.id, { customQuestions: sanitized });
      ed.setSuccessMsg('Registration questions updated and published live!');
      onQuestionsUpdated(sanitized);
      setTimeout(() => { onClose(); }, 1200);
    } catch (err: any) {
      console.error('Failed to update questions:', err);
      ed.setErrorMsg(err.message || 'Failed to update questions. Please try again.');
    } finally { setIsSaving(false); }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity" />
      <div className="relative bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-7 shadow-2xl border border-gray-100 z-10 space-y-5 max-h-[90vh] flex flex-col">
        <div className="flex items-start justify-between gap-4 pb-3 border-b border-gray-100 shrink-0">
          <div>
            <div className="flex items-center gap-2"><span className="p-1.5 bg-[#63474D]/10 text-[#63474D] rounded-xl"><HelpCircle className="w-5 h-5" /></span><h2 className="font-serif font-bold text-lg sm:text-xl text-[#2D1F23]">Edit Registration Questions</h2></div>
            <p className="text-xs text-[#756366] mt-1 line-clamp-1">For: <span className="font-semibold text-[#2D1F23]">{event.title}</span></p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        {ed.errorMsg && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0"><AlertCircle className="w-4 h-4 shrink-0 text-red-500" /><span>{ed.errorMsg}</span></div>}
        {ed.successMsg && <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0"><Check className="w-4 h-4 shrink-0 text-emerald-600" /><span>{ed.successMsg}</span></div>}

        <div className="flex-1 overflow-y-auto pr-1 space-y-4">
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium">{ed.questions.length} question{ed.questions.length === 1 ? '' : 's'} on this form</span>
            <button type="button" onClick={handleLoadDefaults} className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#63474D] hover:underline cursor-pointer">
              <Layers className="w-3.5 h-3.5" /><span>+ Insert Organization Defaults</span>
            </button>
          </div>

          {ed.questions.length === 0 ? (
            <div className="p-8 bg-[#FAF7F5] border border-dashed border-[#E8DDD7] rounded-2xl text-center space-y-2">
              <p className="text-xs text-[#756366]">No custom questions on this event. Attendees will only submit standard name and email.</p>
              <Button variant="outline" size="sm" onClick={ed.handleAddQuestion} className="mt-2"><Plus className="w-4 h-4 mr-1.5" /> Add First Question</Button>
            </div>
          ) : (
            <QuestionEditorCardList
              questions={ed.questions} variant="event" onMove={ed.handleMoveQuestion} onRemove={ed.handleRemoveQuestion}
              onTextChange={ed.handleQuestionTextChange} onTypeChange={ed.handleQuestionTypeChange} onRequiredChange={ed.handleQuestionRequiredChange}
              onAddOption={ed.handleAddOption} onOptionChange={ed.handleOptionChange} onRemoveOption={ed.handleRemoveOption}
            />
          )}

          {ed.questions.length > 0 && (
            <button type="button" onClick={ed.handleAddQuestion} className="w-full py-3 px-4 bg-[#FAF7F5] hover:bg-[#F3ECE8] border-2 border-dashed border-[#AA767C]/40 hover:border-[#63474D] rounded-2xl text-xs font-bold text-[#63474D] flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-2xs">
              <Plus className="w-4 h-4" /><span>Add Another Question</span>
            </button>
          )}
        </div>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3 shrink-0">
          <Button variant="outline" size="sm" onClick={onClose} disabled={isSaving}>Cancel</Button>
          <Button variant="primary" size="sm" onClick={handleSave} disabled={isSaving} className="px-5 shadow-sm cursor-pointer">{isSaving ? 'Saving Changes...' : 'Save & Publish Changes'}</Button>
        </div>
      </div>
    </div>
  );
};
