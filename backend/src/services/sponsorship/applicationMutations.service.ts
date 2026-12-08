import { query } from '../../config/db';
import { ISponsorshipApplication, IApplicationAffiliations } from '../../types';
import { CacheService } from '../cache.service';
import { RecycleBinService } from '../recycleBin.service';
import { AuditService } from '../audit.service';

export async function createApplication(
  organizerId: string,
  data: {
    event_title: string;
    event_type?: string;
    category?: string;
    expected_date: string;
    location: string;
    expected_attendees: number;
    target_audience: string;
    funding_goal: number;
    currency?: string;
    description: string;
    packages?: Array<{ name: string; amount: number; perks: string }>;
    contact_name: string;
    contact_phone: string;
    contact_email: string;
    contact_telegram?: string;
    pitch_deck_url?: string;
    socials?: Record<string, string>;
    affiliations?: IApplicationAffiliations;
  }
): Promise<ISponsorshipApplication> {
  if (!data.event_title || !data.expected_date || !data.location) {
    const err: any = new Error('Event title, expected date, and location are required.');
    err.statusCode = 400;
    throw err;
  }

  if (!data.contact_name || !data.contact_phone || !data.contact_email) {
    const err: any = new Error('Organizer contact name, phone number, and email are required.');
    err.statusCode = 400;
    throw err;
  }

  const packagesJson = JSON.stringify(data.packages || []);
  const socialsJson = JSON.stringify(data.socials || {});
  const affiliationsJson = JSON.stringify(data.affiliations || {});

  const res = await query<ISponsorshipApplication>(
    `INSERT INTO sponsorship_applications (
      organizer_id, event_title, event_type, category, expected_date, location,
      expected_attendees, target_audience, funding_goal, currency, description,
      packages, contact_name, contact_phone, contact_email, contact_telegram,
      pitch_deck_url, socials, affiliations, status
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, 'OPEN')
    RETURNING *`,
    [
      organizerId,
      data.event_title.trim(),
      data.event_type || 'hackathon',
      data.category || 'Tech',
      data.expected_date.trim(),
      data.location.trim(),
      Number(data.expected_attendees) || 100,
      data.target_audience.trim(),
      Number(data.funding_goal) || 0,
      data.currency || 'ETB',
      data.description.trim(),
      packagesJson,
      data.contact_name.trim(),
      data.contact_phone.trim(),
      data.contact_email.trim().toLowerCase(),
      data.contact_telegram ? data.contact_telegram.trim() : null,
      data.pitch_deck_url ? data.pitch_deck_url.trim() : null,
      socialsJson,
      affiliationsJson,
    ]
  );

  const created = res.rows[0];

  await CacheService.delPattern('sponsorship:explore*');
  await CacheService.delPattern(`sponsorship:organizer:${organizerId}*`);
  await CacheService.delPattern('*http:*/api/sponsorship*');
  await CacheService.delPattern('matching:recommendations:*');

  await AuditService.logAction({
    action: 'SPONSORSHIP_PITCH_CREATED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'sponsorship_pitch',
    entityId: created.id,
    entityTitle: created.event_title,
    performedBy: organizerId,
    details: `Sponsorship pitch created for "${created.event_title}"`,
    metadata: { eventTitle: created.event_title, location: created.location },
  });

  return created;
}

export async function deleteApplication(
  applicationId: string,
  organizerId: string,
  isAdmin = false
): Promise<boolean> {
  const appRes = await query(
    'SELECT id, event_title, organizer_id FROM sponsorship_applications WHERE id = $1',
    [applicationId]
  );

  if (!appRes.rowCount || appRes.rowCount === 0) {
    return false;
  }

  const app = appRes.rows[0];

  if (!isAdmin && String(app.organizer_id) !== String(organizerId)) {
    return false;
  }

  const eventTitle = app.event_title || 'Sponsorship Application';

  const res = await query(
    `UPDATE sponsorship_applications 
     SET deleted_at = NOW(), deleted_by = $2, status = 'CLOSED', updated_at = NOW() 
     WHERE id = $1`,
    [applicationId, organizerId]
  );

  const isDeleted = Boolean(res.rowCount && res.rowCount > 0);
  if (isDeleted) {
    await RecycleBinService.recordAuditLog({
      entityType: 'sponsorship_application',
      entityId: applicationId,
      action: 'soft_delete',
      performedBy: organizerId,
      entityTitle: eventTitle,
    });
    await CacheService.delPattern('sponsorship:explore*');
    await CacheService.delPattern(`sponsorship:app:${applicationId}*`);
    await CacheService.delPattern(`sponsorship:organizer:${organizerId}*`);
    await CacheService.delPattern(`sponsorship:organizer:${app.organizer_id}*`);
    await CacheService.delPattern('*http:*/api/sponsorship*');
    await CacheService.delPattern('matching:recommendations:*');
  }

  return isDeleted;
}
