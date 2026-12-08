import { query } from '../../config/db';
import { ensureQuestionnaireTables } from './sponsorshipHelpers';

export async function getSponsorQuestionnaire(dealId: string, sponsorId: string): Promise<any> {
  const dealRes = await query(
    `SELECT sd.id, sd.sponsor_id, sd.status, sd.sponsor_notes, sa.event_title
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     WHERE sd.id = $1 AND sd.sponsor_id = $2`,
    [dealId, sponsorId]
  );

  if (!dealRes.rowCount || dealRes.rowCount === 0) {
    const err: any = new Error('Sponsorship relationship not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }

  await ensureQuestionnaireTables();

  try {
    const qRes = await query(
      `SELECT id, deal_id, sponsor_id, version_number, title, questions, is_active, created_at, updated_at
       FROM sponsor_questionnaires
       WHERE deal_id = $1 AND sponsor_id = $2 AND is_active = true
       ORDER BY version_number DESC LIMIT 1`,
      [dealId, sponsorId]
    );

    if (qRes.rowCount && qRes.rowCount > 0) {
      return qRes.rows[0];
    }
  } catch (err: any) {
    console.warn('DB query error getting sponsor questionnaire, returning default:', err?.message);
  }

  return {
    id: `default_${dealId}`,
    deal_id: dealId,
    sponsor_id: sponsorId,
    version_number: 1,
    title: `${dealRes.rows[0]?.event_title || 'Event'} Attendee Survey`,
    questions: [
      {
        id: 'q_default_1',
        question: 'What interest brings you to our brand activation today?',
        type: 'SHORT_TEXT',
        required: true,
        options: [],
      },
      {
        id: 'q_default_2',
        question: 'How likely are you to explore our services or partner with us?',
        type: 'RATING',
        required: false,
        options: ['1', '2', '3', '4', '5'],
      },
      {
        id: 'q_default_3',
        question: 'Which area best describes your professional focus?',
        type: 'SINGLE_CHOICE',
        required: false,
        options: ['Corporate / Enterprise', 'Startup / Tech', 'Government / NGO', 'Student / Individual'],
      },
    ],
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

export async function saveSponsorQuestionnaire(
  dealId: string,
  sponsorId: string,
  title: string,
  questions: any[]
): Promise<any> {
  const dealRes = await query(
    `SELECT id, sponsor_id FROM sponsorship_deals WHERE id = $1 AND sponsor_id = $2`,
    [dealId, sponsorId]
  );

  if (!dealRes.rowCount || dealRes.rowCount === 0) {
    const err: any = new Error('Sponsorship relationship not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }

  await ensureQuestionnaireTables();

  const latestRes = await query(
    `SELECT id, version_number FROM sponsor_questionnaires
     WHERE deal_id = $1 AND sponsor_id = $2
     ORDER BY version_number DESC LIMIT 1`,
    [dealId, sponsorId]
  );

  let nextVersion = 1;
  let shouldInsertNewVersion = true;

  if (latestRes.rowCount && latestRes.rowCount > 0) {
    const latest = latestRes.rows[0];
    const respCountRes = await query(
      `SELECT COUNT(*)::int AS count FROM sponsor_attendee_responses
       WHERE deal_id = $1 AND sponsor_id = $2 AND version_number = $3`,
      [dealId, sponsorId, latest.version_number]
    );
    const responsesCount = respCountRes.rows[0]?.count || 0;

    if (responsesCount > 0) {
      nextVersion = latest.version_number + 1;
      shouldInsertNewVersion = true;
    } else {
      nextVersion = latest.version_number;
      shouldInsertNewVersion = false;
    }
  }

  if (shouldInsertNewVersion) {
    await query(
      `UPDATE sponsor_questionnaires SET is_active = false
       WHERE deal_id = $1 AND sponsor_id = $2`,
      [dealId, sponsorId]
    );

    const insRes = await query(
      `INSERT INTO sponsor_questionnaires (deal_id, sponsor_id, version_number, title, questions, is_active, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, true, NOW(), NOW())
       RETURNING *`,
      [dealId, sponsorId, nextVersion, title || 'Attendee Engagement Questionnaire', JSON.stringify(questions)]
    );
    return insRes.rows[0];
  } else {
    const updRes = await query(
      `UPDATE sponsor_questionnaires
       SET title = $1, questions = $2, updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [title || 'Attendee Engagement Questionnaire', JSON.stringify(questions), latestRes.rows[0].id]
    );
    return updRes.rows[0];
  }
}
