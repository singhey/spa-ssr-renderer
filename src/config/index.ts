import { ServerConfig } from '../types/index.js';
import {config} from 'dotenv'
config()

export const defaultConfig: ServerConfig = {
  port: parseInt(process.env.PORT || '3001', 10),
  staticDir: process.env.STATIC_DIR || 'public',
  spaEntryPoint: process.env.SPA_ENTRY_POINT || 'index.html',
  prerender: {
    paths: process.env.PRERENDER_PATHS 
      ? process.env.PRERENDER_PATHS.split(',').map(p => p.trim())
      : undefined,
    sitemaps: process.env.PRERENDER_SITEMAPS
      ? process.env.PRERENDER_SITEMAPS.split(',').map(s => s.trim())
      : undefined,
    exclude: process.env.PRERENDER_EXCLUDE
      ? process.env.PRERENDER_EXCLUDE.split(',').map(e => e.trim())
      : undefined,
    concurrency: process.env.PRERENDER_CONCURRENCY
      ? parseInt(process.env.PRERENDER_CONCURRENCY, 10)
      : 5,
  },
  // Backward compatibility
  prerenderPaths: process.env.PRERENDER_PATHS 
    ? process.env.PRERENDER_PATHS.split(',').map(p => p.trim())
    : undefined,
  cache: {
    type: (process.env.CACHE_TYPE as 'memory' | 'redis') || 'memory',
    ttl: parseInt(process.env.CACHE_TTL || '300000', 10), // 5 minutes
    maxSize: parseInt(process.env.CACHE_MAX_SIZE || '100', 10),
    redisUrl: process.env.REDIS_URL,
  },
  renderer: {
    timeout: parseInt(process.env.RENDER_TIMEOUT || '30000', 10), // 30 seconds
    viewport: {
      width: parseInt(process.env.VIEWPORT_WIDTH || '1280', 10),
      height: parseInt(process.env.VIEWPORT_HEIGHT || '720', 10),
    },
    waitForNetworkIdle: process.env.WAIT_FOR_NETWORK_IDLE === 'true',
  },
  botDetection: {
    customPatterns: [],
    enableVerification: process.env.ENABLE_BOT_VERIFICATION === 'true',
  },
};

export function loadConfig(): ServerConfig {
  return { ...defaultConfig };
}