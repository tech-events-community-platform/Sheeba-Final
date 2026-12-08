import { useState, useEffect } from 'react';
import type { EventReviewItem } from '../../types/review';
import { api } from '../../services/api';

interface UseReviewModalParams {
  isOpen: boolean;
  eventId: string;
  existingReview?: EventReviewItem | null;
  onClose: () => void;
  onReviewSaved: (savedReview: EventReviewItem) => void;
  onReviewDeleted?: () => void;
}

export function useReviewModal({
  isOpen,
  eventId,
  existingReview,
  onClose,
  onReviewSaved,
  onReviewDeleted,
}: UseReviewModalParams) {
  const [rating, setRating] = useState<number>(existingReview?.rating || 5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>(existingReview?.comment || '');
  const [isAnonymous, setIsAnonymous] = useState<boolean>(existingReview?.isAnonymous || false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (existingReview) {
      setRating(existingReview.rating);
      setComment(existingReview.comment);
      setIsAnonymous(existingReview.isAnonymous);
    } else {
      setRating(5);
      setComment('');
      setIsAnonymous(false);
    }
    setError(null);
  }, [existingReview, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (comment.trim().length < 3) {
      setError('Please provide at least 3 characters of feedback.');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const payload = { rating, comment: comment.trim(), isAnonymous };
      const saved = existingReview
        ? await api.reviews.updateReview(existingReview.id, payload)
        : await api.reviews.submitReview(eventId, payload);
      onReviewSaved(saved);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to save feedback. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!existingReview) return;
    if (!window.confirm('Are you sure you want to delete your feedback?')) return;

    setLoading(true);
    try {
      await api.reviews.deleteReview(existingReview.id);
      if (onReviewDeleted) onReviewDeleted();
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to delete review.');
    } finally {
      setLoading(false);
    }
  };

  return {
    rating, setRating,
    hoverRating, setHoverRating,
    comment, setComment,
    isAnonymous, setIsAnonymous,
    loading,
    error,
    handleSubmit,
    handleDelete,
  };
}
