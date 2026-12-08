import { UserRole } from '../../types';
import { RecycleBinEntityType } from './recycleBinTypes';
import { restoreEvent, restoreRegistration, restoreUser } from './restoreCoreEntities';
import {
  restoreEventVendor,
  restoreReview,
  restoreSponsorshipApp,
  restoreSponsorshipDeal,
} from './restorePartnerEntities';

export async function restoreItem(
  userId: string,
  rawRole: string,
  entityType: RecycleBinEntityType,
  entityId: string
): Promise<{ success: boolean; message: string; restoredItem: any }> {
  const role = (rawRole || 'attendee').toLowerCase() as UserRole;

  if (entityType === 'event') return restoreEvent(userId, role, entityId);
  if (entityType === 'registration') return restoreRegistration(userId, role, entityId);
  if (entityType === 'sponsorship_application') return restoreSponsorshipApp(userId, role, entityId);
  if (entityType === 'sponsorship_deal') return restoreSponsorshipDeal(userId, role, entityId);
  if (entityType === 'event_vendor') return restoreEventVendor(userId, role, entityId);
  if (entityType === 'user') return restoreUser(userId, role, entityId);
  if (entityType === 'review') return restoreReview(userId, role, entityId);

  throw new Error(`Unsupported entity type "${entityType}" for restoration.`);
}
