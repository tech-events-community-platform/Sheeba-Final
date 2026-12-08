import { useEffect, useState } from 'react';
import { api } from '../../../services/api';
import type {
  ISponsorCheckedInAttendeeItem,
  ISponsorQuestionnaire,
} from '../../../types/sponsorship';

export function useRecordAttendeeForm(
  isOpen: boolean,
  dealId: string,
  attendee: ISponsorCheckedInAttendeeItem | null,
  onClose: () => void,
  onRecordedSuccess?: (attendeeId: string) => void
) {
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [questionnaire, setQuestionnaire] = useState<ISponsorQuestionnaire | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [previouslyRecorded, setPreviouslyRecorded] = useState(false);

  const loadFormData = async () => {
    if (!attendee) return;
    setLoading(true);
    setError(null);

    try {
      const qData: ISponsorQuestionnaire = await api.sponsorship.getSponsorQuestionnaire(dealId);
      setQuestionnaire(qData);

      const existing = await api.sponsorship.getAttendeeResponse(dealId, attendee.attendee_id);
      if (existing && existing.answers) {
        setAnswers(existing.answers);
        setPreviouslyRecorded(true);
      } else {
        setAnswers({});
        setPreviouslyRecorded(false);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load questionnaire for this attendee.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && dealId && attendee) {
      loadFormData();
    } else {
      setAnswers({});
      setError(null);
      setSuccess(null);
      setPreviouslyRecorded(false);
    }
  }, [isOpen, dealId, attendee?.attendee_id]);

  const handleInputChange = (questionId: string, value: any) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleCheckboxToggle = (questionId: string, option: string) => {
    setAnswers((prev) => {
      const current = Array.isArray(prev[questionId]) ? prev[questionId] : [];
      const exists = current.includes(option);
      const updated = exists
        ? current.filter((item: string) => item !== option)
        : [...current, option];
      return { ...prev, [questionId]: updated };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attendee) return;

    if (questionnaire?.questions) {
      for (const q of questionnaire.questions) {
        if (q.required) {
          const val = answers[q.id];
          if (
            val === undefined ||
            val === null ||
            val === '' ||
            (Array.isArray(val) && val.length === 0)
          ) {
            setError(`Please answer the required question: "${q.question}"`);
            return;
          }
        }
      }
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      await api.sponsorship.recordAttendeeResponse(dealId, attendee.attendee_id, {
        answers,
        status: 'COMPLETED',
      });
      setSuccess('Attendee response recorded successfully!');
      setPreviouslyRecorded(true);
      if (onRecordedSuccess) {
        onRecordedSuccess(attendee.attendee_id);
      }
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err: any) {
      setError(err.message || 'Failed to record response. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return {
    loading,
    submitting,
    error,
    success,
    questions: questionnaire?.questions || [],
    answers,
    previouslyRecorded,
    handleInputChange,
    handleCheckboxToggle,
    handleSubmit,
  };
}
