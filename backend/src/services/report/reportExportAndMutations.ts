import { query } from '../../config/db';
import { SponsorReportData, UserRole } from '../../types';
import { EventService } from '../event.service';
import { CacheService } from '../cache.service';
import { getEventReport } from './reportBuilder';

export async function exportEventReportCsv(
  eventId: string,
  userId?: string,
  userRole?: UserRole
): Promise<{ filename: string; csvContent: string }> {
  const report = await getEventReport(eventId, userId, userRole);

  const escapeCsv = (value: any) => {
    if (value === null || value === undefined) return '""';
    const clean = String(value).replace(/"/g, '""');
    return `"${clean}"`;
  };

  const headers = [
    'Attendee Name',
    'Email',
    'Registration Date',
    'Status',
    'Check-in Time',
    'Badges Awarded',
    'Role',
    'Organization',
  ];

  const rows = (report.attendees || []).map((attendee) => {
    const answers = attendee.answers || {};
    return [
      escapeCsv(attendee.name),
      escapeCsv(attendee.email),
      escapeCsv(attendee.registrationDate),
      escapeCsv(attendee.status),
      escapeCsv(attendee.checkInTime || '—'),
      escapeCsv(attendee.badges?.join('; ') || '—'),
      escapeCsv(answers.sheba_role || answers.role || '—'),
      escapeCsv(attendee.organization || answers.sheba_organization || answers.organization || '—'),
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  const safeTitle = report.eventTitle.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase();
  const filename = `sheba_sponsor_report_${safeTitle}_${new Date().toISOString().slice(0, 10)}.csv`;

  return { filename, csvContent };
}

export async function updateEventReport(
  eventId: string,
  data: {
    aiNarrative?: Partial<SponsorReportData['aiNarrative']>;
    customNotes?: string;
    customSections?: SponsorReportData['customSections'];
  },
  userId?: string,
  userRole?: UserRole
): Promise<SponsorReportData> {
  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const isOwner = event.organizerId === userId;
  const isAdmin = userRole?.toLowerCase() === 'admin';
  if (!isOwner && !isAdmin) {
    const err: any = new Error('Forbidden. You are not authorized to edit this report.');
    err.statusCode = 403;
    throw err;
  }

  await query(
    `ALTER TABLE event_reports ADD COLUMN IF NOT EXISTS custom_sections JSONB DEFAULT '[]'::jsonb`
  ).catch(() => {});

  const currentReport = await getEventReport(eventId, userId, userRole, false);

  const mergedNarrative: any = {
    ...(currentReport.aiNarrative || {}),
    ...(data.aiNarrative || {}),
    _meta: {
      source: 'organizer_edited',
      metricsHash: currentReport.metricsHash,
      generatedAt: new Date().toISOString(),
    },
  };

  const notesToSave = data.customNotes !== undefined ? data.customNotes : (currentReport.customNotes || '');
  const sectionsToSave = data.customSections !== undefined ? data.customSections : (currentReport.customSections || []);

  if (sectionsToSave) {
    (mergedNarrative as any).customSections = sectionsToSave;
  }

  await query(
    `INSERT INTO event_reports (event_id, ai_narrative, custom_notes, custom_sections, updated_by, updated_at)
     VALUES ($1, $2, $3, $4, $5, NOW())
     ON CONFLICT (event_id)
     DO UPDATE SET
       ai_narrative = EXCLUDED.ai_narrative,
       custom_notes = EXCLUDED.custom_notes,
       custom_sections = EXCLUDED.custom_sections,
       updated_by = EXCLUDED.updated_by,
       updated_at = NOW()`,
    [event.id, JSON.stringify(mergedNarrative), notesToSave, JSON.stringify(sectionsToSave), userId]
  );

  await CacheService.delPattern(`report:${event.id}*`);
  await CacheService.delPattern(`report:${eventId}*`);
  await CacheService.delPattern('*http:*/api/reports*');

  return getEventReport(eventId, userId, userRole, false);
}

export async function resetEventReport(
  eventId: string,
  userId?: string,
  userRole?: UserRole
): Promise<SponsorReportData> {
  const event = await EventService.getEventById(eventId);
  if (!event) {
    const err: any = new Error('Event not found.');
    err.statusCode = 404;
    throw err;
  }

  const isOwner = event.organizerId === userId;
  const isAdmin = userRole?.toLowerCase() === 'admin';
  if (!isOwner && !isAdmin) {
    const err: any = new Error('Forbidden. You are not authorized to reset this report.');
    err.statusCode = 403;
    throw err;
  }

  await query(`DELETE FROM event_reports WHERE event_id = $1`, [event.id]);

  await CacheService.delPattern(`report:${event.id}*`);
  await CacheService.delPattern(`report:${eventId}*`);
  await CacheService.delPattern('*http:*/api/reports*');

  return getEventReport(eventId, userId, userRole, true);
}
