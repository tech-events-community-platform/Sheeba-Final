import { UserRole } from '../../types';
import { RecycleBinItem, RecycleBinStats } from './recycleBinTypes';
import { fetchDeletedEvents, fetchDeletedRegistrations, fetchDeletedUsers } from './recycleBinCoreQueries';
import {
  fetchDeletedReviews,
  fetchDeletedSponsorshipApps,
  fetchDeletedSponsorshipDeals,
  fetchDeletedVendors,
} from './recycleBinPartnerQueries';

export async function getRecycleBinItems(
  userId: string,
  rawRole: string,
  filters: { entityType?: string; search?: string } = {}
): Promise<RecycleBinItem[]> {
  const role = (rawRole || 'attendee').toLowerCase() as UserRole;
  const items: RecycleBinItem[] = [];

  if (!filters.entityType || filters.entityType === 'event') {
    items.push(...(await fetchDeletedEvents(userId, role)));
  }
  if (!filters.entityType || filters.entityType === 'registration') {
    items.push(...(await fetchDeletedRegistrations(userId, role)));
  }
  if (!filters.entityType || filters.entityType === 'sponsorship_application') {
    items.push(...(await fetchDeletedSponsorshipApps(userId, role)));
  }
  if (!filters.entityType || filters.entityType === 'sponsorship_deal') {
    items.push(...(await fetchDeletedSponsorshipDeals(userId, role)));
  }
  if (!filters.entityType || filters.entityType === 'event_vendor') {
    items.push(...(await fetchDeletedVendors(userId, role)));
  }
  if (!filters.entityType || filters.entityType === 'user') {
    items.push(...(await fetchDeletedUsers(role)));
  }
  if (!filters.entityType || filters.entityType === 'review') {
    items.push(...(await fetchDeletedReviews(userId, role)));
  }

  if (filters.search) {
    const q = filters.search.toLowerCase();
    return items.filter(
      (it) =>
        it.title.toLowerCase().includes(q) ||
        (it.subtitle && it.subtitle.toLowerCase().includes(q)) ||
        (it.description && it.description.toLowerCase().includes(q))
    );
  }

  return items;
}

export async function getStats(userId: string, rawRole: string): Promise<RecycleBinStats> {
  const items = await getRecycleBinItems(userId, rawRole);
  const byType: Record<string, number> = {};
  let expiringSoonCount = 0;

  for (const item of items) {
    byType[item.entityType] = (byType[item.entityType] || 0) + 1;
    if (item.daysRemaining <= 7) {
      expiringSoonCount++;
    }
  }

  return {
    totalItems: items.length,
    expiringSoonCount,
    byType,
  };
}
