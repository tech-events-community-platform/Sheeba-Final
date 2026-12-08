import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import type {
  ISponsorQuestionnaire,
  ISponsorQuestionnaireQuestion,
} from '../../../types/sponsorship';

export function useSponsorQuestionnaireBuilder(
  isOpen: boolean,
  dealId: string,
  eventTitle?: string,
  onSaved?: () => void
) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [title, setTitle] = useState('Attendee Engagement Questionnaire');
  const [versionNumber, setVersionNumber] = useState<number>(1);
  const [questions, setQuestions] = useState<ISponsorQuestionnaireQuestion[]>([]);

  const loadQuestionnaire = async () => {
    setLoading(true);
    setError(null);
    try {
      const data: ISponsorQuestionnaire = await api.sponsorship.getSponsorQuestionnaire(dealId);
      if (data) {
        setTitle(data.title || `${eventTitle || 'Event'} Attendee Survey`);
        setVersionNumber(data.version_number || 1);
        setQuestions(
          data.questions?.length
            ? data.questions
            : [
                {
                  id: `q_${Date.now()}_1`,
                  question: 'What interest brings you to our booth today?',
                  type: 'SHORT_TEXT',
                  required: true,
                  options: [],
                },
                {
                  id: `q_${Date.now()}_2`,
                  question: 'How likely are you to explore our services or partner with us?',
                  type: 'RATING',
                  required: false,
                  options: ['1', '2', '3', '4', '5'],
                },
              ]
        );
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load questionnaire.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && dealId) {
      loadQuestionnaire();
    } else {
      setError(null);
      setSuccess(null);
    }
  }, [isOpen, dealId]);

  const handleAddQuestion = () => {
    const newQ: ISponsorQuestionnaireQuestion = {
      id: `q_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      question: '',
      type: 'SHORT_TEXT',
      required: false,
      options: [],
    };
    setQuestions((prev) => [...prev, newQ]);
  };

  const handleRemoveQuestion = (idx: number) => {
    if (questions.length <= 1) {
      alert('Questionnaire must have at least one question.');
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleMoveQuestion = (idx: number, direction: 'UP' | 'DOWN') => {
    setQuestions((prev) => {
      const updated = [...prev];
      const targetIdx = direction === 'UP' ? idx - 1 : idx + 1;
      if (targetIdx < 0 || targetIdx >= updated.length) return prev;
      const temp = updated[idx];
      updated[idx] = updated[targetIdx];
      updated[targetIdx] = temp;
      return updated;
    });
  };

  const handleQuestionChange = (
    idx: number,
    field: keyof ISponsorQuestionnaireQuestion,
    val: any
  ) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const target = { ...updated[idx], [field]: val };

      if (field === 'type') {
        if (
          (val === 'SINGLE_CHOICE' || val === 'MULTIPLE_CHOICE') &&
          (!target.options || target.options.length === 0)
        ) {
          target.options = ['Option 1', 'Option 2'];
        } else if (val === 'RATING') {
          target.options = ['1', '2', '3', '4', '5'];
        }
      }

      updated[idx] = target;
      return updated;
    });
  };

  const handleOptionChange = (qIdx: number, optIdx: number, val: string) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const opts = [...(updated[qIdx].options || [])];
      opts[optIdx] = val;
      updated[qIdx] = { ...updated[qIdx], options: opts };
      return updated;
    });
  };

  const handleAddOption = (qIdx: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const opts = [
        ...(updated[qIdx].options || []),
        `Option ${(updated[qIdx].options?.length || 0) + 1}`,
      ];
      updated[qIdx] = { ...updated[qIdx], options: opts };
      return updated;
    });
  };

  const handleRemoveOption = (qIdx: number, optIdx: number) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const opts = (updated[qIdx].options || []).filter((_, i) => i !== optIdx);
      updated[qIdx] = { ...updated[qIdx], options: opts };
      return updated;
    });
  };

  const handleSave = async () => {
    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].question.trim()) {
        setError(`Question #${i + 1} cannot have an empty prompt.`);
        return;
      }
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const saved = await api.sponsorship.saveSponsorQuestionnaire(dealId, {
        title,
        questions,
      });
      setVersionNumber(saved.version_number);
      setSuccess('Questionnaire saved successfully! Version updated.');
      setTimeout(() => setSuccess(null), 4000);
      if (onSaved) onSaved();
    } catch (err: any) {
      setError(err.message || 'Failed to save questionnaire.');
    } finally {
      setSaving(false);
    }
  };

  return {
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
  };
}
