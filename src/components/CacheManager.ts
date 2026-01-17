import { CacheManager as ICacheManager, CacheStats } from '../types/index.js';
import { TTLCache } from '@isaacs/ttlcache';

export class CacheManager implements ICacheManager {
  private cache: TTLCache<string, string>;
  private stats = {
    hits: 0,
    misses: 0,
  };
  private defaultTTL: number;

  constructor(maxSize: number = 100, defaultTTL: number = 300000) {
    this.defaultTTL = defaultTTL;
    this.cache = new TTLCache({
      max: maxSize,
      ttl: defaultTTL,
    });
  }

  async get(key: string): Promise<string | null> {
    const value = this.cache.get(key);
    
    if (value === undefined) {
      this.stats.misses++;
      return null;
    }

    this.stats.hits++;
    return value;
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    const effectiveTTL = ttl || this.defaultTTL;
    this.cache.set(key, value, { ttl: effectiveTTL });
  }

  async delete(key: string): Promise<void> {
    this.cache.delete(key);
  }

  async clear(): Promise<void> {
    this.cache.clear();
    this.stats.hits = 0;
    this.stats.misses = 0;
  }

  getStats(): CacheStats {
    const totalRequests = this.stats.hits + this.stats.misses;
    const hitRate = totalRequests > 0 ? this.stats.hits / totalRequests : 0;

    return {
      hits: this.stats.hits,
      misses: this.stats.misses,
      size: this.cache.size,
      hitRate,
    };
  }
}
