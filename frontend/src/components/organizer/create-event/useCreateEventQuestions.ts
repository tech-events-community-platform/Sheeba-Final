import { useState } from 'react';
import type { QuestionType } from '../../../types/event';
import { getOrganizerDefaultQuestions } from '../../../utils/defaultQuestions';

export interface QuestionDraft {
  id: string;
  questionText: string;
  type: QuestionType;
  options: string[];
  isRequired: boolean;
}

export function useCreateEventQuestions(userId?: string) {
  const [includeDefaultQuestions, setIncludeDefaultQuestions] = useState<boolean>(true);
  const [questions, setQuestions] = useState<QuestionDraft[]>(() =>
    getOrganizerDefaultQuestions(userId).map((q) => ({
      id: q.id,
      questionText: q.questionText,
      type: q.type,
      options: [...q.options],
      isRequired: q.isRequired,
    })),
  );

  const handleToggleDefaultQuestions = () => {
    if (includeDefaultQuestions) {
      setIncludeDefaultQuestions(false);
      setQuestions([{ id: `q_custom_${Date.now()}`, questionText: '', type: 'text', options: ['Option 1', 'Option 2'], isRequired: false }]);
    } else {
      setIncludeDefaultQuestions(true);
      setQuestions(
        getOrganizerDefaultQuestions(userId).map((q) => ({
          id: `q_def_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          questionText: q.questionText,
          type: q.type,
          options: [...q.options],
          isRequired: q.isRequired,
        })),
      );
    }
  };

  const handleAddQuestion = () =>
    setQuestions((prev) => [...prev, { id: `q_${Date.now()}`, questionText: '', type: 'text', options: ['Option 1', 'Option 2'], isRequired: false }]);

  const handleRemoveQuestion = (id: string) => setQuestions((prev) => prev.filter((q) => q.id !== id));

  const handleQuestionTextChange = (id: string, text: string) =>
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, questionText: text } : q)));

  const handleQuestionTypeChange = (id: string, type: QuestionType) =>
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, type, options: q.options?.length ? q.options : ['Option 1', 'Option 2'] } : q)),
    );

  const handleQuestionRequiredChange = (id: string, isRequired: boolean) =>
    setQuestions((prev) => prev.map((q) => (q.id === id ? { ...q, isRequired } : q)));

  const handleAddOption = (questionId: string) =>
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, options: [...q.options, `Option ${q.options.length + 1}`] } : q)),
    );

  const handleOptionChange = (questionId: string, index: number, value: string) =>
    setQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, options: q.options.map((opt, i) => (i === index ? value : opt)) } : q)),
    );

  const handleRemoveOption = (questionId: string, index: number) =>
    setQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) return q;
        const next = q.options.filter((_, i) => i !== index);
        return { ...q, options: next.length > 0 ? next : ['Option 1'] };
      }),
    );

  return {
    includeDefaultQuestions, questions, handleToggleDefaultQuestions,
    handleAddQuestion, handleRemoveQuestion, handleQuestionTextChange,
    handleQuestionTypeChange, handleQuestionRequiredChange,
    handleAddOption, handleOptionChange, handleRemoveOption,
  };
}
