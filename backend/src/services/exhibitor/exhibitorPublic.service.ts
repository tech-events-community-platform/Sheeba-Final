import { query } from '../../config/db';
import { CacheService } from '../cache.service';

export async function getPublicEventExhibitors(eventId: string): Promise<
  Array<{
    id: string;
    businessName: string;
    category: string | null;
    showcaseDescription: string | null;
    spaceSqm: number;
    boothNumber: string | null;
    logoUrl: string | null;
    websiteUrl: string | null;
    source: string;
  }>
> {
  const cacheKey = `exhibitors:public:${eventId}`;
  const cached = await CacheService.get<any[]>(cacheKey);
  if (cached) return cached;

  const callRes = await query('SELECT is_enabled FROM exhibitor_calls WHERE event_id = $1', [eventId]);
  if (callRes.rows.length === 0 || !callRes.rows[0].is_enabled) {
    await CacheService.set(cacheKey, [], 60);
    return [];
  }

  const res = await query(
    `SELECT 
       v.id,
       COALESCE(u.company_name, u.organization, v.business_name) as business_name,
       COALESCE(u.industry_category, v.category) as category,
       v.showcase_description,
       v.space_sqm,
       v.booth_number,
       COALESCE(v.logo_url, u.avatar_url) as logo_url,
       COALESCE(u.company_website, v.website_url) as website_url,
       v.source
     FROM event_vendors v
     LEFT JOIN users u ON u.id = v.user_id
     WHERE v.event_id = $1 AND v.status = 'confirmed' AND v.deleted_at IS NULL
     ORDER BY business_name ASC`,
    [eventId]
  );

  const result = res.rows.map((row) => ({
    id: row.id,
    businessName: row.business_name,
    category: row.category,
    showcaseDescription: row.showcase_description,
    spaceSqm: parseFloat(row.space_sqm) || 1,
    boothNumber: row.booth_number,
    logoUrl: row.logo_url,
    websiteUrl: row.website_url,
    source: row.source,
  }));

  await CacheService.set(cacheKey, result, 60);
  return result;
}

export async function exploreOpenCalls(filters?: { category?: string; search?: string }): Promise<any[]> {
  const cacheKey = `exhibitors:explore:${JSON.stringify(filters || {})}`;
  const cached = await CacheService.get<any[]>(cacheKey);
  if (cached) return cached;

  let sql = `
    SELECT 
      ec.id as exhibitor_call_id, ec.event_id, ec.status as call_status, ec.pricing_mode,
      ec.total_space_sqm, ec.price_per_sqm, ec.fixed_fee, ec.sheeba_cut_percent, ec.max_exhibitors,
      ec.specifications, ec.custom_questions, ec.application_deadline, ec.description as space_description,
      e.title as event_title, e.description as event_description, e.category as event_category,
      e.event_type, e.event_date, e.location as event_location, e.venue_name,
      e.banner_url, e.poster_image_url,
      u.organization as organizer_organization, u.full_name as organizer_name,
      COALESCE(SUM(v.space_sqm) FILTER (WHERE v.status IN ('confirmed', 'accepted_awaiting_payment')), 0)::float as space_allocated,
      COUNT(v.id) FILTER (WHERE v.status IN ('confirmed', 'accepted_awaiting_payment'))::int as confirmed_vendors_count
    FROM exhibitor_calls ec
    JOIN events e ON e.id = ec.event_id
    JOIN users u ON u.id = e.organizer_id
    LEFT JOIN event_vendors v ON v.event_id = e.id AND v.deleted_at IS NULL
    WHERE ec.is_enabled = TRUE
      AND ec.status IN ('open', 'draft')
      AND (ec.application_deadline IS NULL OR ec.application_deadline >= NOW())
      AND (COALESCE(e.end_date, e.event_date)::date >= CURRENT_DATE - INTERVAL '7 days' OR e.event_date IS NOT NULL)
      AND e.status NOT IN ('cancelled', 'canceled')
      AND e.deleted_at IS NULL
  `;
  const params: any[] = [];
  let paramIndex = 1;

  if (filters?.category && filters.category !== 'all') {
    sql += ` AND e.category ILIKE $${paramIndex++}`;
    params.push(`%${filters.category}%`);
  }
  if (filters?.search && filters.search.trim()) {
    sql += ` AND (e.title ILIKE $${paramIndex} OR e.location ILIKE $${paramIndex} OR ec.specifications ILIKE $${paramIndex})`;
    params.push(`%${filters.search.trim()}%`);
    paramIndex++;
  }

  sql += ` GROUP BY ec.id, e.id, u.id ORDER BY e.event_date ASC`;

  const res = await query(sql, params);
  const eligibleCalls: any[] = [];

  for (const row of res.rows) {
    const pricingMode = row.pricing_mode || 'per_sqm';
    const basePrice = parseFloat(row.price_per_sqm) || 0;
    const fixedFee = parseFloat(row.fixed_fee) || 0;
    const cutPercent = parseFloat(row.sheeba_cut_percent) || 30;
    const finalPricePerSqm = basePrice * (1 + cutPercent / 100);
    const finalFixedFee = fixedFee * (1 + cutPercent / 100);
    const totalSpace = parseFloat(row.total_space_sqm) || 0;
    const spaceAllocated = parseFloat(row.space_allocated) || 0;
    const spaceRemaining = Math.max(0, totalSpace - spaceAllocated);
    const maxExhibitors = parseInt(row.max_exhibitors, 10) || 10;
    const confirmedVendorsCount = parseInt(row.confirmed_vendors_count, 10) || 0;

    if (maxExhibitors > 0 && confirmedVendorsCount >= maxExhibitors) continue;
    if (pricingMode === 'per_sqm' && totalSpace > 0 && spaceRemaining <= 0) continue;

    eligibleCalls.push({
      id: row.exhibitor_call_id,
      eventId: row.event_id,
      eventTitle: row.event_title,
      eventDescription: row.event_description,
      eventCategory: row.event_category,
      eventType: row.event_type,
      eventDate: row.event_date,
      eventLocation: row.event_location,
      venueName: row.venue_name,
      bannerUrl: row.banner_url || row.poster_image_url,
      organizerOrganization: row.organizer_organization || row.organizer_name,
      pricingMode,
      totalSpaceSqm: totalSpace,
      spaceAllocated,
      spaceRemaining,
      maxExhibitors,
      confirmedVendorsCount,
      specifications: row.specifications,
      customQuestions: row.custom_questions || [],
      applicationDeadline: row.application_deadline,
      spaceDescription: row.space_description,
      finalPricePerSqm: Math.round(finalPricePerSqm),
      pricePerSqm: basePrice,
      fixedFee,
      finalFixedFee: Math.round(finalFixedFee),
      sheebaCutPercent: cutPercent,
    });
  }

  await CacheService.set(cacheKey, eligibleCalls, 60);
  return eligibleCalls;
}
