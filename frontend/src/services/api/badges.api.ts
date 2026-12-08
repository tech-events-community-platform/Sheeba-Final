import type { AttendeeRosterItem, BadgeAward, BadgeCode } from '../../types/attendance';
import { requestApi } from './client';
import { rosterApi } from './scannersRoster.api';
import { badgeAwardsStore } from './stores';

export const badgesApi = {
  getAttendedHolders: async (eventId: string): Promise<AttendeeRosterItem[]> => {
    try {
      const res = await requestApi(`/badges/event/${eventId}/attended`);
      if (res.data && Array.isArray(res.data)) return res.data;
    } catch (err) {
      console.warn('Backend getAttendedHolders fallback:', err);
    }
    const roster = await rosterApi.getByEventId(eventId);
    return roster.filter((r) => r.status === 'Checked in' || r.badges.includes('attended'));
  },

  awardBadge: async (params: {
    eventId: string;
    attendeeId: string;
    badgeCode: BadgeCode;
    awardedByOrganizerId?: string;
    notes?: string;
  }): Promise<BadgeAward> => {
    try {
      const res = await requestApi('/badges/award', {
        method: 'POST',
        body: JSON.stringify({
          eventId: params.eventId,
          attendeeId: params.attendeeId,
          badgeCode: params.badgeCode,
          notes: params.notes,
        }),
      });
      if (res.data) return res.data;
    } catch (err: any) {
      console.warn('Backend awardBadge error:', err);
      throw err;
    }

    const badgeLabels: Record<BadgeCode, string> = {
      attended: 'Attended',
      participant: 'Participant',
      winner: 'Winner',
      speaker: 'Speaker',
    };

    const newBadge: BadgeAward = {
      id: `bdg_${Date.now()}`,
      badgeCode: params.badgeCode,
      badgeLabel: badgeLabels[params.badgeCode] || 'Verified Badge',
      eventId: params.eventId,
      eventTitle: 'Event Badge',
      eventType: 'workshop',
      eventDate: new Date().toISOString().split('T')[0],
      eventLocation: 'Addis Ababa',
      attendeeId: params.attendeeId,
      attendeeName: 'Attendee',
      attendeeEmail: 'attendee@sheba.et',
      issuerName: 'Event Organizer',
      awardedBy: params.awardedByOrganizerId || 'organizer',
      awardedAt: new Date().toISOString(),
      revokedAt: null,
    };

    badgeAwardsStore.push(newBadge);
    return newBadge;
  },

  bulkAwardBadges: async (params: {
    eventId: string;
    attendeeRosterIds: string[];
    badgeCode: BadgeCode;
    awardedByOrganizerId?: string;
    notes?: string;
  }): Promise<{ awardedCount: number }> => {
    try {
      const res = await requestApi('/badges/bulk-award', {
        method: 'POST',
        body: JSON.stringify({
          eventId: params.eventId,
          attendeeRosterIds: params.attendeeRosterIds,
          attendeeUserIds: params.attendeeRosterIds,
          badgeCode: params.badgeCode,
          notes: params.notes,
        }),
      });
      if (res && res.data) return res.data;
    } catch (err: any) {
      console.warn('Backend bulkAwardBadges request failed, applying fallback:', err);
    }

    let count = 0;
    for (const attendeeId of params.attendeeRosterIds) {
      try {
        await badgesApi.awardBadge({
          eventId: params.eventId,
          attendeeId,
          badgeCode: params.badgeCode,
          awardedByOrganizerId: params.awardedByOrganizerId,
          notes: params.notes,
        });
        count++;
      } catch (e) {
        console.warn(`Error awarding badge to ${attendeeId}:`, e);
      }
    }
    return { awardedCount: count };
  },

  getAttendeeBadges: async (attendeeId: string): Promise<BadgeAward[]> => {
    try {
      const res = await requestApi(`/badges/user/${attendeeId}`);
      if (res.data && Array.isArray(res.data)) return res.data;
    } catch {
      // fallback
    }
    return badgeAwardsStore.filter((b) => b.attendeeId === attendeeId && !b.revokedAt);
  },

  getAllBadgeAwards: async (params?: { page?: number; limit?: number; search?: string; status?: string }): Promise<any> => {
    try {
      const queryParts: string[] = [];
      if (params?.page) queryParts.push(`page=${params.page}`);
      if (params?.limit) queryParts.push(`limit=${params.limit}`);
      if (params?.search) queryParts.push(`search=${encodeURIComponent(params.search)}`);
      if (params?.status && params.status !== 'all') queryParts.push(`status=${encodeURIComponent(params.status)}`);
      const queryStr = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
      const res = await requestApi(`/badges${queryStr}`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    return [...badgeAwardsStore];
  },

  getBadgeById: async (badgeId: string): Promise<BadgeAward | null> => {
    try {
      const res = await requestApi(`/badges/${badgeId}`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    return badgeAwardsStore.find((b) => b.id === badgeId) || null;
  },

  adminRevokeBadge: async (badgeId: string): Promise<boolean> => {
    try {
      await requestApi(`/badges/${badgeId}/revoke`, { method: 'POST' });
      return true;
    } catch {
      const award = badgeAwardsStore.find((b) => b.id === badgeId);
      if (award) {
        award.revokedAt = new Date().toISOString();
        return true;
      }
      return false;
    }
  },

  adminReinstateBadge: async (badgeId: string): Promise<boolean> => {
    try {
      await requestApi(`/badges/${badgeId}/reinstate`, { method: 'POST' });
      return true;
    } catch {
      const award = badgeAwardsStore.find((b) => b.id === badgeId);
      if (award) {
        award.revokedAt = null;
        return true;
      }
      return false;
    }
  },
};
