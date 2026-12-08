import Redis from 'ioredis';
import { createRedisClient } from './cache/redisClient';
import { MemoryCacheStore } from './cache/memoryStore';

interface CacheStats {
  hits: number;
  misses: number;
  sets: number;
  deletes: number;
  provider: 'redis' | 'memory';
}

export class CacheService {
  private static memory = new MemoryCacheStore();
  private static redisClient: Redis | null = null;
  private static isRedisReady = false;
  private static hasLoggedInit = false;
  private static stats: CacheStats = {
    hits: 0,
    misses: 0,
    sets: 0,
    deletes: 0,
    provider: 'memory',
  };
  private static cleanupInterval: NodeJS.Timeout | null = null;

  static {
    this.initRedis();
    this.cleanupInterval = setInterval(() => this.memory.purgeExpired(), 60 * 1000);
    if (this.cleanupInterval && typeof this.cleanupInterval.unref === 'function') {
      this.cleanupInterval.unref();
    }
  }

  public static initRedis(): void {
    const client = createRedisClient({
      onReady: () => {
        this.isRedisReady = true;
        this.stats.provider = 'redis';
        console.log('[CacheService] Redis ready. Active cache provider: Redis.');
      },
      onError: (err: any) => {
        this.isRedisReady = false;
        this.stats.provider = 'memory';
        console.warn(`[CacheService] Redis issue (${err.message}). Seamlessly utilizing in-memory fallback.`);
      },
      onClose: () => {
        this.isRedisReady = false;
        this.stats.provider = 'memory';
      },
      onConnectFail: (err: any) => {
        this.isRedisReady = false;
        this.stats.provider = 'memory';
        console.warn(`[CacheService] Initial Redis connect failed (${err.message}). Active cache provider: In-Memory.`);
      },
    });

    if (!client) {
      if (!this.hasLoggedInit) {
        console.log('[CacheService] Redis URL / Host not configured. Active cache provider: In-Memory.');
        this.hasLoggedInit = true;
      }
      this.isRedisReady = false;
      this.stats.provider = 'memory';
      return;
    }

    this.redisClient = client;
  }

  public static setClientForTesting(client: Redis | null): void {
    this.redisClient = client;
    this.isRedisReady = Boolean(client);
    this.stats.provider = client ? 'redis' : 'memory';
  }

  static async get<T = any>(key: string): Promise<T | undefined> {
    if (this.isRedisReady && this.redisClient) {
      try {
        const raw = await this.redisClient.get(key);
        if (raw !== null) {
          this.stats.hits++;
          try {
            return JSON.parse(raw) as T;
          } catch {
            return raw as unknown as T;
          }
        }
      } catch (err: any) {
        console.warn(`[CacheService] Redis GET failed for key "${key}": ${err.message}. Checking memory fallback.`);
      }
    }

    const memResult = this.memory.get<T>(key);
    if (!memResult.found) {
      this.stats.misses++;
      return undefined;
    }

    this.stats.hits++;
    return memResult.value;
  }

  static async set<T = any>(key: string, value: T, ttlSeconds: number = 60): Promise<void> {
    this.memory.set(key, value, ttlSeconds);
    this.stats.sets++;

    if (this.isRedisReady && this.redisClient) {
      try {
        const serialized = typeof value === 'string' ? value : JSON.stringify(value);
        if (ttlSeconds > 0) {
          await this.redisClient.set(key, serialized, 'EX', ttlSeconds);
        } else {
          await this.redisClient.set(key, serialized);
        }
      } catch (err: any) {
        console.warn(`[CacheService] Redis SET failed for key "${key}": ${err.message}. Retained in-memory.`);
      }
    }
  }

  static async getOrSet<T = any>(
    key: string,
    fetcher: () => Promise<T>,
    ttlSeconds: number = 60
  ): Promise<T> {
    const cached = await this.get<T>(key);
    if (cached !== undefined) {
      return cached;
    }

    const fresh = await fetcher();
    await this.set(key, fresh, ttlSeconds);
    return fresh;
  }

  static async del(key: string): Promise<boolean> {
    const existedMemory = this.memory.delete(key);
    let existedRedis = false;

    if (this.isRedisReady && this.redisClient) {
      try {
        const res = await this.redisClient.del(key);
        existedRedis = res > 0;
      } catch (err: any) {
        console.warn(`[CacheService] Redis DEL failed for key "${key}": ${err.message}`);
      }
    }

    const existed = existedMemory || existedRedis;
    if (existed) this.stats.deletes++;
    return existed;
  }

  static async delPattern(pattern: string): Promise<number> {
    let deletedCount = this.memory.deletePattern(pattern);

    if (this.isRedisReady && this.redisClient) {
      try {
        let cursor = '0';
        do {
          const [nextCursor, keys] = await this.redisClient.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
          cursor = nextCursor;
          if (keys && keys.length > 0) {
            const redisDeleted = await this.redisClient.del(...keys);
            deletedCount += redisDeleted;
          }
        } while (cursor !== '0');
      } catch (err: any) {
        console.warn(`[CacheService] Redis SCAN/DEL failed for pattern "${pattern}": ${err.message}`);
      }
    }

    this.stats.deletes += deletedCount;
    return deletedCount;
  }

  static async delPrefix(prefix: string): Promise<number> {
    const pattern = prefix.endsWith('*') ? prefix : `${prefix}*`;
    return this.delPattern(pattern);
  }

  static async has(key: string): Promise<boolean> {
    if (this.isRedisReady && this.redisClient) {
      try {
        const exists = await this.redisClient.exists(key);
        if (exists === 1) return true;
      } catch (err: any) {
        console.warn(`[CacheService] Redis EXISTS failed for key "${key}": ${err.message}`);
      }
    }

    return this.memory.has(key);
  }

  static async flush(): Promise<void> {
    this.memory.clear();
    if (this.isRedisReady && this.redisClient) {
      try {
        await this.redisClient.flushdb();
      } catch (err: any) {
        console.warn(`[CacheService] Redis FLUSHDB failed: ${err.message}`);
      }
    }
  }

  static getStats() {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 ? ((this.stats.hits / totalRequests) * 100).toFixed(1) + '%' : '0%';
    return {
      provider: this.isRedisReady ? 'redis' : 'memory',
      size: this.memory.size,
      hits: this.stats.hits,
      misses: this.stats.misses,
      hitRate,
      sets: this.stats.sets,
      deletes: this.stats.deletes,
    };
  }
}
