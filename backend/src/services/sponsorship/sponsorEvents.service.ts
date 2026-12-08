import { query } from '../../config/db';
import { ensureQuestionnaireTables, isAttendeeSharingAllowed, parseDealStatus } from './sponsorshipHelpers';

export async function getSponsorMyEvents(sponsorId: string): Promise<any[]> {
  try {
    const sql = `
      SELECT 
        sd.id AS deal_id, sd.application_id, sd.sponsor_id,
        sd.status AS raw_deal_status, sd.package_name, sd.pledged_amount,
        sd.sponsor_notes, sd.allow_attendee_sharing,
        sd.created_at AS interest_expressed_at, sd.updated_at AS deal_updated_at,
        sa.event_title, sa.event_type, sa.category, sa.expected_date, sa.location,
        sa.expected_attendees, sa.funding_goal, sa.currency, sa.status AS application_status,
        u.full_name AS organizer_name, u.organization AS organizer_organization,
        u.avatar_url AS organizer_avatar, u.email AS organizer_email, u.phone AS organizer_phone
      FROM sponsorship_deals sd
      JOIN sponsorship_applications sa ON sd.application_id = sa.id
      LEFT JOIN users u ON sa.organizer_id = u.id
      WHERE sd.sponsor_id = $1 AND sd.deleted_at IS NULL AND sa.deleted_at IS NULL
      ORDER BY sd.updated_at DESC
    `;

    const res = await query(sql, [sponsorId]);

    const eventsWithSharing = await Promise.all(
      res.rows.map(async (row: any) => {
        let dealStatus = parseDealStatus(row.raw_deal_status, row.sponsor_notes);
        if (dealStatus === 'PENDING') {
          dealStatus = 'INTERESTED';
        } else if (dealStatus === 'APPROVED') {
          dealStatus = 'DEAL_ACCEPTED';
        }

        const allowSharing = isAttendeeSharingAllowed(row);

        let checkedInCount = 0;
        if (allowSharing && dealStatus === 'DEAL_ACCEPTED') {
          try {
            const countRes = await query(
              `SELECT COUNT(DISTINCT ci.id)::int AS count
               FROM check_ins ci
               JOIN events e ON ci.event_id = e.id
               WHERE ci.voided_at IS NULL AND (
                 e.title ILIKE $1 OR e.id = (
                   SELECT id FROM events WHERE title ILIKE $1 LIMIT 1
                 )
               )`,
              [`%${row.event_title.trim()}%`]
            );
            checkedInCount = countRes.rows[0]?.count || 0;
          } catch (countErr) {
            checkedInCount = 0;
          }
        }

        return {
          deal_id: row.deal_id,
          application_id: row.application_id,
          event_title: row.event_title,
          event_type: row.event_type,
          category: row.category,
          expected_date: row.expected_date,
          location: row.location,
          expected_attendees: row.expected_attendees ? Number(row.expected_attendees) : 0,
          funding_goal: row.funding_goal ? Number(row.funding_goal) : 0,
          currency: row.currency || 'ETB',
          package_name: row.package_name,
          pledged_amount: row.pledged_amount ? Number(row.pledged_amount) : 0,
          deal_status: dealStatus,
          allow_attendee_sharing: allowSharing,
          checked_in_count: checkedInCount,
          organizer: {
            name: row.organizer_name,
            organization: row.organizer_organization,
            avatar_url: row.organizer_avatar,
            email: row.organizer_email,
            phone: row.organizer_phone,
          },
          created_at: row.interest_expressed_at,
          updated_at: row.deal_updated_at,
        };
      })
    );

    return eventsWithSharing;
  } catch (err: any) {
    console.warn('Failed to retrieve sponsor my-events, returning safe fallback:', err?.message);
    return [];
  }
}

export async function getSponsorReportsSummary(sponsorId: string): Promise<any> {
  await ensureQuestionnaireTables();

  const myEvents = await getSponsorMyEvents(sponsorId);
  const grantedEvents = myEvents.filter(
    (e) => e.deal_status === 'DEAL_ACCEPTED' && e.allow_attendee_sharing
  );

  const summaries = await Promise.all(
    grantedEvents.map(async (event) => {
      let responsesCount = 0;
      try {
        const respRes = await query(
          `SELECT COUNT(*)::int AS count
           FROM sponsor_attendee_responses
           WHERE deal_id = $1 AND sponsor_id = $2 AND status = 'COMPLETED'`,
          [event.deal_id, sponsorId]
        );
        responsesCount = respRes.rows[0]?.count || 0;
      } catch (err) {
        responsesCount = 0;
      }

      return {
        deal_id: event.deal_id,
        event_title: event.event_title,
        expected_date: event.expected_date,
        location: event.location,
        checked_in_count: event.checked_in_count || 0,
        responses_count: responsesCount,
        status: 'RECORDING_ACTIVE',
      };
    })
  );

  return {
    total_granted_events: grantedEvents.length,
    total_responses_recorded: summaries.reduce((sum, s) => sum + s.responses_count, 0),
    events: summaries,
  };
}
