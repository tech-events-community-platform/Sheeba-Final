import { query } from '../../config/db';
import type { EventReviewItem, EventReviewsSummary } from '../review.service';

export async function getEventReviews(eventId: string, currentUserId?: string): Promise<EventReviewsSummary> {
  const queryText = `
    SELECT 
      r.id, r.event_id, r.user_id, r.rating, r.comment, r.is_anonymous, r.created_at, r.updated_at,
      u.full_name, u.email, u.avatar_url,
      (
        EXISTS(
          SELECT 1 FROM badge_awards b 
          WHERE b.event_id = r.event_id AND b.user_id = r.user_id AND b.badge_code = 'attended' AND b.revoked_at IS NULL
        ) 
        OR EXISTS(
          SELECT 1 FROM check_ins ci 
          WHERE ci.event_id = r.event_id AND ci.user_id = r.user_id AND ci.voided_at IS NULL
        )
      ) AS is_verified_attendee
    FROM event_reviews r
    JOIN users u ON r.user_id = u.id
    WHERE r.event_id = $1 AND r.deleted_at IS NULL
    ORDER BY r.created_at DESC
  `;

  const result = await query(queryText, [eventId]);
  const rows = result.rows;

  const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  let sumRating = 0;
  let myReview: EventReviewItem | null = null;

  const reviews: EventReviewItem[] = rows.map((row) => {
    const isOwner = Boolean(currentUserId && currentUserId === row.user_id);
    const rating = Number(row.rating);
    sumRating += rating;
    if (rating >= 1 && rating <= 5) {
      ratingDistribution[rating] = (ratingDistribution[rating] || 0) + 1;
    }

    const item: EventReviewItem = {
      id: row.id,
      eventId: row.event_id,
      userId: row.user_id,
      userName: row.is_anonymous && !isOwner ? 'Verified Participant' : row.full_name,
      userAvatar: row.is_anonymous && !isOwner ? undefined : row.avatar_url,
      rating,
      comment: row.comment,
      isAnonymous: Boolean(row.is_anonymous),
      isVerifiedAttendee: Boolean(row.is_verified_attendee),
      isMyReview: isOwner,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };

    if (isOwner) {
      myReview = item;
    }

    return item;
  });

  const totalReviews = rows.length;
  const averageRating = totalReviews > 0 ? parseFloat((sumRating / totalReviews).toFixed(1)) : 0;

  return {
    averageRating,
    totalReviews,
    ratingDistribution,
    reviews,
    myReview,
  };
}

export async function getUserReview(eventId: string, userId: string): Promise<EventReviewItem | null> {
  const res = await query(
    `SELECT r.*, u.full_name, u.avatar_url
     FROM event_reviews r
     JOIN users u ON r.user_id = u.id
     WHERE r.event_id = $1 AND r.user_id = $2 AND r.deleted_at IS NULL`,
    [eventId, userId]
  );

  if (!res.rowCount || res.rowCount === 0) {
    return null;
  }

  const row = res.rows[0];
  return {
    id: row.id,
    eventId: row.event_id,
    userId: row.user_id,
    userName: row.full_name,
    userAvatar: row.avatar_url,
    rating: Number(row.rating),
    comment: row.comment,
    isAnonymous: Boolean(row.is_anonymous),
    isVerifiedAttendee: true,
    isMyReview: true,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
