import Redis from 'ioredis';
import { ENV } from '../../config/env';

export function normalizeRedisUrl(raw?: string): string {
  if (!raw) return '';
  let url = raw.trim();
  if ((url.startsWith('"') && url.endsWith('"')) || (url.startsWith("'") && url.endsWith("'"))) {
    url = url.slice(1, -1).trim();
  }
  if (url.includes('-u ')) {
    url = url.substring(url.indexOf('-u ') + 3).trim();
  }
  if (url.startsWith('redis://') && (url.includes('.upstash.io') || raw.includes('--tls'))) {
    url = 'rediss://' + url.substring('redis://'.length);
  }
  return url;
}

export function createRedisClient(callbacks: {
  onReady: () => void;
  onError: (err: any) => void;
  onClose: () => void;
  onConnectFail: (err: any) => void;
}): Redis | null {
  const redisUrl = normalizeRedisUrl(ENV.REDIS_URL);
  const redisHost = ENV.REDIS_HOST?.trim();
  const redisPassword = ENV.REDIS_PASSWORD?.trim();

  if (!redisUrl && !redisHost) {
    return null;
  }

  try {
    const commonOpts = {
      maxRetriesPerRequest: 1,
      connectTimeout: 3000,
      lazyConnect: true,
      retryStrategy: (times: number) => (times > 3 ? null : Math.min(times * 500, 2000)),
    };

    const client = redisUrl
      ? new Redis(redisUrl, commonOpts)
      : new Redis({
          host: redisHost,
          port: ENV.REDIS_PORT || 6379,
          password: redisPassword || undefined,
          ...commonOpts,
        });

    client.on('ready', callbacks.onReady);
    client.on('error', callbacks.onError);
    client.on('close', callbacks.onClose);

    client.connect().catch(callbacks.onConnectFail);
    return client;
  } catch (err: any) {
    callbacks.onConnectFail(err);
    return null;
  }
}
