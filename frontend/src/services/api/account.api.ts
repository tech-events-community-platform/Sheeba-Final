import type { ProfileVisibility, User } from '../../types/user';
import { requestApi } from './client';
import { eventsApi } from './events.api';
import { badgeAwardsStore, ticketsStore } from './stores';

const buildUserProfilePayload = (data: Partial<User> & Record<string, any>): Record<string, any> => {
  const payload: Record<string, any> = {};
  const assign = (sourceKeys: string[], targetKey: string) => {
    for (const key of sourceKeys) {
      if (data[key] !== undefined) payload[targetKey] = data[key];
    }
  };
  assign(['name'], 'full_name');
  assign(['phone'], 'phone');
  assign(['bio'], 'bio');
  assign(['visibility'], 'visibility');
  assign(['organization'], 'organization');
  assign(['avatarUrl', 'avatar_url'], 'avatar_url');
  assign(['applicantType', 'applicant_type'], 'applicant_type');
  assign(['organizationType', 'organization_type'], 'organization_type');
  assign(['applicantPosition', 'applicant_position'], 'applicant_position');
  assign(['organizationDescription', 'organization_description'], 'organization_description');
  assign(['organizationWebsite', 'organization_website'], 'organization_website');
  assign(['organizationLogo', 'organization_logo'], 'organization_logo');
  assign(['organizerBio', 'organizer_bio'], 'organizer_bio');
  assign(['organizerSocials', 'organizer_socials', 'socials'], 'organizer_socials');
  assign(['companyName', 'company_name'], 'company_name');
  assign(['industryCategory', 'industry_category'], 'industry_category');
  assign(['companyPhone', 'company_phone'], 'company_phone');
  assign(['companyWebsite', 'company_website'], 'company_website');
  return payload;
};

export const searchApi = {
  queryAll: async (term: string) => {
    const q = term.toLowerCase().trim();
    const allEvents = await eventsApi.getAll();
    const matchedEvents = q
      ? allEvents.filter(
          (e) =>
            e.title.toLowerCase().includes(q) ||
            e.description.toLowerCase().includes(q) ||
            e.location.toLowerCase().includes(q) ||
            (e.organizerName && e.organizerName.toLowerCase().includes(q))
        )
      : allEvents;
    return { events: matchedEvents, attendees: [] };
  },
  searchPublic: async (term: string) => searchApi.queryAll(term),
};

export const userAccountApi = {
  updateProfile: async (_userId: string, data: Partial<User>): Promise<User> => {
    try {
      const payload = buildUserProfilePayload(data as any);
      const res = await requestApi('/users/me', { method: 'PATCH', body: JSON.stringify(payload) });
      if (res.data) {
        localStorage.setItem('sheba_auth_user', JSON.stringify(res.data));
        return res.data;
      }
    } catch (err) {
      console.warn('Backend update profile failed, updating local state:', err);
    }

    const savedUserStr = localStorage.getItem('sheba_auth_user');
    let userObj = savedUserStr ? JSON.parse(savedUserStr) : null;
    if (userObj) {
      userObj = { ...userObj, ...data };
      localStorage.setItem('sheba_auth_user', JSON.stringify(userObj));
    }
    return userObj;
  },

  updateVisibility: async (_userId: string, visibility: ProfileVisibility): Promise<boolean> => {
    try {
      await requestApi('/users/me/visibility', { method: 'PATCH', body: JSON.stringify({ visibility }) });
    } catch (err) {
      console.warn('Backend visibility update failed, updating local state:', err);
    }
    const savedUserStr = localStorage.getItem('sheba_auth_user');
    if (savedUserStr) {
      const userObj = JSON.parse(savedUserStr);
      userObj.visibility = visibility;
      localStorage.setItem('sheba_auth_user', JSON.stringify(userObj));
    }
    return true;
  },

  exportFullUserData: async (userId: string, format: 'json' | 'csv'): Promise<void> => {
    return userAccountApi.exportData(userId, format);
  },

  deleteAccount: async (_userId: string): Promise<boolean> => {
    try {
      await requestApi('/users/me', { method: 'DELETE' });
    } catch {
      // ignore
    }
    return true;
  },

  exportData: async (userId: string, format: 'json' | 'csv'): Promise<void> => {
    let content = '';
    let mimeType = 'application/json';
    let filename = `sheba-data-export-${userId}.json`;
    const userTickets = ticketsStore.filter((t) => t.attendeeId === userId);
    const userBadges = badgeAwardsStore.filter((b) => b.attendeeId === userId);

    if (format === 'json') {
      content = JSON.stringify({ userId, tickets: userTickets, badges: userBadges, exportedAt: new Date().toISOString() }, null, 2);
    } else {
      content =
        `Category,Record ID,Title/Name,Date,Details\n` +
        userTickets.map((t) => `Ticket,${t.id},"${t.eventTitle}","${t.eventDate}","${t.status}"`).join('\n') +
        '\n' +
        userBadges.map((b) => `Badge,${b.id},"${b.badgeLabel} (${b.eventTitle})","${b.eventDate}","${b.issuerName}"`).join('\n');
      mimeType = 'text/csv';
      filename = `sheba-data-export-${userId}.csv`;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },
};

export const usersApi = {
  getProfile: async (): Promise<User> => {
    const res = await requestApi<{ success: boolean; data: User }>('/users/me');
    return res.data;
  },
  updateProfile: async (payload: Record<string, any>): Promise<User> => {
    const res = await requestApi<{ success: boolean; data: User }>('/users/me', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
};
