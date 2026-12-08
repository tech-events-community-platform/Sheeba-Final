export interface CacheItem<T> {
  value: T;
  expiresAt: number | null;
}

export class MemoryCacheStore {
  private store = new Map<string, CacheItem<any>>();

  get<T = any>(key: string): { found: boolean; value?: T } {
    const item = this.store.get(key);
    if (!item) return { found: false };
    if (item.expiresAt !== null && Date.now() > item.expiresAt) {
      this.store.delete(key);
      return { found: false };
    }
    return { found: true, value: item.value as T };
  }

  set<T = any>(key: string, value: T, ttlSeconds: number): void {
    const expiresAt = ttlSeconds > 0 ? Date.now() + ttlSeconds * 1000 : null;
    this.store.set(key, { value, expiresAt });
  }

  delete(key: string): boolean {
    return this.store.delete(key);
  }

  deletePattern(pattern: string): number {
    const regexPattern = '^' + pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$';
    const regex = new RegExp(regexPattern);
    let count = 0;
    for (const key of Array.from(this.store.keys())) {
      if (regex.test(key)) {
        this.store.delete(key);
        count++;
      }
    }
    return count;
  }

  has(key: string): boolean {
    const item = this.store.get(key);
    if (!item) return false;
    if (item.expiresAt !== null && Date.now() > item.expiresAt) {
      this.store.delete(key);
      return false;
    }
    return true;
  }

  clear(): void {
    this.store.clear();
  }

  purgeExpired(): void {
    const now = Date.now();
    for (const [key, item] of this.store.entries()) {
      if (item.expiresAt !== null && now > item.expiresAt) {
        this.store.delete(key);
      }
    }
  }

  get size(): number {
    return this.store.size;
  }
}
