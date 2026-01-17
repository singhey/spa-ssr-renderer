import fastify, { FastifyInstance } from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { ServerConfig } from './types/index.js';
import { ConsoleLogger } from './utils/index.js';
import { BotDetector } from './components/BotDetector.js';
import { CacheManager } from './components/CacheManager.js';
import { SSRRenderer } from './components/SSRRenderer.js';
import Sitemapper from 'sitemapper';
import { readFileSync } from 'fs';

export interface ServerOptions {
  config: ServerConfig;
  logger?: ConsoleLogger;
}

export class SPASSRServer {
  private server: FastifyInstance;
  private config: ServerConfig;
  private logger: ConsoleLogger;
  private botDetector: BotDetector;
  private cacheManager: CacheManager;
  private renderer: SSRRenderer;
  private isPrerendering = false;

  constructor(options: ServerOptions) {
    this.config = options.config;
    this.logger = options.logger || new ConsoleLogger();
    this.botDetector = new BotDetector();
    this.cacheManager = new CacheManager(
      this.config.cache.maxSize,
      this.config.cache.ttl
    );
    this.renderer = new SSRRenderer();

    // Configure Fastify with pretty logging in development
    const isDev = process.env.NODE_ENV !== 'production';
    this.server = fastify({
      // logger: isDev ? {
      //   transport: {
      //     target: 'pino-pretty',
      //     options: {
      //       colorize: true,
      //       translateTime: 'HH:MM:ss Z',
      //       ignore: 'pid,hostname'
      //     }
      //   },
      // } : true
    });

    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Register static file serving for public directory
    console.log("Dir to load files is", this.config.staticDir)
    this.server.register(fastifyStatic, {
      root: this.config.staticDir,
      prefix: '/',
    });

    // Main request handler - check for bots and serve cached content
    this.server.addHook('onRequest', async (request, reply) => {
      const userAgent = request.headers['user-agent'] || '';
      const isBot = this.botDetector.isBot(userAgent);

      if (isBot) {
        const cachedContent = await this.cacheManager.get(request.url);
        
        if (cachedContent) {
          this.logger.info(`Serving cached content for bot: ${request.url}`);
          reply.type('text/html').send(cachedContent);
          return;
        }
      }
    });

    // SPA fallback - serve index.html for non-file routes
    this.server.setNotFoundHandler(async (request, reply) => {
      // If the request is for a file that doesn't exist (has extension), return 404
      const hasExtension = /\.[a-zA-Z0-9]+$/.test(request.url);

      if (hasExtension) {
        reply.code(404).send({ error: 'File not found' });
        return;
      }

      // For routes without extensions, serve the SPA entry point
      reply.type('text/html');
      return reply.sendFile(this.config.spaEntryPoint);
    });

    // Basic health check route
    this.server.get('/health', async () => {
      const cacheStats = this.cacheManager.getStats();
      return {
        status: 'OK',
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        cache: cacheStats,
        prerendering: this.isPrerendering,
      };
    });
  }

  private async getPrerenderPaths(): Promise<string[]> {
    const paths = new Set<string>();
    
    // Support backward compatibility with prerenderPaths
    const legacyPaths = this.config.prerenderPaths;
    if (legacyPaths && legacyPaths.length > 0) {
      legacyPaths.forEach(p => paths.add(p));
    }

    // Get paths from new prerender config
    const prerenderConfig = this.config.prerender;
    if (!prerenderConfig) {
      return Array.from(paths);
    }

    // Add explicit paths
    if (prerenderConfig.paths && prerenderConfig.paths.length > 0) {
      prerenderConfig.paths.forEach(p => paths.add(p));
    }

    // Parse sitemaps
    if (prerenderConfig.sitemaps && prerenderConfig.sitemaps.length > 0) {
      for (const sitemapSource of prerenderConfig.sitemaps) {
        try {
          const sitemapPaths = await this.parseSitemap(sitemapSource);
          sitemapPaths.forEach(p => paths.add(p));
        } catch (error) {
          this.logger.error(`Failed to parse sitemap ${sitemapSource}:`, error);
        }
      }
    }

    // Apply exclusions
    if (prerenderConfig.exclude && prerenderConfig.exclude.length > 0) {
      const excludePatterns = prerenderConfig.exclude.map(pattern => {
        // Convert glob-like patterns to regex
        const regexPattern = pattern
          .replace(/\*/g, '.*')
          .replace(/\?/g, '.');
        return new RegExp(`^${regexPattern}$`);
      });

      return Array.from(paths).filter(path => {
        return !excludePatterns.some(pattern => pattern.test(path));
      });
    }

    return Array.from(paths);
  }

  private async parseSitemap(source: string): Promise<string[]> {
    try {
      // Check if it's a local file path
      if (source.startsWith('./') || source.startsWith('../') || !source.startsWith('http')) {
        const filePath = path.isAbsolute(source) 
          ? source 
          : path.join(process.cwd(), source);
        
        const content = readFileSync(filePath, 'utf-8');
        return this.extractUrlsFromSitemapXml(content);
      }

      // It's a URL, fetch it
      const sitemap = new Sitemapper({
        url: source,
        timeout: 15000,
      });

      const { sites } = await sitemap.fetch();
      
      // Extract paths from full URLs
      return sites.map(url => {
        try {
          const urlObj = new URL(url);
          return urlObj.pathname;
        } catch {
          return url;
        }
      });
    } catch (error) {
      this.logger.error(`Error parsing sitemap ${source}:`, error);
      return [];
    }
  }

  private extractUrlsFromSitemapXml(xml: string): string[] {
    const urls: string[] = [];
    const locRegex = /<loc>(.*?)<\/loc>/g;
    let match;

    while ((match = locRegex.exec(xml)) !== null) {
      try {
        const url = match[1];
        const urlObj = new URL(url);
        urls.push(urlObj.pathname);
      } catch {
        // If it's not a full URL, treat it as a path
        urls.push(match[1]);
      }
    }

    return urls;
  }

  private async prerenderPaths(): Promise<void> {
    const pathsToRender = await this.getPrerenderPaths();

    if (pathsToRender.length === 0) {
      this.logger.info('No paths to pre-render');
      return;
    }

    this.isPrerendering = true;
    const concurrency = this.config.prerender?.concurrency || 5;
    this.logger.info(
      `Starting parallel pre-rendering of ${pathsToRender.length} paths (concurrency: ${concurrency})...`
    );

    try {
      await this.renderer.initialize();

      const baseUrl = `http://localhost:${this.config.port}`;
      const results: Array<{ path: string; success: boolean; error?: any }> = [];

      // Process paths in batches for controlled concurrency
      for (let i = 0; i < pathsToRender.length; i += concurrency) {
        const batch = pathsToRender.slice(i, i + concurrency);
        
        const batchPromises = batch.map(async (path) => {
          try {
            this.logger.info(`Pre-rendering: ${path}`);
            const url = `${baseUrl}${path}`;
            
            const html = await this.renderer.render(url, {
              timeout: this.config.renderer.timeout,
              viewport: this.config.renderer.viewport,
              waitForNetworkIdle: this.config.renderer.waitForNetworkIdle,
            });

            await this.cacheManager.set(path, html, this.config.cache.ttl);
            this.logger.info(`✓ Pre-rendered and cached: ${path}`);
            return { path, success: true };
          } catch (error) {
            this.logger.error(`✗ Failed to pre-render ${path}:`, error);
            return { path, success: false, error };
          }
        });

        // Wait for current batch to complete before starting next batch
        const batchResults = await Promise.allSettled(batchPromises);
        results.push(
          ...batchResults.map(r => 
            r.status === 'fulfilled' ? r.value : { path: 'unknown', success: false }
          )
        );
      }

      // Count successes and failures
      const successful = results.filter(r => r.success).length;
      const failed = results.length - successful;

      this.logger.info(
        `Pre-rendering complete! ✓ ${successful} succeeded, ✗ ${failed} failed`
      );
    } catch (error) {
      this.logger.error('Pre-rendering failed:', error);
    } finally {
      this.isPrerendering = false;
    }
  }

  async start(): Promise<void> {
    try {
      await this.server.listen({ port: this.config.port, host: '0.0.0.0' });
      this.logger.info(`SPA SSR Server running on port ${this.config.port}`);

      // Pre-render paths after server starts
      const hasPrerenderConfig = this.config.prerender && (
        (this.config.prerender.paths && this.config.prerender.paths.length > 0) ||
        (this.config.prerender.sitemaps && this.config.prerender.sitemaps.length > 0)
      );
      const hasLegacyConfig = this.config.prerenderPaths && this.config.prerenderPaths.length > 0;

      if (hasPrerenderConfig || hasLegacyConfig) {
        // Give the server a moment to be fully ready
        setTimeout(() => {
          this.prerenderPaths().catch((err) => {
            this.logger.error('Pre-rendering error:', err);
          });
        }, 1000);
      }
    } catch (err) {
      this.logger.error('Failed to start server:', err);
      throw err;
    }
  }

  async stop(): Promise<void> {
    try {
      await this.renderer.cleanup();
      await this.server.close();
      this.logger.info('Server stopped gracefully');
    } catch (err) {
      this.logger.error('Error stopping server:', err);
      throw err;
    }
  }

  getServer(): FastifyInstance {
    return this.server;
  }
}

export { type ServerConfig } from './types/index.js';
