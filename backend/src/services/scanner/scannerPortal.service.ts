import { query } from '../../config/db';
import { EventService } from '../event.service';
import { ScannerPrivacyUtil } from '../../utils/scannerPrivacy.util';

export interface AssignedEventSummary {
  id: string;
  title: string;
  type: string;
  date: string;
  timeStr?: string;
  location: string;
  venueName?: string;
  organizerName: string;
  organizerId: string;
  isEventToday: boolean;
  isEventPassed: boolean;
  myScannedCount: number;
  totalAttendeesCount: number;
}

export async function assertScannerOrOrganizerAccess(
  userId: string,
  eventId: string,
  userRole?: string
): Promise<boolean> {
  if (userRole === 'admin') return true;

  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found or inactive.');
    err.statusCode = 404;
    throw err;
  }

  const realEventId = event.id;
  if (event.organizerId === userId) return true;

  if (!event.requiresScanners && !(event as any).requires_scanners) {
    const err: any = new Error('Scanner door access is currently disabled for this event.');
    err.statusCode = 403;
    throw err;
  }

  const scanRes = await query(
    `SELECT id FROM event_scanners 
     WHERE event_id = $1 AND scanner_user_id = $2 AND is_active = TRUE`,
    [realEventId, userId]
  );

  if (!scanRes.rowCount || scanRes.rowCount === 0) {
    const err: any = new Error('Unauthorized. You are not assigned as an active scanner for this event.');
    err.statusCode = 403;
    throw err;
  }

  return true;
}

export async function hasActiveScannerAssignments(userId: string): Promise<boolean> {
  const res = await query(
    `SELECT 1 FROM event_scanners es
     JOIN events e ON e.id = es.event_id
     WHERE es.scanner_user_id = $1 
       AND es.is_active = TRUE 
       AND e.requires_scanners = TRUE 
       AND e.deleted_at IS NULL
     LIMIT 1`,
    [userId]
  );
  return Boolean(res.rowCount && res.rowCount > 0);
}

export async function getMyAssignedEvents(userId: string): Promise<AssignedEventSummary[]> {
  const res = await query(
    `SELECT 
       e.id, e.title, e.event_type, e.event_date, e.time_str, e.location, e.venue_name, e.organizer_id,
       u_org.full_name AS organizer_name,
       (SELECT COUNT(*) FROM check_ins ci WHERE ci.event_id = e.id AND ci.approved_by = $1 AND ci.voided_at IS NULL)::int AS my_scanned_count,
       (SELECT COUNT(*) FROM check_ins ci WHERE ci.event_id = e.id AND ci.voided_at IS NULL)::int AS total_attendees_count
     FROM event_scanners es
     JOIN events e ON e.id = es.event_id
     LEFT JOIN users u_org ON u_org.id = e.organizer_id
     WHERE es.scanner_user_id = $1 
       AND es.is_active = TRUE 
       AND e.requires_scanners = TRUE 
       AND e.deleted_at IS NULL
     ORDER BY e.event_date ASC`,
    [userId]
  );

  return (res.rows || []).map((row) => ({
    id: row.id,
    title: row.title,
    type: row.event_type,
    date: row.event_date,
    timeStr: row.time_str,
    location: row.location,
    venueName: row.venue_name,
    organizerName: row.organizer_name || 'Event Organizer',
    organizerId: row.organizer_id,
    isEventToday: ScannerPrivacyUtil.isEventTodayInLocalTime(row.event_date),
    isEventPassed: ScannerPrivacyUtil.isEventPassedInLocalTime(row.event_date),
    myScannedCount: row.my_scanned_count || 0,
    totalAttendeesCount: row.total_attendees_count || 0,
  }));
}

export async function getScannerEventAttendance(userId: string, eventId: string): Promise<{
  eventId: string;
  isEventToday: boolean;
  isEventPassed: boolean;
  totalScannedCount: number;
  attendees: Array<{
    id: string;
    attendeeName: string;
    attendeeEmail?: string;
    ticketCode?: string;
    approvedAt: string;
  }>;
  privacyNotice?: string;
}> {
  await assertScannerOrOrganizerAccess(userId, eventId);

  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const realEventId = event.id;
  const isToday = ScannerPrivacyUtil.isEventTodayInLocalTime(event.date);
  const isPassed = ScannerPrivacyUtil.isEventPassedInLocalTime(event.date);

  const countRes = await query(
    `SELECT COUNT(*)::int AS count 
     FROM check_ins 
     WHERE event_id = $1 AND approved_by = $2 AND voided_at IS NULL`,
    [realEventId, userId]
  );
  const totalScannedCount = countRes.rows[0]?.count || 0;

  if (!isToday) {
    return {
      eventId: realEventId,
      isEventToday: false,
      isEventPassed: isPassed,
      totalScannedCount,
      attendees: [],
      privacyNotice: isPassed
        ? 'Event has concluded. In accordance with attendee privacy standards, detailed records are archived. Only aggregate scan counts are retained.'
        : 'Detailed attendee records will become accessible on the event day.',
    };
  }

  const attendeeRes = await query(
    `SELECT 
       ci.id, ci.approved_at,
       u.full_name AS attendee_name, u.email AS attendee_email,
       t.ticket_code
     FROM check_ins ci
     JOIN users u ON u.id = ci.user_id
     LEFT JOIN tickets t ON t.registration_id = ci.registration_id
     WHERE ci.event_id = $1 AND ci.approved_by = $2 AND ci.voided_at IS NULL
     ORDER BY ci.approved_at DESC`,
    [realEventId, userId]
  );

  return {
    eventId: realEventId,
    isEventToday: true,
    isEventPassed: false,
    totalScannedCount,
    attendees: (attendeeRes.rows || []).map((row) => ({
      id: row.id,
      attendeeName: row.attendee_name,
      attendeeEmail: row.attendee_email,
      ticketCode: row.ticket_code,
      approvedAt: row.approved_at,
    })),
  };
}
