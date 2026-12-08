import { query } from '../../config/db';
import { UserRole } from '../../types';
import { RecycleBinService } from '../recycleBin.service';
import { ScannerService } from '../scanner.service';
import { AuditService } from '../audit.service';
import { SubscriptionService } from '../subscription.service';
import { getEventById } from './eventQueries.service';
import { invalidateEventCaches } from './eventFormatter';

const ALLOWED_UPDATE_FIELDS = [
  'title',
  'description',
  'event_type',
  'location',
  'venue_name',
  'capacity',
  'status',
  'is_paid',
  'is_publicized',
  'ticket_price',
  'event_date',
  'start_time',
  'end_time',
  'time_str',
  'banner_url',
  'poster_image_url',
  'custom_questions',
  'requires_approval',
  'payment_methods',
  'requires_scanners',
];

const KEY_MAP: Record<string, string> = {
  type: 'event_type',
  ticketPrice: 'ticket_price',
  isPaid: 'is_paid',
  date: 'event_date',
  startTime: 'start_time',
  endTime: 'end_time',
  time: 'time_str',
  venueName: 'venue_name',
  posterImageUrl: 'poster_image_url',
  bannerUrl: 'banner_url',
  customQuestions: 'custom_questions',
  paymentMethods: 'payment_methods',
  isPublicized: 'is_publicized',
  requiresApproval: 'requires_approval',
  requiresScanners: 'requires_scanners',
  requires_scanners: 'requires_scanners',
};

export async function updateEvent(
  eventId: string,
  userId: string,
  userRole: UserRole,
  data: any
): Promise<any> {
  const existing = await query(
    'SELECT id, organizer_id, share_link_token, start_time, end_time, deleted_at, is_publicity_moderated, publicity_takedown_reason FROM events WHERE id::text = $1 OR share_link_token = $1',
    [eventId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const row = existing.rows[0] as any;
  if (row.deleted_at) {
    const err: any = new Error('Cannot update an event that is in the Recycle Bin. Please restore it first.');
    err.statusCode = 400;
    throw err;
  }

  const realId = row.id;
  if (row.organizer_id !== userId && userRole !== 'admin') {
    const err: any = new Error('You are not authorized to update this event.');
    err.statusCode = 403;
    throw err;
  }

  const inputData: any = { ...data };
  if ((inputData.startTime || inputData.endTime) && !inputData.time && !inputData.time_str) {
    const sTime = inputData.startTime || row.start_time || '09:00 AM';
    const eTime = inputData.endTime || row.end_time || '05:00 PM';
    inputData.time_str = `${sTime} - ${eTime} EAT`;
  }

  if (inputData.requiresScanners === false || inputData.requires_scanners === false) {
    await ScannerService.toggleScanners({
      eventId: realId,
      organizerId: userId,
      enabled: false,
      userRole,
    });
  }

  const isPublicizeAttempt = inputData.isPublicized === true || inputData.is_publicized === true;
  if (isPublicizeAttempt && row.is_publicity_moderated && userRole?.toLowerCase() !== 'admin') {
    const err: any = new Error(
      `Public discovery for this event was taken down by administration due to: "${row.publicity_takedown_reason || 'Code of Conduct / Policy violation'}". Only an authorized administrator can restore community discovery.`
    );
    err.statusCode = 403;
    err.code = 'PUBLICITY_MODERATED';
    throw err;
  }

  const fields: string[] = [];
  const values: any[] = [];
  let counter = 1;

  for (const [key, value] of Object.entries(inputData)) {
    const dbKey = KEY_MAP[key] || key;
    if (!ALLOWED_UPDATE_FIELDS.includes(dbKey)) continue;

    fields.push(`${dbKey} = $${counter++}`);
    if (dbKey === 'requires_approval' || dbKey === 'requires_scanners' || dbKey === 'is_publicized') {
      values.push(Boolean(value));
    } else if (dbKey === 'custom_questions' || dbKey === 'payment_methods') {
      values.push(typeof value === 'string' ? value : JSON.stringify(value || []));
    } else if (dbKey === 'event_date') {
      values.push(new Date(value as string));
    } else {
      values.push(value);
    }
  }

  if (fields.length === 0) return getEventById(realId);

  fields.push('updated_at = NOW()');
  values.push(realId);

  await query(`UPDATE events SET ${fields.join(', ')} WHERE id = $${counter} RETURNING *`, values);
  await invalidateEventCaches(realId, eventId, row.share_link_token, true);

  const updatedEvt = await getEventById(realId);
  const isPublicizedChange = inputData.isPublicized !== undefined || inputData.is_publicized !== undefined;
  const isNowPublicized = Boolean(inputData.isPublicized ?? inputData.is_publicized);

  await AuditService.logAction({
    action: isPublicizedChange && isNowPublicized ? 'EVENT_PUBLICIZED' : 'EVENT_UPDATED',
    category: 'EVENTS',
    entityType: 'event',
    entityId: realId,
    entityTitle: updatedEvt?.title || row.title,
    performedBy: userId,
    details:
      isPublicizedChange && isNowPublicized
        ? `Event "${updatedEvt?.title}" published to community discovery`
        : `Event details updated for "${updatedEvt?.title}"`,
    metadata: { fieldsUpdated: Object.keys(inputData) },
  });

  return updatedEvt;
}

export async function deleteEvent(eventId: string, userId: string, userRole: UserRole): Promise<boolean> {
  const existing = await query(
    'SELECT id, organizer_id, share_link_token, title FROM events WHERE id::text = $1 OR share_link_token = $1',
    [eventId]
  );
  if (!existing.rowCount || existing.rowCount === 0) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const row = existing.rows[0] as any;
  const realId = row.id;

  if (row.organizer_id !== userId && userRole !== 'admin') {
    const err: any = new Error('Unauthorized to delete this event.');
    err.statusCode = 403;
    throw err;
  }

  await query('UPDATE events SET deleted_at = NOW(), deleted_by = $1 WHERE id = $2', [userId, realId]);
  await SubscriptionService.syncEventsUsed(row.organizer_id);

  await RecycleBinService.recordAuditLog({
    entityType: 'event',
    entityId: realId,
    action: 'soft_delete',
    performedBy: userId,
    entityTitle: row.title || 'Event',
  });

  await invalidateEventCaches(realId, eventId, row.share_link_token, true);
  return true;
}
