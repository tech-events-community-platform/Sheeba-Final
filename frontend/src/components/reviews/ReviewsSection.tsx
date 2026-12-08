import React, { useState, useEffect, useCallback } from 'react';
import { Edit3, MessageSquare, Star } from 'lucide-react';
import { Button } from '../ui/Button';
import { ReviewModal } from './ReviewModal';
import { ReviewsSummaryAndList } from './ReviewsSummaryAndList';
import type { EventReviewItem, EventReviewsSummary } from '../../types/review';
import { api } from '../../services/api';

interface ReviewsSectionProps {
  eventId: string;
  eventTitle: string;
  isOrganizerView?: boolean;
  isSponsorView?: boolean;
  canWriteReview?: boolean;
  currentUserId?: string;
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({
  eventId,
  eventTitle,
  isOrganizerView = false,
  isSponsorView = false,
  canWriteReview = false,
}) => {
  const [summary, setSummary] = useState<EventReviewsSummary>({
    averageRating: 0,
    totalReviews: 0,
    ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    reviews: [],
    myReview: null,
  });
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!eventId) return;
    setLoading(true);
    try {
      const data = await api.reviews.getEventReviews(eventId);
      setSummary(data);
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setLoading(false);
    }
  }, [eventId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleReviewSaved = (savedReview: EventReviewItem) => {
    setSummary((prev) => {
      const exists = prev.reviews.some((r) => r.id === savedReview.id);
      const updatedList = exists
        ? prev.reviews.map((r) => (r.id === savedReview.id ? savedReview : r))
        : [savedReview, ...prev.reviews];

      const sum = updatedList.reduce((acc, curr) => acc + curr.rating, 0);
      const avg = updatedList.length > 0 ? parseFloat((sum / updatedList.length).toFixed(1)) : 0;

      const dist: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      updatedList.forEach((r) => {
        if (r.rating >= 1 && r.rating <= 5) dist[r.rating] = (dist[r.rating] || 0) + 1;
      });

      return {
        ...prev,
        averageRating: avg,
        totalReviews: updatedList.length,
        ratingDistribution: dist,
        reviews: updatedList,
        myReview: savedReview,
      };
    });
  };

  const isAuthor = Boolean(summary.myReview);

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-2xl font-bold text-[#2D1F23]">
              {isSponsorView ? 'Audited Attendee Feedback & Sentiment' : 'Attendee Reviews & Feedback'}
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#63474D]/10 text-[#63474D]">
              {summary.totalReviews} {summary.totalReviews === 1 ? 'Review' : 'Reviews'}
            </span>
          </div>
          <p className="text-xs text-gray-500">
            {isSponsorView
              ? 'Verifiable attendee satisfaction ratings and experiential feedback for sponsor justification.'
              : isOrganizerView
              ? 'Direct feedback from registered participants. The writer can edit their own comment at any time; all views are transparent and audited.'
              : 'Authentic reviews from registered community members.'}
          </p>
        </div>

        {canWriteReview && (
          <div className="shrink-0">
            <Button
              onClick={() => setIsModalOpen(true)}
              variant={isAuthor ? 'outline' : 'primary'}
              size="sm"
              icon={isAuthor ? <Edit3 className="w-4 h-4 text-[#63474D]" /> : <Star className="w-4 h-4 fill-white" />}
            >
              {isAuthor ? 'Edit Your Review' : 'Write a Review'}
            </Button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          <div className="h-28 bg-gray-100 rounded-3xl"></div>
          <div className="h-24 bg-gray-100 rounded-2xl"></div>
        </div>
      ) : summary.totalReviews === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-[#E8DDD7] text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-[#63474D]/10 text-[#63474D] flex items-center justify-center mx-auto">
            <MessageSquare className="w-7 h-7" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h3 className="font-serif font-bold text-lg text-[#2D1F23]">No Feedback Recorded Yet</h3>
            <p className="text-xs text-[#756366] leading-relaxed">
              {canWriteReview
                ? 'Be the first participant to share your feedback, highlight learnings, and rate the event experience.'
                : 'Attendees who registered for this event will be able to share structured feedback and ratings here.'}
            </p>
          </div>
          {canWriteReview && (
            <Button
              onClick={() => setIsModalOpen(true)}
              variant="primary"
              size="sm"
              icon={<Star className="w-4 h-4 fill-white" />}
            >
              Leave First Review
            </Button>
          )}
        </div>
      ) : (
        <ReviewsSummaryAndList summary={summary} onEditMyReview={() => setIsModalOpen(true)} />
      )}

      <ReviewModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        eventId={eventId}
        eventTitle={eventTitle}
        existingReview={summary.myReview}
        onReviewSaved={handleReviewSaved}
        onReviewDeleted={fetchReviews}
      />
    </div>
  );
};
