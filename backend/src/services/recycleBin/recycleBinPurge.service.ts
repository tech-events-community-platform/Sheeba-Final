import { query } from '../../config/db';
import { UserRole } from '../../types';
import { recordAuditLog, RecycleBinEntityType, RETENTION_DAYS } from './recycleBinTypes';
import {
  permanentlyDeleteEvent,
  permanentlyDeleteRegistration,
  permanentlyDeleteUser,
} from './permanentDeleteCore';
import {
  permanentlyDeleteReview,
  permanentlyDeleteSponsorshipApp,
  permanentlyDeleteSponsorshipDeal,
  permanentlyDeleteVendor,
} from './permanentDeletePartner';

export async function permanentlyDeleteItem(
  userId: string,
  rawRole: string,
  entityType: RecycleBinEntityType,
  entityId: string
): Promise<{ success: boolean; message: string }> {
  const role = (rawRole || 'attendee').toLowerCase() as UserRole;

  if (entityType === 'event') return permanentlyDeleteEvent(userId, role, entityId);
  if (entityType === 'registration') return permanentlyDeleteRegistration(userId, role, entityId);
  if (entityType === 'sponsorship_application') return permanentlyDeleteSponsorshipApp(userId, role, entityId);
  if (entityType === 'sponsorship_deal') return permanentlyDeleteSponsorshipDeal(userId, role, entityId);
  if (entityType === 'event_vendor') return permanentlyDeleteVendor(userId, role, entityId);
  if (entityType === 'user') return permanentlyDeleteUser(userId, role, entityId);
  if (entityType === 'review') return permanentlyDeleteReview(userId, role, entityId);

  throw new Error(`Unsupported entity type "${entityType}" for permanent deletion.`);
}

export async function purgeExpiredItems(): Promise<{ purgedCount: number; errors: string[] }> {
  let purgedCount = 0;
  const errors: string[] = [];

  const thresholdSql = `NOW() - INTERVAL '${RETENTION_DAYS} days'`;

  const steps: Array<{ label: string; sql: string }> = [
    {
      label: 'Reviews',
      sql: `DELETE FROM event_reviews WHERE deleted_at IS NOT NULL AND deleted_at < ${thresholdSql} RETURNING id`,
    },
    {
      label: 'Deals',
      sql: `DELETE FROM sponsorship_deals WHERE deleted_at IS NOT NULL AND deleted_at < ${thresholdSql} RETURNING id`,
    },
    {
      label: 'Applications',
      sql: `DELETE FROM sponsorship_applications WHERE deleted_at IS NOT NULL AND deleted_at < ${thresholdSql} RETURNING id`,
    },
    {
      label: 'Vendors',
      sql: `DELETE FROM event_vendors 
            WHERE deleted_at IS NOT NULL 
              AND deleted_at < ${thresholdSql}
              AND id NOT IN (SELECT vendor_id FROM payments WHERE vendor_id IS NOT NULL AND status IN ('SETTLED', 'REFUNDED'))
            RETURNING id`,
    },
    {
      label: 'Registrations',
      sql: `DELETE FROM registrations 
            WHERE deleted_at IS NOT NULL 
              AND deleted_at < ${thresholdSql}
              AND id NOT IN (
                SELECT r.id FROM registrations r 
                JOIN payments p ON p.event_id = r.event_id AND p.user_id = r.user_id 
                WHERE p.status IN ('SETTLED', 'REFUNDED')
              )
            RETURNING id`,
    },
    {
      label: 'Events',
      sql: `DELETE FROM events 
            WHERE deleted_at IS NOT NULL 
              AND deleted_at < ${thresholdSql}
              AND id NOT IN (SELECT event_id FROM payments WHERE event_id IS NOT NULL AND status IN ('SETTLED', 'REFUNDED'))
            RETURNING id`,
    },
  ];

  for (const step of steps) {
    try {
      const res = await query(step.sql);
      purgedCount += res.rowCount || 0;
    } catch (e: any) {
      errors.push(`${step.label} purge error: ${e?.message}`);
    }
  }

  await recordAuditLog({
    entityType: 'event',
    entityId: '00000000-0000-0000-0000-000000000000',
    action: 'purge_expired',
    entityTitle: 'Automated 30-Day Retention Purge Sweep',
    metadata: { purgedCount, errorsCount: errors.length },
  });

  return { purgedCount, errors };
}
