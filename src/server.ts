import fastify, { FastifyInstance } from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { fileURLToPath } from 'url';
import { ServerConfig } from './types/index.js';
import { ConsoleLogger } from './utils/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ServerOptions {
  config: ServerConfig;
  logger?: ConsoleLogger;
}

export class SPASSRServer {
  private server: FastifyInstance;
  private config: ServerConfig;
  private logger: ConsoleLogger;

  constructor(options: ServerOptions) {
    this.config = options.config;
    this.logger = options.logger || new ConsoleLogger();

    // Configure Fastify with pretty logging in development
    const isDev = process.env.NODE_ENV !== 'production';
    this.server = fastify({
      logger: isDev ? {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'HH:MM:ss Z',
            ignore: 'pid,hostname'
          }
        }
      } : true
    });

    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Register static file serving for public directory
    this.server.register(fastifyStatic, {
      root: path.join(__dirname, '..', this.config.staticDir),
      prefix: '/',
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
      return {
        status: 'OK',
        timestamp: new Date().toISOString(),
        version: '1.0.0'
      };
    });
  }

  async start(): Promise<void> {
    try {
      await this.server.listen({ port: this.config.port, host: '0.0.0.0' });
      this.logger.info(`SPA SSR Server running on port ${this.config.port}`);
    } catch (err) {
      this.logger.error('Failed to start server:', err);
      throw err;
    }
  }

  async stop(): Promise<void> {
    try {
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

export { ServerConfig } from './types/index.js';
