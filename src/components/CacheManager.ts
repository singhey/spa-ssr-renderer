import { CacheManager as ICacheManager, CacheStats } from '../types/index.js';

export class CacheManager implements ICacheManager {
  async get(key: string): Promise<string | null> {
    // Implementation will be added in task 6
    throw new Error('Method not implemented.');
  }

  async set(key: string, value: string, ttl?: number): Promise<void> {
    // Implementation will be added in task 6
    throw new Error('Method not implemented.');
  }

  async delete(key: string): Promise<void> {
    // Implementation will be added in task 6
    throw new Error('Method not implemented.');
  }

  async clear(): Promise<void> {
    // Implementation will be added in task 6
    throw new Error('Method not implemented.');
  }

  getStats(): CacheStats {
    // Implementation will be added in task 6
    throw new Error('Method not implemented.');
  }
}