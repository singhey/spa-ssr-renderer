import { FastifyRequest, FastifyReply } from 'fastify';

// Core request/response types
export interface Request extends FastifyRequest {}
export interface Response extends FastifyReply {}

// Bot Detection Types
export interface BotInfo {
  name: string;
  type: 'search' | 'social' | 'ai' | 'other';
  verified: boolean;
  parsedUA: UAParser.IResult;
}

export interface BotDetector {
  isBot(userAgent: string): boolean;
  addBotPattern(pattern: RegExp): void;
  getBotInfo(userAgent: string): BotInfo | null;
  parseUserAgent(userAgent: string): UAParser.IResult;
}

// Request Router Types
export interface RequestRouter {
  handleRequest(req: Request, res: Response): Promise<void>;
  isFileRequest(path: string): boolean;
  fileExists(path: string): boolean;
}

// File Server Types
export interface FileServer {
  serveFile(filePath: string, res: Response): Promise<void>;
  getMimeType(extension: string): string;
  setSecurityHeaders(res: Response): void;
}

// SSR Renderer Types
export interface RenderOptions {
  timeout?: number;
  waitForSelector?: string;
  waitForNetworkIdle?: boolean;
  viewport?: { width: number; height: number };
}

export interface SSRRenderer {
  render(url: string, options?: RenderOptions): Promise<string>;
  initialize(): Promise<void>;
  cleanup(): Promise<void>;
}

// Cache Manager Types
export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  hitRate: number;
}

export interface CacheManager {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  getStats(): CacheStats;
}

// Data Models
export interface RequestContext {
  path: string;
  userAgent: string;
  isBot: boolean;
  botInfo?: BotInfo;
  isFileRequest: boolean;
  timestamp: Date;
}

export interface CacheEntry {
  key: string;
  content: string;
  createdAt: Date;
  expiresAt: Date;
  hitCount: number;
  size: number;
}

// Configuration Types
export interface PrerenderConfig {
  paths?: string[]; // Explicit paths to pre-render
  sitemaps?: string[]; // URLs or file paths to sitemaps
  exclude?: string[]; // Paths or patterns to exclude from pre-rendering
  concurrency?: number; // Number of pages to render in parallel (default: 5)
}

export interface ServerConfig {
  port: number;
  staticDir: string;
  spaEntryPoint: string;
  prerender?: PrerenderConfig; // Enhanced pre-render configuration
  prerenderPaths?: string[]; // Deprecated: use prerender.paths instead
  cache: {
    type: 'memory' | 'redis';
    ttl: number;
    maxSize: number;
    redisUrl?: string;
  };
  renderer: {
    timeout: number;
    viewport: { width: number; height: number };
    waitForNetworkIdle: boolean;
  };
  botDetection: {
    customPatterns: RegExp[];
    enableVerification: boolean;
  };
}