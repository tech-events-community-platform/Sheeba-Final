import { query } from '../../config/db';
import { SponsorReportData } from '../../types';
import { ReviewService } from '../review.service';

export async function fetchReportTelemetry(event: { id: string; currency?: string }) {
  const badgesRes = await query(
    `SELECT badge_code, COUNT(*)::INTEGER AS count
     FROM badge_awards
     WHERE event_id = $1 AND revoked_at IS NULL
     GROUP BY badge_code`,
    [event.id]
  );

  const uniqueBadgeHoldersRes = await query(
    `SELECT COUNT(DISTINCT ba.user_id)::INTEGER AS unique_holders
     FROM badge_awards ba
     JOIN registrations r
       ON r.event_id = ba.event_id
      AND r.user_id = ba.user_id
      AND r.status = 'registered'
      AND r.deleted_at IS NULL
      AND COALESCE(r.approval_status, 'approved') <> 'rejected'
     WHERE ba.event_id = $1 AND ba.revoked_at IS NULL`,
    [event.id]
  );

  const badgeCounts = { attended: 0, participant: 0, winner: 0, speaker: 0 };
  for (const badge of badgesRes.rows) {
    if (badge.badge_code in badgeCounts) {
      (badgeCounts as Record<string, number>)[badge.badge_code] = parseInt(badge.count, 10);
    }
  }
  const uniqueBadgeHolders = parseInt(uniqueBadgeHoldersRes.rows[0]?.unique_holders || '0', 10);

  const checkinStatsRes = await query(
    `SELECT COUNT(*)::INTEGER AS total_checkin_records
     FROM check_ins ci
     JOIN registrations r ON ci.registration_id = r.id
     WHERE ci.event_id = $1
       AND ci.voided_at IS NULL
       AND r.deleted_at IS NULL
       AND r.status = 'registered'
       AND COALESCE(r.approval_status, 'approved') <> 'rejected'`,
    [event.id]
  );
  const totalCheckInRecords = parseInt(checkinStatsRes.rows[0]?.total_checkin_records || '0', 10);

  const hourlyRes = await query(
    `SELECT
      TO_CHAR(ci.approved_at AT TIME ZONE 'Africa/Addis_Ababa', 'HH12:00 AM') AS checkin_hour,
      DATE_TRUNC('hour', ci.approved_at AT TIME ZONE 'Africa/Addis_Ababa') AS trunc_hour,
      COUNT(*)::INTEGER AS count
     FROM check_ins ci
     JOIN registrations r ON ci.registration_id = r.id
     WHERE ci.event_id = $1
       AND ci.voided_at IS NULL
       AND r.deleted_at IS NULL
       AND r.status = 'registered'
       AND COALESCE(r.approval_status, 'approved') <> 'rejected'
     GROUP BY checkin_hour, trunc_hour
     ORDER BY trunc_hour ASC`,
    [event.id]
  );
  const hourlyCheckIns = hourlyRes.rows.map((row) => ({
    hour: row.checkin_hour,
    count: parseInt(row.count, 10),
  }));

  let reviewsSummary:
    | {
        averageRating: number;
        totalReviews: number;
        ratingDistribution: Record<number, number>;
        reviews: Array<{
          id: string;
          userId: string;
          userName: string;
          rating: number;
          comment: string;
          isAnonymous: boolean;
          isVerifiedAttendee: boolean;
        }>;
      }
    | undefined;

  try {
    const rev = await ReviewService.getEventReviews(event.id);
    reviewsSummary = {
      averageRating: rev.averageRating,
      totalReviews: rev.totalReviews,
      ratingDistribution: rev.ratingDistribution,
      reviews: rev.reviews.map((r) => ({
        id: r.id,
        userId: r.userId,
        userName: r.userName,
        rating: r.rating,
        comment: r.comment,
        isAnonymous: r.isAnonymous,
        isVerifiedAttendee: r.isVerifiedAttendee,
      })),
    };
  } catch (revErr) {
    console.warn('Could not load event reviews for report:', revErr);
  }

  let sponsorsAndExhibitors: NonNullable<SponsorReportData['sponsorsAndExhibitors']> = [];
  let exhibitorLeadSummary: NonNullable<SponsorReportData['exhibitorLeadSummary']> = {
    totalBoothVisitorsTracked: 0,
    vendorsWithLeadsTracked: 0,
  };
  try {
    const vendorsRes = await query(
      `SELECT ev.business_name, ev.category, ev.source, ev.status, ev.is_paid, ev.total_organizer_amount,
              COUNT(bv.id)::INTEGER AS booth_visitors_count
       FROM event_vendors ev
       LEFT JOIN exhibitor_booth_visitors bv ON bv.vendor_id = ev.id
       WHERE ev.event_id = $1
         AND ev.deleted_at IS NULL
         AND ev.status IN ('confirmed', 'accepted_awaiting_payment', 'pending')
       GROUP BY ev.id
       ORDER BY CASE WHEN ev.status = 'confirmed' THEN 0 ELSE 1 END, ev.created_at ASC`,
      [event.id]
    );
    sponsorsAndExhibitors = vendorsRes.rows.map((v: any) => ({
      businessName: v.business_name,
      category: v.category || undefined,
      source: v.source || 'applied',
      status: v.status || 'pending',
      isPaid: Boolean(v.is_paid),
      amount: parseFloat(v.total_organizer_amount || '0'),
      currency: event.currency || 'ETB',
      boothVisitorsCount: parseInt(v.booth_visitors_count || '0', 10),
    }));
    exhibitorLeadSummary = {
      totalBoothVisitorsTracked: sponsorsAndExhibitors.reduce(
        (sum, v) => sum + (v.boothVisitorsCount || 0),
        0
      ),
      vendorsWithLeadsTracked: sponsorsAndExhibitors.filter((v) => (v.boothVisitorsCount || 0) > 0).length,
    };
  } catch (vendorErr) {
    console.warn('Could not load event sponsor/exhibitor records:', vendorErr);
  }

  let savedRow: any = null;
  try {
    await query(
      `ALTER TABLE event_reports ADD COLUMN IF NOT EXISTS custom_sections JSONB DEFAULT '[]'::jsonb`
    ).catch(() => {});

    const savedRes = await query(
      `SELECT ai_narrative, custom_notes, custom_sections, updated_at FROM event_reports WHERE event_id = $1`,
      [event.id]
    );
    if (savedRes.rowCount && savedRes.rowCount > 0) {
      savedRow = savedRes.rows[0];
    }
  } catch (dbErr) {
    console.warn('Error reading saved event report:', dbErr);
  }

  return {
    badgeCounts,
    uniqueBadgeHolders,
    totalCheckInRecords,
    hourlyCheckIns,
    reviewsSummary,
    sponsorsAndExhibitors,
    exhibitorLeadSummary,
    savedRow,
  };
}
