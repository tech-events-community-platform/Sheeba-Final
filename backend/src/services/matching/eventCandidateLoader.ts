import { query } from '../../config/db';
import { EventCandidate } from './matchingTypes';
import { computeEventDayExpiration } from '../../utils/qr.util';

export async function loadEventCandidates(): Promise<EventCandidate[]> {
  const eventsQuery = `
    SELECT 
      e.id, e.title, e.description, e.category, e.event_type, e.location, e.venue_name,
      e.event_date, e.capacity, e.is_paid, e.ticket_price, e.banner_url, e.poster_image_url, e.status,
      COUNT(DISTINCT r.id) AS registered_count,
      COUNT(DISTINCT CASE 
        WHEN (ci.id IS NOT NULL AND ci.voided_at IS NULL) 
          OR t.status IN ('CHECKED_IN', 'Used')
          OR (b.id IS NOT NULL AND b.revoked_at IS NULL)
        THEN r.id 
      END) AS checked_in_count,
      COUNT(DISTINCT CASE WHEN b.badge_code = 'attended' AND b.revoked_at IS NULL THEN b.id END) AS count_attended_badges,
      COUNT(DISTINCT CASE WHEN b.badge_code = 'participant' AND b.revoked_at IS NULL THEN b.id END) AS count_participant_badges,
      COUNT(DISTINCT CASE WHEN b.badge_code = 'winner' AND b.revoked_at IS NULL THEN b.id END) AS count_winner_badges,
      COUNT(DISTINCT CASE WHEN b.badge_code = 'speaker' AND b.revoked_at IS NULL THEN b.id END) AS count_speaker_badges,
      COALESCE(AVG(er.rating), 0)::NUMERIC(3, 2) AS avg_rating,
      COUNT(DISTINCT er.id) AS review_count
    FROM events e
    LEFT JOIN registrations r ON e.id = r.event_id AND r.status = 'registered' AND r.deleted_at IS NULL
    LEFT JOIN check_ins ci ON r.id = ci.registration_id AND ci.voided_at IS NULL
    LEFT JOIN tickets t ON e.id = t.event_id AND t.registration_id = r.id
    LEFT JOIN badge_awards b ON e.id = b.event_id AND b.revoked_at IS NULL
    LEFT JOIN event_reviews er ON e.id = er.event_id AND er.deleted_at IS NULL
    WHERE e.status NOT IN ('canceled', 'cancelled', 'draft', 'completed')
      AND e.deleted_at IS NULL
      AND e.event_date >= (CURRENT_DATE - INTERVAL '1 day')
    GROUP BY e.id
    ORDER BY e.event_date DESC
  `;

  const eventsRes = await query(eventsQuery);
  const now = new Date();
  const candidateRows = (eventsRes.rows || []).filter((row) => {
    const statusLower = String(row.status || '').toLowerCase();
    if (['canceled', 'cancelled', 'draft', 'completed'].includes(statusLower)) return false;
    if (row.event_date && now.getTime() > computeEventDayExpiration(row.event_date).getTime()) {
      return false;
    }
    return true;
  });

  if (candidateRows.length === 0) return [];

  const registrationAnswersRes = await query(`
    SELECT event_id, answers
    FROM registrations
    WHERE status = 'registered' AND deleted_at IS NULL AND answers IS NOT NULL AND answers::text != '{}'
  `);

  const eventRolesMap = new Map<string, Record<string, number>>();
  const eventSkillsMap = new Map<string, Record<string, number>>();

  for (const row of registrationAnswersRes.rows) {
    const eventId = row.event_id;
    const answers = row.answers || {};
    if (!eventRolesMap.has(eventId)) eventRolesMap.set(eventId, {});
    if (!eventSkillsMap.has(eventId)) eventSkillsMap.set(eventId, {});

    const roles = eventRolesMap.get(eventId)!;
    const skills = eventSkillsMap.get(eventId)!;

    const foundRole = answers.sheba_role || answers.role || answers.def_q_1;
    if (foundRole && typeof foundRole === 'string' && foundRole.trim()) {
      const cleanRole = foundRole.trim();
      roles[cleanRole] = (roles[cleanRole] || 0) + 1;
    }

    const rawInterests = answers.sheba_interests || answers.interests || answers.def_q_2;
    if (rawInterests) {
      const list = Array.isArray(rawInterests) ? rawInterests : String(rawInterests).split(/[,;\n]/);
      for (const item of list) {
        const cleanItem = String(item).trim();
        if (cleanItem && cleanItem.length > 1 && cleanItem.toUpperCase() !== 'N/A') {
          skills[cleanItem] = (skills[cleanItem] || 0) + 1;
        }
      }
    }
  }

  return candidateRows.map((row) => {
    const registeredCount = parseInt(row.registered_count || '0', 10);
    const checkedInCount = parseInt(row.checked_in_count || '0', 10);
    const verifiedAttendanceRate = registeredCount > 0 ? Math.round((checkedInCount / registeredCount) * 100) : 0;

    return {
      id: row.id,
      title: row.title,
      description: row.description || '',
      category: row.category || 'Tech',
      eventType: row.event_type || 'workshop',
      location: row.location || 'Addis Ababa',
      eventDate: row.event_date ? new Date(row.event_date).toISOString() : new Date().toISOString(),
      capacity: parseInt(row.capacity || '100', 10),
      registeredCount,
      checkedInCount,
      verifiedAttendanceRate,
      bannerUrl: row.poster_image_url || row.banner_url || undefined,
      isPaid: Boolean(row.is_paid),
      ticketPrice: parseFloat(row.ticket_price || '0'),
      attendeeRoles: eventRolesMap.get(row.id) || {},
      attendeeSkills: eventSkillsMap.get(row.id) || {},
      badgeCounts: {
        attended: parseInt(row.count_attended_badges || '0', 10) || checkedInCount,
        participant: parseInt(row.count_participant_badges || '0', 10),
        winner: parseInt(row.count_winner_badges || '0', 10),
        speaker: parseInt(row.count_speaker_badges || '0', 10),
      },
      averageRating: parseFloat(row.avg_rating || '0'),
      reviewCount: parseInt(row.review_count || '0', 10),
    };
  });
}
