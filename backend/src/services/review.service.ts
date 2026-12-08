import * as reviewQueries from './review/reviewQueries.service';
import * as reviewMutations from './review/reviewMutations.service';

export interface EventReviewItem {
  id: string;
  eventId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  rating: number;
  comment: string;
  isAnonymous: boolean;
  isVerifiedAttendee: boolean;
  isMyReview?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface EventReviewsSummary {
  averageRating: number;
  totalReviews: number;
  ratingDistribution: Record<number, number>;
  reviews: EventReviewItem[];
  myReview?: EventReviewItem | null;
}

export class ReviewService {
  static getEventReviews = reviewQueries.getEventReviews;
  static getUserReview = reviewQueries.getUserReview;
  static upsertReview = reviewMutations.upsertReview;
  static updateReview = reviewMutations.updateReview;
  static deleteReview = reviewMutations.deleteReview;
}
