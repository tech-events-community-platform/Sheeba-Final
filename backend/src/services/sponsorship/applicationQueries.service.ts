import { query } from '../../config/db';
import { ISponsorshipApplication } from '../../types';
import { CacheService } from '../cache.service';

export async function getOrganizerApplications(organizerId: string): Promise<ISponsorshipApplication[]> {
  const res = await query<ISponsorshipApplication>(
    `SELECT 
      sa.*,
      u.organization AS organizer_organization,
      u.full_name AS organizer_name,
      u.avatar_url AS organizer_avatar,
      COALESCE((
        SELECT COUNT(*)::int 
        FROM sponsorship_deals sd 
        WHERE sd.application_id = sa.id AND sd.status IN ('APPROVED', 'INTERESTED') AND sd.deleted_at IS NULL
      ), 0) AS interested_sponsors_count,
      COALESCE((
        SELECT COUNT(*)::int 
        FROM sponsorship_deals sd 
        WHERE sd.application_id = sa.id AND sd.status = 'APPROVED' AND sd.deleted_at IS NULL
      ), 0) AS approved_sponsors_count
    FROM sponsorship_applications sa
    JOIN users u ON sa.organizer_id = u.id
    WHERE sa.organizer_id = $1 AND sa.deleted_at IS NULL
    ORDER BY sa.created_at DESC`,
    [organizerId]
  );

  return res.rows;
}

export async function getAllApplicationsForAdmin(): Promise<ISponsorshipApplication[]> {
  const res = await query<ISponsorshipApplication>(
    `SELECT 
      sa.*,
      u.organization AS organizer_organization,
      u.full_name AS organizer_name,
      u.avatar_url AS organizer_avatar,
      u.email AS organizer_email,
      COALESCE((
        SELECT COUNT(*)::int 
        FROM sponsorship_deals sd 
        WHERE sd.application_id = sa.id AND sd.deleted_at IS NULL
      ), 0) AS interested_sponsors_count
    FROM sponsorship_applications sa
    JOIN users u ON sa.organizer_id = u.id
    WHERE sa.deleted_at IS NULL
    ORDER BY sa.created_at DESC`
  );
  return res.rows;
}

export async function getAllOpenApplications(filters?: {
  category?: string;
  search?: string;
  minBudget?: number;
  maxBudget?: number;
}): Promise<ISponsorshipApplication[]> {
  const cacheKey = `sponsorship:explore:${JSON.stringify(filters || {})}`;
  const cached = await CacheService.get<ISponsorshipApplication[]>(cacheKey);
  if (cached) {
    return cached;
  }

  let sql = `
    SELECT 
      sa.*,
      u.organization AS organizer_organization,
      u.full_name AS organizer_name,
      u.avatar_url AS organizer_avatar,
      COALESCE((
        SELECT COUNT(*)::int 
        FROM sponsorship_deals sd 
        WHERE sd.application_id = sa.id AND sd.status IN ('APPROVED', 'INTERESTED') AND sd.deleted_at IS NULL
      ), 0) AS interested_sponsors_count
    FROM sponsorship_applications sa
    JOIN users u ON sa.organizer_id = u.id
    WHERE sa.status != 'CLOSED' AND sa.deleted_at IS NULL AND COALESCE(sa.is_taken_down, FALSE) = FALSE
  `;

  const params: any[] = [];
  let paramIdx = 1;

  if (filters?.category && filters.category !== 'All') {
    sql += ` AND LOWER(sa.category) = LOWER($${paramIdx++})`;
    params.push(filters.category);
  }

  if (filters?.search && filters.search.trim()) {
    sql += ` AND (LOWER(sa.event_title) LIKE $${paramIdx} OR LOWER(sa.location) LIKE $${paramIdx} OR LOWER(sa.description) LIKE $${paramIdx} OR LOWER(u.organization) LIKE $${paramIdx})`;
    params.push(`%${filters.search.trim().toLowerCase()}%`);
    paramIdx++;
  }

  if (filters?.minBudget) {
    sql += ` AND sa.funding_goal >= $${paramIdx++}`;
    params.push(Number(filters.minBudget));
  }

  if (filters?.maxBudget) {
    sql += ` AND sa.funding_goal <= $${paramIdx++}`;
    params.push(Number(filters.maxBudget));
  }

  sql += ` ORDER BY sa.created_at DESC`;

  const res = await query<ISponsorshipApplication>(sql, params);
  await CacheService.set(cacheKey, res.rows, 60);
  return res.rows;
}

export async function getApplicationById(
  id: string,
  userId?: string
): Promise<ISponsorshipApplication & { organizer_events_count?: number; user_deal_status?: string; user_deal?: any }> {
  const cacheKey = `sponsorship:app:${id}`;
  let appData = await CacheService.get<any>(cacheKey);
  if (!appData) {
    const res = await query<any>(
      `SELECT 
        sa.*,
        u.organization AS organizer_organization,
        u.full_name AS organizer_name,
        u.avatar_url AS organizer_avatar,
        u.email AS organizer_account_email,
        COALESCE((
          SELECT COUNT(*)::int 
          FROM events e 
          WHERE e.organizer_id = sa.organizer_id
        ), 0) AS organizer_events_count,
        COALESCE((
          SELECT COUNT(*)::int 
          FROM sponsorship_deals sd 
          WHERE sd.application_id = sa.id AND sd.status IN ('APPROVED', 'INTERESTED', 'DEAL_ACCEPTED') AND sd.deleted_at IS NULL
        ), 0) AS interested_sponsors_count
      FROM sponsorship_applications sa
      JOIN users u ON sa.organizer_id = u.id
      WHERE sa.id = $1`,
      [id]
    );

    if (!res.rowCount || res.rowCount === 0) {
      const err: any = new Error('Sponsorship application not found.');
      err.statusCode = 404;
      throw err;
    }

    appData = res.rows[0];
    await CacheService.set(cacheKey, appData, 60);
  }

  let userDeal = null;
  let userDealStatus = null;
  if (userId) {
    try {
      const dealRes = await query<any>(
        `SELECT id, status, package_name, pledged_amount, allow_attendee_sharing, created_at, updated_at
         FROM sponsorship_deals
         WHERE application_id = $1 AND sponsor_id = $2 AND deleted_at IS NULL
         ORDER BY updated_at DESC
         LIMIT 1`,
        [id, userId]
      );
      if (dealRes.rowCount && dealRes.rowCount > 0) {
        userDeal = dealRes.rows[0];
        userDealStatus = dealRes.rows[0].status;
      }
    } catch (dealErr) {
      // Safe fallback
    }
  }

  return {
    ...appData,
    user_deal: userDeal,
    user_deal_status: userDealStatus,
  };
}
