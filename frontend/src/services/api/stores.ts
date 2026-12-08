import type { Event } from '../../types/event';
import type { Ticket } from '../../types/ticket';
import type { BadgeAward, AttendeeRosterItem } from '../../types/attendance';

const loadInitialEvents = (): Event[] => {
  try {
    const saved = localStorage.getItem('sheba_events_store');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (e) {
    console.error('Failed to parse saved events:', e);
  }
  return [];
};

export let eventsStore: Event[] = loadInitialEvents();

export const setEventsStore = (next: Event[]): void => {
  eventsStore = next;
};

export const saveEventsStore = (): void => {
  try {
    localStorage.setItem('sheba_events_store', JSON.stringify(eventsStore));
  } catch (e) {
    console.error('Failed to save events:', e);
  }
};

export const ticketsStore: Ticket[] = [];
export const badgeAwardsStore: BadgeAward[] = [];
export const attendeeRosterStore: Record<string, AttendeeRosterItem[]> = {};
