import { query } from '../../config/db';
import { EventService } from '../event.service';
import { CacheService } from '../cache.service';

export function extractCleanTokenOrCode(input: string): string {
  const raw = (input || '').trim();
  if (!raw) return '';

  const tokenParamMatch = raw.match(/token=([^&\s\n\r]+)/i);
  if (tokenParamMatch) return decodeURIComponent(tokenParamMatch[1]);

  const tokenLabelMatch = raw.match(/Token:\s*([^\s\n\r]+)/i);
  if (tokenLabelMatch) return tokenLabelMatch[1].trim();

  const codeParamMatch = raw.match(/code=([^&\s\n\r]+)/i);
  if (codeParamMatch) return decodeURIComponent(codeParamMatch[1]);

  const codeLabelMatch = raw.match(/(?:Ticket Code|Ticket|Code|Pass Code):\s*([^\s\n\r]+)/i);
  if (codeLabelMatch) return codeLabelMatch[1].trim();

  const shbMatch = raw.match(/SHB-[A-Z0-9]+-[0-9]{4}/i);
  if (shbMatch) return shbMatch[0].trim();

  const attendeeMatch = raw.match(/Attendee:\s*([^\n\r]+)/i);
  if (attendeeMatch) return attendeeMatch[1].trim();

  if (raw.startsWith('http://') || raw.startsWith('https://')) {
    try {
      const parsedUrl = new URL(raw);
      const token = parsedUrl.searchParams.get('token');
      const code = parsedUrl.searchParams.get('code');
      if (token) return token;
      if (code) return code;
    } catch {}
  }

  return raw;
}

export async function assertActiveEventForCheckin(eventId: string) {
  const event = await EventService.getEventById(eventId);
  if (!event) {
    const deletedCheck = await query('SELECT title, deleted_at FROM events WHERE id::text = $1', [eventId]);
    if (deletedCheck.rowCount && deletedCheck.rows[0].deleted_at) {
      const err: any = new Error(`Cannot check in: The event "${deletedCheck.rows[0].title}" is currently in the Recycle Bin.`);
      err.statusCode = 400;
      err.code = 'EVENT_DELETED';
      throw err;
    }
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }
  return event;
}

export async function invalidateCheckinCaches(realEventId: string, eventId: string, attendeeId?: string) {
  await CacheService.delPattern(`event:${realEventId}*`);
  await CacheService.delPattern(`report:${realEventId}*`);
  if (eventId !== realEventId) {
    await CacheService.delPattern(`event:${eventId}*`);
    await CacheService.delPattern(`report:${eventId}*`);
    await CacheService.delPattern(`*http:*/api/events/${eventId}*`);
  }
  await CacheService.delPattern('*http:*/api/reports*');
  await CacheService.delPattern('events:list*');
  await CacheService.delPattern(`*http:*/api/events/${realEventId}*`);
  if (attendeeId) {
    await CacheService.delPattern(`*http:*user:${attendeeId}*`);
  }
  await CacheService.delPattern('matching:recommendations:*');
}
