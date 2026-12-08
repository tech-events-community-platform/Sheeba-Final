import bcrypt from 'bcryptjs';
import { query, getClient } from '../../config/db';
import { generateRandomInitialPassword } from '../../utils/credential.util';
import { EmailService } from '../email.service';
import { EventService } from '../event.service';
import { ScannerPrivacyUtil } from '../../utils/scannerPrivacy.util';
import { CacheService } from '../cache.service';

export interface ScannerSummary {
  id: string;
  scannerUserId: string;
  name: string;
  email: string;
  avatarUrl?: string;
  isActive: boolean;
  assignedAt: string;
  scannedCount: number;
}

async function assertEventOrganizer(eventId: string, organizerId: string, userRole?: string) {
  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }
  if (event.organizerId !== organizerId && userRole !== 'admin') {
    const err: any = new Error('Unauthorized. You are not the organizer of this event.');
    err.statusCode = 403;
    throw err;
  }
  return event;
}

export async function assignScanners(params: {
  eventId: string;
  organizerId: string;
  emails: string[];
  userRole?: string;
}): Promise<{ addedCount: number; message: string }> {
  const { eventId, organizerId, emails, userRole } = params;
  const event = await assertEventOrganizer(eventId, organizerId, userRole);
  const realEventId = event.id;

  const cleanEmails = Array.from(
    new Set(
      emails
        .map((e) => (e || '').trim().toLowerCase())
        .filter((e) => e.length > 0 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e))
    )
  );

  if (cleanEmails.length === 0) {
    return { addedCount: 0, message: 'No valid scanner email addresses provided.' };
  }

  await query('UPDATE events SET requires_scanners = TRUE, updated_at = NOW() WHERE id = $1', [realEventId]);

  let addedCount = 0;
  const client = await getClient();

  try {
    for (const email of cleanEmails) {
      const userCheck = await client.query(
        'SELECT id, email, full_name, role FROM users WHERE LOWER(email) = $1',
        [email]
      );

      let scannerUserId: string;
      let isNewUser = false;
      let initialPassword = '';
      let targetName = '';

      if (userCheck.rowCount && userCheck.rowCount > 0) {
        scannerUserId = userCheck.rows[0].id;
        targetName = userCheck.rows[0].full_name;
      } else {
        isNewUser = true;
        initialPassword = generateRandomInitialPassword(12);
        const passwordHash = await bcrypt.hash(initialPassword, 10);
        targetName = email.split('@')[0];

        const createRes = await client.query(
          `INSERT INTO users (email, password_hash, full_name, role, must_change_password)
           VALUES ($1, $2, $3, 'attendee', TRUE)
           RETURNING id, full_name`,
          [email, passwordHash, targetName]
        );
        scannerUserId = createRes.rows[0].id;
      }

      const activeCheck = await client.query(
        'SELECT id FROM event_scanners WHERE event_id = $1 AND scanner_user_id = $2 AND is_active = TRUE',
        [realEventId, scannerUserId]
      );
      if (activeCheck.rowCount && activeCheck.rowCount > 0) continue;

      await client.query(
        `INSERT INTO event_scanners (event_id, scanner_user_id, assigned_by, is_active)
         VALUES ($1, $2, $3, TRUE)`,
        [realEventId, scannerUserId, organizerId]
      );

      addedCount++;

      const formattedEventDate = ScannerPrivacyUtil.toLocalDayString(event.date);
      if (isNewUser) {
        EmailService.sendScannerAssignmentNewUserEmail({
          toEmail: email,
          fullName: targetName,
          eventTitle: event.title,
          organizerName: (event as any).organizerName || 'The Organizer',
          eventDate: formattedEventDate || event.date,
          location: event.location,
          initialPassword,
        }).catch((err) => console.error(`[ScannerService] Failed to send new user scanner email to ${email}:`, err));
      } else {
        EmailService.sendScannerAssignmentExistingUserEmail({
          toEmail: email,
          fullName: targetName,
          eventTitle: event.title,
          organizerName: (event as any).organizerName || 'The Organizer',
          eventDate: formattedEventDate || event.date,
          location: event.location,
        }).catch((err) => console.error(`[ScannerService] Failed to send existing user scanner email to ${email}:`, err));
      }
    }
  } finally {
    client.release();
  }

  await CacheService.delPattern(`event:${realEventId}*`);
  return {
    addedCount,
    message: `Successfully assigned ${addedCount} scanner(s) to "${event.title}".`,
  };
}

export async function removeScanner(params: {
  eventId: string;
  organizerId: string;
  scannerUserId: string;
  userRole?: string;
}): Promise<{ message: string }> {
  const { eventId, organizerId, scannerUserId, userRole } = params;
  const event = await assertEventOrganizer(eventId, organizerId, userRole);
  const realEventId = event.id;

  await query(
    `UPDATE event_scanners 
     SET is_active = FALSE, revoked_at = NOW(), updated_at = NOW()
     WHERE event_id = $1 AND scanner_user_id = $2 AND is_active = TRUE`,
    [realEventId, scannerUserId]
  );

  await CacheService.delPattern(`event:${realEventId}*`);
  return { message: 'Scanner access immediately revoked.' };
}

export async function toggleScanners(params: {
  eventId: string;
  organizerId: string;
  enabled: boolean;
  userRole?: string;
}): Promise<{ requiresScanners: boolean; revokedCount: number; message: string }> {
  const { eventId, organizerId, enabled, userRole } = params;
  const event = await assertEventOrganizer(eventId, organizerId, userRole);
  const realEventId = event.id;
  let revokedCount = 0;

  if (!enabled) {
    const deactRes = await query(
      `UPDATE event_scanners 
       SET is_active = FALSE, revoked_at = NOW(), updated_at = NOW()
       WHERE event_id = $1 AND is_active = TRUE`,
      [realEventId]
    );
    revokedCount = deactRes.rowCount || 0;
    await query('UPDATE events SET requires_scanners = FALSE, updated_at = NOW() WHERE id = $1', [realEventId]);
  } else {
    await query('UPDATE events SET requires_scanners = TRUE, updated_at = NOW() WHERE id = $1', [realEventId]);
  }

  await CacheService.delPattern(`event:${realEventId}*`);
  return {
    requiresScanners: enabled,
    revokedCount,
    message: enabled
      ? 'Scanner functionality enabled. You can now assign staff members.'
      : `Scanner functionality disabled. Immediately revoked door access for ${revokedCount} scanner(s).`,
  };
}

export async function getEventScanners(
  eventId: string,
  organizerId: string,
  userRole?: string
): Promise<{ requiresScanners: boolean; scanners: ScannerSummary[] }> {
  const event = await assertEventOrganizer(eventId, organizerId, userRole);
  const realEventId = event.id;
  const requiresScanners = Boolean(event.requiresScanners || (event as any).requires_scanners);

  const res = await query(
    `SELECT 
       es.id, es.scanner_user_id, es.is_active, es.created_at,
       u.full_name, u.email, u.avatar_url,
       (SELECT COUNT(*) FROM check_ins ci WHERE ci.event_id = es.event_id AND ci.approved_by = es.scanner_user_id AND ci.voided_at IS NULL)::int AS scanned_count
     FROM event_scanners es
     JOIN users u ON u.id = es.scanner_user_id
     WHERE es.event_id = $1 AND es.is_active = TRUE
     ORDER BY es.created_at ASC`,
    [realEventId]
  );

  return {
    requiresScanners,
    scanners: (res.rows || []).map((row) => ({
      id: row.id,
      scannerUserId: row.scanner_user_id,
      name: row.full_name,
      email: row.email,
      avatarUrl: row.avatar_url,
      isActive: row.is_active,
      assignedAt: row.created_at,
      scannedCount: row.scanned_count || 0,
    })),
  };
}
