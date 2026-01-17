import fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadConfig } from './config/index.js';
import { ConsoleLogger } from './utils/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = loadConfig();
const logger = new ConsoleLogger();

// Configure Fastify with pretty logging in development
const isDev = process.env.NODE_ENV !== 'production';
const server = fastify({ 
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

// Register static file serving for public directory
server.register(fastifyStatic, {
  root: path.join(__dirname, '..', config.staticDir),
  prefix: '/',
});

// SPA fallback - serve index.html for non-file routes
server.setNotFoundHandler(async (request, reply) => {
  // If the request is for a file that doesn't exist (has extension), return 404
  const hasExtension = /\.[a-zA-Z0-9]+$/.test(request.url);
  
  if (hasExtension) {
    reply.code(404).send({ error: 'File not found' });
    return;
  }
  
  // For routes without extensions, serve the SPA entry point
  reply.type('text/html');
  return reply.sendFile(config.spaEntryPoint);
});

// Basic health check route
server.get('/health', async () => {
  return { 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  };
});

// Start server
const start = async () => {
  try {
    await server.listen({ port: config.port, host: '0.0.0.0' });
    logger.info(`SPA SSR Server running on port ${config.port}`);
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down gracefully');
  await server.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down gracefully');
  await server.close();
  process.exit(0);
});

start();