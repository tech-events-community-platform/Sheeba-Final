import { query } from '../../config/db';
import { CacheService } from '../cache.service';
import { isAttendeeSharingAllowed, parseDealStatus } from './sponsorshipHelpers';

async function updateDealStatusWithNoteFallback(
  dealId: string,
  targetStatus: string,
  currentNotes: string | null,
  extraWhere = '',
  extraParams: any[] = [],
  reasonTag = ''
): Promise<any> {
  try {
    const res = await query(
      `UPDATE sponsorship_deals
       SET status = $1, updated_at = NOW()
       WHERE id = $2 ${extraWhere}
       RETURNING *`,
      [targetStatus, dealId, ...extraParams]
    );
    await CacheService.delPattern('*http:*/api/sponsorship*');
    return { ...res.rows[0], status: targetStatus };
  } catch (dbErr: any) {
    console.warn(`DB constraint violation caught on ${targetStatus} update, safely tagging in sponsor_notes:`, dbErr?.message);
    const cleanNotes = (currentNotes || '').replace(/\[STATUS:[^\]]+\]/g, '').trim();
    const newNotes = `${cleanNotes} [STATUS:${targetStatus}]${reasonTag}`.trim();

    const res = await query(
      `UPDATE sponsorship_deals
       SET sponsor_notes = $1, updated_at = NOW()
       WHERE id = $2 ${extraWhere}
       RETURNING *`,
      [newNotes, dealId, ...extraParams]
    );
    await CacheService.delPattern('*http:*/api/sponsorship*');
    return { ...res.rows[0], status: targetStatus };
  }
}

export async function acceptDeal(dealId: string, organizerId: string): Promise<any> {
  const checkRes = await query(
    `SELECT sd.id, sd.sponsor_id, sd.application_id, sd.sponsor_notes, sa.organizer_id
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     WHERE sd.id = $1 AND sa.organizer_id = $2`,
    [dealId, organizerId]
  );

  if (!checkRes.rowCount || checkRes.rowCount === 0) {
    const err: any = new Error('Deal not found or you are not authorized to accept this deal.');
    err.statusCode = 404;
    throw err;
  }

  return updateDealStatusWithNoteFallback(dealId, 'DEAL_ACCEPTED', checkRes.rows[0].sponsor_notes);
}

export async function rejectDeal(dealId: string, organizerId: string, reason?: string): Promise<any> {
  const checkRes = await query(
    `SELECT sd.id, sd.sponsor_id, sd.application_id, sd.sponsor_notes, sa.organizer_id
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     WHERE sd.id = $1 AND sa.organizer_id = $2`,
    [dealId, organizerId]
  );

  if (!checkRes.rowCount || checkRes.rowCount === 0) {
    const err: any = new Error('Deal not found or you are not authorized to reject this deal.');
    err.statusCode = 404;
    throw err;
  }

  const reasonTag = reason ? ` [REASON:${reason.trim()}]` : '';
  return updateDealStatusWithNoteFallback(dealId, 'REJECTED', checkRes.rows[0].sponsor_notes, '', [], reasonTag);
}

export async function withdrawDeal(dealId: string, sponsorId: string): Promise<any> {
  const checkRes = await query(
    `SELECT id, sponsor_id, application_id, status, sponsor_notes
     FROM sponsorship_deals
     WHERE id = $1 AND sponsor_id = $2`,
    [dealId, sponsorId]
  );

  if (!checkRes.rowCount || checkRes.rowCount === 0) {
    const err: any = new Error('Deal not found or unauthorized.');
    err.statusCode = 404;
    throw err;
  }

  const currentDeal = checkRes.rows[0];
  if (parseDealStatus(currentDeal.status, currentDeal.sponsor_notes) === 'DEAL_ACCEPTED') {
    const err: any = new Error('Cannot withdraw a deal that has already been accepted by the organizer. Please contact the organizer.');
    err.statusCode = 400;
    throw err;
  }

  return updateDealStatusWithNoteFallback(dealId, 'WITHDRAWN', currentDeal.sponsor_notes, 'AND sponsor_id = $3', [sponsorId]);
}

export async function toggleAttendeeSharing(
  dealId: string,
  organizerId: string,
  allowSharing: boolean
): Promise<any> {
  const checkRes = await query(
    `SELECT sd.id, sd.sponsor_id, sd.application_id, sd.status, sd.sponsor_notes, sa.organizer_id
     FROM sponsorship_deals sd
     JOIN sponsorship_applications sa ON sd.application_id = sa.id
     WHERE sd.id = $1 AND sa.organizer_id = $2`,
    [dealId, organizerId]
  );

  if (!checkRes.rowCount || checkRes.rowCount === 0) {
    const err: any = new Error('Deal not found or you are not authorized to manage sharing for this deal.');
    err.statusCode = 404;
    throw err;
  }

  const currentDeal = checkRes.rows[0];
  if (parseDealStatus(currentDeal.status, currentDeal.sponsor_notes) !== 'DEAL_ACCEPTED') {
    const err: any = new Error(
      'Cannot enable attendee sharing before a sponsorship deal has been accepted by the organizer.'
    );
    err.statusCode = 400;
    throw err;
  }

  try {
    const res = await query(
      `UPDATE sponsorship_deals
       SET allow_attendee_sharing = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [allowSharing, dealId]
    );
    await CacheService.delPattern('*http:*/api/sponsorship*');
    await CacheService.delPattern('*http:*/api/sponsor*');
    return { ...res.rows[0], allow_attendee_sharing: allowSharing };
  } catch (dbErr: any) {
    console.warn('DB error updating allow_attendee_sharing column, safely tagging in sponsor_notes:', dbErr?.message);
    const cleanNotes = (currentDeal.sponsor_notes || '').replace(/\[SHARING:[^\]]+\]/g, '').trim();
    const sharingTag = allowSharing ? '[SHARING:TRUE]' : '[SHARING:FALSE]';
    const newNotes = `${cleanNotes} ${sharingTag}`.trim();

    const res = await query(
      `UPDATE sponsorship_deals
       SET sponsor_notes = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [newNotes, dealId]
    );
    await CacheService.delPattern('*http:*/api/sponsorship*');
    await CacheService.delPattern('*http:*/api/sponsor*');
    return {
      ...res.rows[0],
      allow_attendee_sharing: isAttendeeSharingAllowed({ allow_attendee_sharing: allowSharing, sponsor_notes: newNotes }),
    };
  }
}
