import type { Event, EventType } from '../../types/event';
import { getEndOfEventDay } from '../../utils/date';
import { requestApi } from './client';
import { eventsStore, saveEventsStore, setEventsStore } from './stores';

export const getEventTimeStatus = (event: {
  date: string;
  startTime?: string;
  endTime?: string;
}): 'ongoing' | 'upcoming' | 'past' => {
  try {
    const now = new Date();
    const endOfDay = getEndOfEventDay(event.date);
    if (now.getTime() > endOfDay.getTime()) return 'past';

    const startOfDay = new Date(endOfDay.getTime() - 24 * 60 * 60 * 1000 + 1);
    if (now.getTime() < startOfDay.getTime()) return 'upcoming';

    return 'ongoing';
  } catch {
    return 'upcoming';
  }
};

export const eventsApi = {
  getAll: async (organizerId?: string, skipCache: boolean = false, isPublicized?: boolean): Promise<Event[]> => {
    try {
      const params = new URLSearchParams();
      if (organizerId) params.append('organizerId', organizerId);
      if (isPublicized !== undefined) params.append('isPublicized', String(isPublicized));
      const queryParam = params.toString() ? `?${params.toString()}` : '';
      const res = await requestApi(`/events${queryParam}`, { skipCache });
      if (res.data && Array.isArray(res.data)) {
        if (!organizerId) {
          setEventsStore(res.data);
        } else {
          res.data.forEach((fetchedEvt: Event) => {
            const idx = eventsStore.findIndex((e) => e.id === fetchedEvt.id);
            if (idx !== -1) eventsStore[idx] = fetchedEvt;
            else eventsStore.push(fetchedEvt);
          });
        }
        saveEventsStore();
        return res.data;
      }
    } catch (e) {
      console.warn('Backend event fetch fallback:', e);
    }
    if (organizerId) return eventsStore.filter((e) => e.organizerId === organizerId);
    if (isPublicized !== undefined) return eventsStore.filter((e) => Boolean(e.isPublicized) === isPublicized);
    return [...eventsStore];
  },

  getDiscoveryEvents: async (skipCache: boolean = false): Promise<Event[]> => {
    try {
      const res = await requestApi('/events?isPublicized=true', { skipCache });
      if (res.data && Array.isArray(res.data)) return res.data;
    } catch (e) {
      console.warn('Discovery events fetch fallback:', e);
    }
    return eventsStore.filter((e) => Boolean(e.isPublicized));
  },

  getMySubscription: async (): Promise<any> => {
    try {
      const res = await requestApi('/users/me/subscription');
      return res.data;
    } catch (e) {
      console.warn('Failed to fetch subscription:', e);
      return null;
    }
  },

  getById: async (id: string): Promise<Event | null> => {
    try {
      const res = await requestApi(`/events/${id}`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    return eventsStore.find((e) => e.id === id) || null;
  },

  getByShareToken: async (token: string): Promise<Event | null> => {
    try {
      const res = await requestApi(`/events/share/${token}`);
      if (res.data) return res.data;
    } catch {
      // fallback
    }
    return eventsStore.find((e) => e.shareLinkToken === token || e.id === token) || null;
  },

  create: async (data: Partial<Event>): Promise<Event> => {
    try {
      const res = await requestApi('/events', {
        method: 'POST',
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          type: data.type || 'workshop',
          date: data.date,
          startTime: data.startTime || '09:00 AM',
          endTime: data.endTime || '05:00 PM',
          location: data.location,
          venueName: data.venueName || data.location,
          capacity: Number(data.capacity) || 100,
          isPaid: Boolean(data.isPaid),
          isPublicized: Boolean(data.isPublicized),
          ticketPrice: Number(data.ticketPrice) || 0,
          currency: 'ETB',
          requiresApproval: Boolean(data.requiresApproval),
          requiresScanners: Boolean(data.requiresScanners),
          scannerEmails: data.scannerEmails || [],
          customQuestions: data.customQuestions || [],
          includeDefaultQuestions: data.includeDefaultQuestions !== undefined ? data.includeDefaultQuestions : true,
          bannerUrl: data.bannerUrl,
          posterImageUrl: data.bannerUrl,
        }),
      });
      if (res.data) {
        eventsStore.unshift(res.data);
        saveEventsStore();
        return res.data;
      }
    } catch (e: any) {
      console.warn('Backend event creation fallback:', e);
      if (e && (e.status === 400 || e.status === 401 || e.status === 403)) throw e;
    }

    const newEvent: Event = {
      id: `evt_${Date.now()}`,
      organizerId: data.organizerId || 'org-current',
      organizerName: data.organizerName || 'Organizer',
      title: data.title || 'Untitled Event',
      description: data.description || '',
      type: (data.type as EventType) || 'workshop',
      date: data.date || new Date().toISOString().split('T')[0],
      startTime: data.startTime || '09:00 AM',
      endTime: data.endTime || '05:00 PM',
      time: data.time || `${data.startTime || '09:00 AM'} - ${data.endTime || '05:00 PM'} EAT`,
      location: data.location || 'Addis Ababa',
      venueName: data.venueName || data.location || 'Addis Ababa Tech Hub',
      capacity: Number(data.capacity) || 100,
      registeredCount: 0,
      checkedInCount: 0,
      status: 'open',
      isPaid: Boolean(data.isPaid),
      ticketPrice: Number(data.ticketPrice) || 0,
      currency: 'ETB',
      shareLinkToken: `shb-${Math.random().toString(36).substring(2, 8)}`,
      customQuestions: data.customQuestions || [],
      includeDefaultQuestions: data.includeDefaultQuestions !== undefined ? data.includeDefaultQuestions : true,
      bannerUrl: data.bannerUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      createdAt: new Date().toISOString(),
    };
    eventsStore.unshift(newEvent);
    saveEventsStore();
    return newEvent;
  },

  update: async (id: string, data: Partial<Event>): Promise<Event> => {
    try {
      const res = await requestApi(`/events/${id}`, { method: 'PATCH', body: JSON.stringify(data) });
      if (res.data) {
        const idx = eventsStore.findIndex((e) => e.id === id || e.shareLinkToken === id);
        if (idx !== -1) {
          eventsStore[idx] = { ...eventsStore[idx], ...res.data };
          saveEventsStore();
        }
        return res.data;
      }
    } catch (e) {
      console.warn('Backend event update fallback:', e);
    }
    const idx = eventsStore.findIndex((e) => e.id === id || e.shareLinkToken === id);
    if (idx !== -1) {
      eventsStore[idx] = { ...eventsStore[idx], ...data };
      saveEventsStore();
      return eventsStore[idx];
    }
    throw new Error('Event not found');
  },

  delete: async (id: string): Promise<boolean> => {
    try {
      await requestApi(`/events/${id}`, { method: 'DELETE' });
    } catch (e: any) {
      if (e?.status === 403 || e?.status === 401) throw e;
      console.warn('Backend event delete fallback:', e);
    }
    setEventsStore(eventsStore.filter((e) => e.id !== id && e.shareLinkToken !== id));
    saveEventsStore();
    return true;
  },

  removeAttendee: async (eventId: string, attendeeId: string): Promise<boolean> => {
    try {
      await requestApi(`/events/${eventId}/attendees/${attendeeId}`, { method: 'DELETE' });
    } catch (e: any) {
      if (e?.status === 403 || e?.status === 401) throw e;
      console.warn('Backend remove attendee fallback:', e);
    }
    return true;
  },
};
