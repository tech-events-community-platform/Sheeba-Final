import type { AttendeeRosterItem, BadgeAward } from '../../types/attendance';
import { requestApi } from './client';
import { attendeeRosterStore } from './stores';

export const checkInApi = {
  verifyTicket: async (eventId: string, tokenOrCode: string) => {
    const res = await requestApi('/checkin/verify', { method: 'POST', body: JSON.stringify({ eventId, tokenOrCode }) });
    return res.data;
  },

  getTicketVerification: async (tokenOrCode: string) => {
    const res = await requestApi(`/checkin/verify-ticket?token=${encodeURIComponent(tokenOrCode)}`, { method: 'GET' });
    return res.data;
  },

  searchAttendees: async (eventId: string, query: string) => {
    const res = await requestApi('/checkin/search', { method: 'POST', body: JSON.stringify({ eventId, query }) });
    return res.data || [];
  },

  lookup: async (eventId: string, query: string): Promise<AttendeeRosterItem | null> => {
    try {
      const res = await requestApi('/checkin/lookup', { method: 'POST', body: JSON.stringify({ eventId, query }) });
      if (res.data) return res.data;
    } catch (err) {
      console.warn('Backend check-in lookup fallback:', err);
    }
    return checkInApi.lookupByTokenOrName(eventId, query);
  },

  lookupByTokenOrName: async (eventId: string, query: string): Promise<AttendeeRosterItem | null> => {
    const roster = attendeeRosterStore[eventId] || [];
    const q = query.toLowerCase().trim();
    return (
      roster.find(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.email.toLowerCase().includes(q) ||
          r.id.toLowerCase().includes(q) ||
          r.registrationId.toLowerCase().includes(q)
      ) || null
    );
  },

  markAttended: async (params: {
    eventId: string;
    attendeeId: string;
    notes?: string;
  }): Promise<{ success: boolean; message: string; badgeAwarded?: BadgeAward; rosterItem?: AttendeeRosterItem; checkInId?: string; data?: any }> => {
    try {
      const res = await requestApi('/checkin/mark-attended', {
        method: 'POST',
        body: JSON.stringify({ eventId: params.eventId, attendeeId: params.attendeeId, notes: params.notes }),
      });
      if (res.data) {
        return {
          success: true,
          message: res.message || 'Check-in approved and Attended badge granted.',
          badgeAwarded: res.data.badgeAwarded,
          rosterItem: res.data.rosterItem,
          checkInId: res.data.checkInId || res.data.checkIn?.id,
          data: res.data,
        };
      }
    } catch (err: any) {
      console.warn('Backend mark-attended fallback:', err);
      throw err;
    }
    return checkInApi.approveCheckIn({
      eventId: params.eventId,
      attendeeRosterId: params.attendeeId,
      approvedByOrganizerId: 'current',
    });
  },

  addManualAttendee: async (params: {
    eventId: string;
    name: string;
    email: string;
    phone?: string;
    answers?: Record<string, any>;
    paymentReference?: string;
    paymentMethod?: string;
    screenshotUrl?: string;
    screenshotBase64?: string;
    paymentStatus?: string;
  }): Promise<{ success: boolean; message: string; rosterItem?: AttendeeRosterItem; notificationStatus?: string }> => {
    try {
      const res = await requestApi<any>('/checkin/manual-attendee', { method: 'POST', body: JSON.stringify(params) });
      return {
        success: true,
        message: res.message || 'Attendee registered successfully.',
        rosterItem: res.data?.rosterItem,
        notificationStatus: res.data?.notificationStatus,
      };
    } catch (err: any) {
      console.warn('Backend manual-attendee error:', err);
      throw err;
    }
  },

  resendManualNotification: async (params: {
    eventId: string;
    registrationId: string;
  }): Promise<{ success: boolean; message: string }> => {
    const res = await requestApi<any>('/checkin/resend-manual-notification', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    return { success: true, message: res.message || 'Notification resent successfully.' };
  },

  undo: async (params: {
    eventId: string;
    attendeeId: string;
    reason?: string;
  }): Promise<{ success: boolean; message: string; rosterItem?: AttendeeRosterItem; data?: any }> => {
    try {
      const res = await requestApi('/checkin/undo', {
        method: 'POST',
        body: JSON.stringify({ eventId: params.eventId, attendeeId: params.attendeeId, reason: params.reason }),
      });
      if (res.data) {
        return {
          success: true,
          message: res.message || 'Check-in undone successfully.',
          rosterItem: res.data.rosterItem,
          data: res.data,
        };
      }
    } catch (err: any) {
      console.warn('Backend undo checkin fallback:', err);
      throw err;
    }
    return { success: true, message: 'Check-in undone.' };
  },

  approveCheckIn: async (params: {
    eventId: string;
    attendeeRosterId: string;
    approvedByOrganizerId: string;
  }): Promise<{ success: boolean; message: string; badgeAwarded?: BadgeAward; rosterItem?: AttendeeRosterItem }> => {
    return checkInApi.markAttended({ eventId: params.eventId, attendeeId: params.attendeeRosterId });
  },
};
