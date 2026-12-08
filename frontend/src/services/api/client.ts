import {
  clientApiCache,
  getAuthToken,
  getDefaultTtlForEndpoint,
  inFlightRequests,
  invalidateClientCacheForMutation,
  removeAuthToken,
} from './cache';

/**
 * Smart API Base URL Resolver:
 * - On live sheebanet.com (or subdomains), route requests to https://api.sheebanet.com/api.
 * - Respects explicit custom non-localhost VITE_API_URL if provided.
 * - Defaults to http://localhost:5000/api locally.
 */
const resolveApiBaseUrl = (): string => {
  const envUrl = (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) || '';

  if (typeof window !== 'undefined' && window.location) {
    const hostname = window.location.hostname;
    const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '0.0.0.0';

    if (!isLocalhost && (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1'))) {
      if (hostname.endsWith('sheebanet.com')) {
        return 'https://api.sheebanet.com/api';
      }
      return `${window.location.protocol}//api.${hostname}/api`;
    }
  }

  return envUrl || 'http://localhost:5000/api';
};

const API_BASE_URL = resolveApiBaseUrl();

export interface RequestApiOptions extends RequestInit {
  skipCache?: boolean;
  ttlSeconds?: number;
}

async function executeFetch(endpoint: string, options: RequestApiOptions, token: string | null, includeExtendedErrorFields: boolean): Promise<any> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch (netErr: any) {
    console.error(`[API Network Error] Failed to reach ${API_BASE_URL}${endpoint}:`, netErr);
    throw new Error('Please check your internet connection and try again.');
  }

  const contentType = response.headers.get('content-type');
  let data: any = null;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else if (contentType && contentType.includes('text/csv')) {
    data = await response.blob();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    if (response.status === 401 && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/register')) {
      removeAuthToken();
      localStorage.removeItem('sheba_auth_user');
    }

    const errorMsg =
      (data && typeof data === 'object' && (data.message || data.error)) ||
      `HTTP ${response.status}: ${response.statusText}`;

    const errorObj: any = new Error(errorMsg);
    errorObj.status = response.status;
    errorObj.data = data;
    if (includeExtendedErrorFields) {
      errorObj.code = data?.code || data?.error;
      errorObj.requiresExhibitorRoleAdd = data?.requiresExhibitorRoleAdd;
      errorObj.requiresExhibitorRegistration = data?.requiresExhibitorRegistration;
    }
    errorObj.isPendingApproval = data?.isPendingApproval || response.status === 403;
    throw errorObj;
  }

  return data;
}

export async function requestApi<T = any>(endpoint: string, options: RequestApiOptions = {}): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const token = getAuthToken();

  if (method !== 'GET') {
    const data = await executeFetch(endpoint, options, token, true);
    invalidateClientCacheForMutation(endpoint);
    return data;
  }

  const cacheKey = `GET:${endpoint}:${token || 'anon'}`;
  const shouldSkipCache = options.skipCache || endpoint.includes('refresh=true');

  if (!shouldSkipCache) {
    const cached = clientApiCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    if (inFlightRequests.has(cacheKey)) {
      return inFlightRequests.get(cacheKey)!;
    }
  }

  const fetchPromise = executeFetch(endpoint, options, token, false)
    .then((data) => {
      if (!shouldSkipCache && !(data instanceof Blob) && !endpoint.includes('/export')) {
        const effectiveTtl = options.ttlSeconds || getDefaultTtlForEndpoint(endpoint);
        clientApiCache.set(cacheKey, {
          data,
          expiresAt: Date.now() + effectiveTtl * 1000,
        });
      }
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(cacheKey);
    });

  if (!shouldSkipCache) {
    inFlightRequests.set(cacheKey, fetchPromise);
  }

  return fetchPromise;
}
