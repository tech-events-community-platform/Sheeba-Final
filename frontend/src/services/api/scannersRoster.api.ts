import type { AttendeeRosterItem } from '../../types/attendance';
import { requestApi } from './client';
import { attendeeRosterStore } from './stores';

export const scannersApi = {
  getEventScanners: async (eventId: string) => {
    const res = await requestApi(`/events/${eventId}/scanners`);
    return res.data;
  },
  assignScanners: async (eventId: string, emails: string[]) => {
    const res = await requestApi(`/events/${eventId}/scanners`, { method: 'POST', body: JSON.stringify({ emails }) });
    return res.data;
  },
  toggleScanners: async (eventId: string, enabled: boolean) => {
    const res = await requestApi(`/events/${eventId}/scanners/toggle`, { method: 'PATCH', body: JSON.stringify({ enabled }) });
    return res.data;
  },
  removeScanner: async (eventId: string, scannerId: string) => {
    const res = await requestApi(`/events/${eventId}/scanners/${scannerId}`, { method: 'DELETE' });
    return res.data;
  },
  resendInvite: async (eventId: string, scannerId: string) => {
    const res = await requestApi(`/events/${eventId}/scanners/${scannerId}/resend`, { method: 'POST' });
    return res.data;
  },
  getMyAssignedEvents: async () => {
    const res = await requestApi('/scanner/my-events');
    return res.data;
  },
  getScannerEventAttendance: async (eventId: string) => {
    const res = await requestApi(`/scanner/events/${eventId}/attendance`);
    return res.data;
  },
};

export const rosterApi = {
  getByEventId: async (eventId: string): Promise<AttendeeRosterItem[]> => {
    try {
      const res = await requestApi(`/events/${eventId}/roster`);
      if (res.data && Array.isArray(res.data)) return res.data;
    } catch (err) {
      console.warn('Backend roster fetch fallback:', err);
    }
    return attendeeRosterStore[eventId] || [];
  },
  getEventRoster: async (eventId: string): Promise<AttendeeRosterItem[]> => {
    return rosterApi.getByEventId(eventId);
  },
  approveRegistration: async (eventId: string, registrationId: string): Promise<any> => {
    const res = await requestApi(`/events/${eventId}/registrations/${registrationId}/approve`, { method: 'PATCH' });
    return res.data;
  },
  rejectRegistration: async (eventId: string, registrationId: string, reason?: string): Promise<any> => {
    const res = await requestApi(`/events/${eventId}/registrations/${registrationId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason }),
    });
    return res.data;
  },
  bulkApproveRegistrations: async (eventId: string, registrationIds: string[]): Promise<any> => {
    const res = await requestApi(`/events/${eventId}/registrations/bulk-approve`, {
      method: 'POST',
      body: JSON.stringify({ registrationIds }),
    });
    return res.data;
  },
};
