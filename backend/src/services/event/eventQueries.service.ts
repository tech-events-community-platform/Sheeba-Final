import { query } from '../../config/db';
import { CacheService } from '../cache.service';
import { formatEvent } from './eventFormatter';

const EVENT_WITH_COUNTS_SELECT = `
  SELECT 
    e.*,
    u.full_name AS organizer_name,
    u.organization AS organizer_organization,
    u.email AS organizer_email,
    COUNT(DISTINCT r.id) AS registered_count,
    COUNT(DISTINCT CASE 
      WHEN (ci.id IS NOT NULL AND ci.voided_at IS NULL) 
        OR t.status IN ('CHECKED_IN', 'Used')
        OR (b.id IS NOT NULL AND b.revoked_at IS NULL)
      THEN r.id 
    END) AS checked_in_count
  FROM events e
  JOIN users u ON e.organizer_id = u.id
  LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'registered' AND r.deleted_at IS NULL
  LEFT JOIN check_ins ci ON r.id = ci.registration_id AND ci.voided_at IS NULL
  LEFT JOIN tickets t ON e.id = t.event_id AND t.registration_id = r.id
  LEFT JOIN badge_awards b ON b.event_id = e.id AND b.user_id = r.user_id AND b.badge_code = 'attended' AND b.revoked_at IS NULL
`;

export async function getEvents(
  filters: {
    search?: string;
    type?: string;
    status?: string;
    organizerId?: string;
    isPublicized?: boolean | string;
  } = {}
) {
  const cacheKey = `events:list:${JSON.stringify(filters || {})}`;
  const cached = await CacheService.get<any[]>(cacheKey);
  if (cached) return cached;

  const { search, type, status, organizerId, isPublicized } = filters;
  const conditions: string[] = ['e.deleted_at IS NULL'];
  const values: any[] = [];
  let counter = 1;

  if (organizerId) {
    conditions.push(`e.organizer_id = $${counter++}`);
    values.push(organizerId);
  }
  if (isPublicized !== undefined) {
    if (isPublicized === true || isPublicized === 'true') conditions.push(`e.is_publicized = TRUE`);
    else if (isPublicized === false || isPublicized === 'false') conditions.push(`e.is_publicized = FALSE`);
  }
  if (status && status !== 'All') {
    conditions.push(`e.status = $${counter++}`);
    values.push(status);
  }
  if (type && type !== 'All') {
    conditions.push(`e.event_type = $${counter++}`);
    values.push(type);
  }
  if (search) {
    conditions.push(
      `(e.title ILIKE $${counter} OR e.description ILIKE $${counter} OR e.location ILIKE $${counter} OR u.full_name ILIKE $${counter})`
    );
    values.push(`%${search}%`);
    counter++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const queryText = `
    ${EVENT_WITH_COUNTS_SELECT}
    ${whereClause}
    GROUP BY e.id, u.id
    ORDER BY e.event_date DESC
  `;

  const result = await query(queryText, values);
  const events = result.rows.map(formatEvent);
  await CacheService.set(cacheKey, events, 30);
  return events;
}

export async function getEventById(identifier: string): Promise<any> {
  const cacheKey = `event:${identifier}`;
  const cached = await CacheService.get<any>(cacheKey);
  if (cached) return cached;

  const queryText = `
    ${EVENT_WITH_COUNTS_SELECT}
    WHERE (e.id::text = $1 OR e.share_link_token = $1) AND e.deleted_at IS NULL
    GROUP BY e.id, u.id
  `;

  const result = await query(queryText, [identifier]);
  if (!result.rowCount || result.rowCount === 0) return null;

  const formatted = formatEvent(result.rows[0]);
  await CacheService.set(cacheKey, formatted, 60);
  if (formatted.id && formatted.id !== identifier) {
    await CacheService.set(`event:${formatted.id}`, formatted, 60);
  }
  if (formatted.shareLinkToken && formatted.shareLinkToken !== identifier) {
    await CacheService.set(`event:${formatted.shareLinkToken}`, formatted, 60);
  }

  return formatted;
}
