import { useState } from 'react';
import type { QuestionType, RegistrationQuestion } from '../../../types/event';
import { validateForm } from '../../../utils/validation';
import { eventQuestionDraftSchema } from '../../../schemas/event.schema';

export function useQuestionListEditor(idPrefix: string, eventId?: string) {
  const [questions, setQuestions] = useState<RegistrationQuestion[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleAddQuestion = () => {
    setQuestions((prev) => [
      ...prev,
      { id: `${idPrefix}${Date.now()}`, ...(eventId ? { eventId } : {}), questionText: '', type: 'text', options: ['Option 1', 'Option 2'], isRequired: false, order: prev.length + 1 },
    ]);
  };

  const handleRemoveQuestion = (id: string) =>
    setQuestions((prev) => prev.filter((q) => q.id !== id).map((q, idx) => ({ ...q, order: idx + 1 })));

  const handleMoveQuestion = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= questions.length) return;
    const reordered = [...questions];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);
    setQuestions(reordered.map((q, idx) => ({ ...q, order: idx + 1 })));
  };

  const handleQuestionTextChange = (id: string, text: string) =>
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, questionText: text } : q)));

  const handleQuestionTypeChange = (id: string, type: QuestionType) =>
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, type, options: type === 'text' ? [] : q.options?.length ? q.options : ['Option 1', 'Option 2'] } : q)),
    );

  const handleQuestionRequiredChange = (id: string, isRequired: boolean) =>
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, isRequired } : q)));

  const handleOptionChange = (id: string, optionIndex: number, text: string) =>
    setQuestions((prev) =>
      prev.map((q) => (q.id === id && q.options ? { ...q, options: q.options.map((o, i) => (i === optionIndex ? text : o)) } : q)),
    );

  const handleAddOption = (id: string) =>
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, options: [...(q.options || []), `Option ${(q.options || []).length + 1}`] } : q)),
    );

  const handleRemoveOption = (id: string, optionIndex: number) =>
    setQuestions((prev) =>
      prev.map((q) => (q.id === id && q.options ? { ...q, options: q.options.filter((_, idx) => idx !== optionIndex) } : q)),
    );

  const validateAllQuestions = (): boolean => {
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      const validation = validateForm(eventQuestionDraftSchema, {
        id: q.id || `${idPrefix}${Date.now()}_${i}`,
        questionText: q.questionText,
        type: q.type || 'text',
        options: q.options || [],
        isRequired: Boolean(q.isRequired),
        order: i + 1,
      });
      if (!validation.success) {
        setErrorMsg(validation.error);
        return false;
      }
    }
    return true;
  };

  return {
    questions, setQuestions, errorMsg, setErrorMsg, successMsg, setSuccessMsg,
    handleAddQuestion, handleRemoveQuestion, handleMoveQuestion,
    handleQuestionTextChange, handleQuestionTypeChange, handleQuestionRequiredChange,
    handleOptionChange, handleAddOption, handleRemoveOption, validateAllQuestions,
  };
}
