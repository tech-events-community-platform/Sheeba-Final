import { query } from '../../config/db';
import { CacheService } from '../cache.service';
import { RecycleBinService } from '../recycleBin.service';
import { UserRole } from '../../types';
import type { EventReviewItem } from '../review.service';

async function invalidateReviewCaches(eventId: string): Promise<void> {
  await CacheService.delPattern(`*http:*/api/reviews/event/${eventId}*`);
  await CacheService.delPattern(`*http:*/api/events/${eventId}*`);
  await CacheService.delPattern(`event:${eventId}*`);
  await CacheService.delPattern(`report:${eventId}*`);
}

function formatSavedReview(saved: any, user: { full_name?: string; avatar_url?: string } | undefined): EventReviewItem {
  return {
    id: saved.id,
    eventId: saved.event_id,
    userId: saved.user_id,
    userName: user?.full_name || 'Attendee',
    userAvatar: user?.avatar_url,
    rating: Number(saved.rating),
    comment: saved.comment,
    isAnonymous: Boolean(saved.is_anonymous),
    isVerifiedAttendee: true,
    isMyReview: true,
    createdAt: saved.created_at,
    updatedAt: saved.updated_at,
  };
}

export async function upsertReview(
  eventId: string,
  userId: string,
  data: { rating: number; comment: string; isAnonymous?: boolean }
): Promise<EventReviewItem> {
  const eventRes = await query('SELECT id, title FROM events WHERE id = $1', [eventId]);
  if (!eventRes.rowCount || eventRes.rowCount === 0) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const regRes = await query(
    `SELECT id FROM registrations WHERE event_id = $1 AND user_id = $2 AND status = 'registered'`,
    [eventId, userId]
  );

  if (!regRes.rowCount || regRes.rowCount === 0) {
    const badgeOrTicket = await query(
      `SELECT 1 FROM tickets WHERE event_id = $1 AND user_id = $2
       UNION
       SELECT 1 FROM badge_awards WHERE event_id = $1 AND user_id = $2`,
      [eventId, userId]
    );
    if (!badgeOrTicket.rowCount || badgeOrTicket.rowCount === 0) {
      const err: any = new Error('Only registered or attended participants can review this event.');
      err.statusCode = 403;
      throw err;
    }
  }

  const insertRes = await query(
    `INSERT INTO event_reviews (event_id, user_id, rating, comment, is_anonymous, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
     ON CONFLICT (event_id, user_id)
     DO UPDATE SET 
       rating = EXCLUDED.rating,
       comment = EXCLUDED.comment,
       is_anonymous = EXCLUDED.is_anonymous,
       updated_at = NOW()
     RETURNING *`,
    [eventId, userId, data.rating, data.comment.trim(), Boolean(data.isAnonymous)]
  );

  await invalidateReviewCaches(eventId);

  const saved = insertRes.rows[0];
  const userRes = await query('SELECT full_name, avatar_url FROM users WHERE id = $1', [userId]);
  return formatSavedReview(saved, userRes.rows[0]);
}

export async function updateReview(
  reviewId: string,
  userId: string,
  data: { rating?: number; comment?: string; isAnonymous?: boolean }
): Promise<EventReviewItem> {
  const existingRes = await query('SELECT * FROM event_reviews WHERE id = $1', [reviewId]);
  if (!existingRes.rowCount || existingRes.rowCount === 0) {
    const err: any = new Error('Review not found.');
    err.statusCode = 404;
    throw err;
  }

  const existing = existingRes.rows[0];
  if (existing.user_id !== userId) {
    const err: any = new Error('Permission denied. You can only edit your own review.');
    err.statusCode = 403;
    throw err;
  }

  const updatedRating = data.rating !== undefined ? data.rating : existing.rating;
  const updatedComment = data.comment !== undefined ? data.comment.trim() : existing.comment;
  const updatedAnonymous = data.isAnonymous !== undefined ? data.isAnonymous : existing.is_anonymous;

  const updateRes = await query(
    `UPDATE event_reviews
     SET rating = $1, comment = $2, is_anonymous = $3, updated_at = NOW()
     WHERE id = $4 AND user_id = $5
     RETURNING *`,
    [updatedRating, updatedComment, updatedAnonymous, reviewId, userId]
  );

  await invalidateReviewCaches(existing.event_id);

  const saved = updateRes.rows[0];
  const userRes = await query('SELECT full_name, avatar_url FROM users WHERE id = $1', [userId]);
  return formatSavedReview(saved, userRes.rows[0]);
}

export async function deleteReview(reviewId: string, userId: string, userRole?: UserRole): Promise<boolean> {
  const existingRes = await query('SELECT * FROM event_reviews WHERE id = $1', [reviewId]);
  if (!existingRes.rowCount || existingRes.rowCount === 0) {
    const err: any = new Error('Review not found.');
    err.statusCode = 404;
    throw err;
  }

  const existing = existingRes.rows[0];
  if (existing.user_id !== userId && userRole !== 'admin') {
    const err: any = new Error('Permission denied. You can only delete your own review.');
    err.statusCode = 403;
    throw err;
  }

  await query('UPDATE event_reviews SET deleted_at = NOW(), deleted_by = $1 WHERE id = $2', [userId, reviewId]);

  await RecycleBinService.recordAuditLog({
    entityType: 'review',
    entityId: reviewId,
    action: 'soft_delete',
    performedBy: userId,
    entityTitle: `Review on event ${existing.event_id}`,
    metadata: { eventId: existing.event_id, rating: existing.rating },
  });
  await invalidateReviewCaches(existing.event_id);
  return true;
}
