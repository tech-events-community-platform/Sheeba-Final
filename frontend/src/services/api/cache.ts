export interface ClientCacheEntry {
  data: any;
  expiresAt: number;
}

export const clientApiCache = new Map<string, ClientCacheEntry>();
export const inFlightRequests = new Map<string, Promise<any>>();

export const getAuthToken = (): string | null => {
  return localStorage.getItem('sheba_auth_token');
};

export const setAuthToken = (token: string): void => {
  localStorage.setItem('sheba_auth_token', token);
  clearApiCache();
};

export const removeAuthToken = (): void => {
  localStorage.removeItem('sheba_auth_token');
  clearApiCache();
};

export function clearApiCache(filter?: string | RegExp): void {
  if (!filter) {
    clientApiCache.clear();
    return;
  }
  for (const key of clientApiCache.keys()) {
    if (typeof filter === 'string' ? key.includes(filter) : filter.test(key)) {
      clientApiCache.delete(key);
    }
  }
}

export function getClientApiCacheStats(): { size: number; keys: string[] } {
  return {
    size: clientApiCache.size,
    keys: Array.from(clientApiCache.keys()),
  };
}

/**
 * Resolves suitable fresh cache durations according to data stability.
 */
export function getDefaultTtlForEndpoint(endpoint: string): number {
  const clean = endpoint.toLowerCase().split('?')[0];

  if (clean === '/landing') {
    return 30;
  }
  if (clean === '/events' || clean.startsWith('/events/share') || clean.match(/^\/events\/[a-zA-Z0-9_-]+$/)) {
    return 60;
  }
  if (clean.startsWith('/exhibitors/public') || clean.startsWith('/exhibitors/explore')) {
    return 60;
  }
  if (clean.startsWith('/sponsorships/explore') || clean.startsWith('/sponsorship/explore') || clean.includes('/applications/')) {
    return 60;
  }
  if (clean.includes('/roster') || clean.includes('/attendees')) {
    return 25;
  }
  if (clean.startsWith('/admin/dashboard') || clean.startsWith('/admin/users')) {
    return 30;
  }
  if (clean.startsWith('/tickets') || clean.startsWith('/badges') || clean.startsWith('/reviews')) {
    return 30;
  }
  if (clean.startsWith('/reports')) {
    return 120;
  }

  return 30;
}

/**
 * Granular entity-based invalidation for mutations so other unrelated cached entities are preserved.
 */
export function invalidateClientCacheForMutation(endpoint: string): void {
  const clean = endpoint.toLowerCase().split('?')[0];

  if (clean.includes('/checkin')) {
    clearApiCache('/events');
    clearApiCache('/reports');
    clearApiCache('/tickets');
    clearApiCache('/badges');
  } else if (clean.includes('/events')) {
    clearApiCache('/events');
    clearApiCache('/reports');
    clearApiCache('/exhibitors');
    clearApiCache('/sponsorship');
    clearApiCache('/matching');
  } else if (clean.includes('/tickets')) {
    clearApiCache('/tickets');
    clearApiCache('/events');
  } else if (clean.includes('/reviews')) {
    clearApiCache('/reviews');
    clearApiCache('/events');
    clearApiCache('/reports');
  } else if (clean.includes('/exhibitors') || clean.includes('/booths')) {
    clearApiCache('/exhibitors');
    clearApiCache('/events');
  } else if (clean.includes('/sponsorship') || clean.includes('/matching')) {
    clearApiCache('/sponsorship');
    clearApiCache('/matching');
  } else if (clean === '/admin/landing/publish') {
    clearApiCache('/admin/landing');
    clearApiCache('/landing');
  } else if (clean.startsWith('/admin/landing')) {
    clearApiCache('/admin/landing');
  } else if (clean.includes('/admin')) {
    clearApiCache('/admin');
  } else if (clean.includes('/users') || clean.includes('/auth')) {
    clearApiCache('/users');
    clearApiCache('/auth');
  } else {
    clearApiCache();
  }
}
