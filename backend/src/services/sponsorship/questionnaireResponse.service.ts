import { query } from '../../config/db';
import { ensureQuestionnaireTables, isAttendeeSharingAllowed, parseDealStatus } from './sponsorshipHelpers';
import { getSponsorQuestionnaire } from './questionnaireDef.service';

export async function recordAttendeeResponse(
  dealId: string,
  sponsorId: string,
  attendeeId: string,
  answers: Record<string, any>,
  recordedBy?: string,
  status = 'COMPLETED'
): Promise<any> {
  const dealRes = await query(
    `SELECT sd.id, sd.sponsor_id, sd.status, sd.sponsor_notes, sa.event_title, sa.organizer_id
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     WHERE sd.id = $1 AND sd.sponsor_id = $2`,
    [dealId, sponsorId]
  );

  if (!dealRes.rowCount || dealRes.rowCount === 0) {
    const err: any = new Error('Deal relationship not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }

  const deal = dealRes.rows[0];
  const dealStatus = parseDealStatus(deal.status, deal.sponsor_notes);

  if (dealStatus !== 'DEAL_ACCEPTED') {
    const err: any = new Error('Cannot record responses for an unaccepted deal.');
    err.statusCode = 403;
    throw err;
  }

  if (!isAttendeeSharingAllowed(deal)) {
    const err: any = new Error('Attendee-information sharing is not enabled for this event.');
    err.statusCode = 403;
    throw err;
  }

  await ensureQuestionnaireTables();

  const q = await getSponsorQuestionnaire(dealId, sponsorId);
  const questionsSnapshot = q.questions || [];
  const questionnaireId = q.id && !String(q.id).startsWith('default_') ? q.id : null;
  const versionNumber = q.version_number || 1;

  for (const quest of questionsSnapshot) {
    if (quest.required) {
      const val = answers[quest.id];
      if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
        const err: any = new Error(`Answer required for: "${quest.question}"`);
        err.statusCode = 400;
        throw err;
      }
    }
  }

  const existing = await query(
    `SELECT id FROM sponsor_attendee_responses
     WHERE deal_id = $1 AND sponsor_id = $2 AND attendee_id = $3`,
    [dealId, sponsorId, attendeeId]
  );

  if (existing.rowCount && existing.rowCount > 0) {
    const updRes = await query(
      `UPDATE sponsor_attendee_responses
       SET answers = $1, questions_snapshot = $2, status = $3, recorded_by = $4, updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [JSON.stringify(answers), JSON.stringify(questionsSnapshot), status, recordedBy || sponsorId, existing.rows[0].id]
    );
    return updRes.rows[0];
  } else {
    const insRes = await query(
      `INSERT INTO sponsor_attendee_responses (
         deal_id, sponsor_id, attendee_id, questionnaire_id, version_number,
         questions_snapshot, answers, status, recorded_by, created_at, updated_at
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
       RETURNING *`,
      [
        dealId,
        sponsorId,
        attendeeId,
        questionnaireId,
        versionNumber,
        JSON.stringify(questionsSnapshot),
        JSON.stringify(answers),
        status,
        recordedBy || sponsorId,
      ]
    );
    return insRes.rows[0];
  }
}

export async function getAttendeeResponse(dealId: string, sponsorId: string, attendeeId: string): Promise<any> {
  await ensureQuestionnaireTables();
  try {
    const res = await query(
      `SELECT * FROM sponsor_attendee_responses
       WHERE deal_id = $1 AND sponsor_id = $2 AND attendee_id = $3`,
      [dealId, sponsorId, attendeeId]
    );
    return res.rows[0] || null;
  } catch (err: any) {
    return null;
  }
}

export async function getDealResponsesForExport(dealId: string, sponsorId: string): Promise<any> {
  await ensureQuestionnaireTables();
  try {
    const res = await query(
      `SELECT r.*, u.name AS attendee_name, u.email AS attendee_email
       FROM sponsor_attendee_responses r
       LEFT JOIN users u ON u.id = r.attendee_id
       WHERE r.deal_id = $1 AND r.sponsor_id = $2
       ORDER BY r.created_at DESC`,
      [dealId, sponsorId]
    );
    return res.rows;
  } catch (err: any) {
    return [];
  }
}
