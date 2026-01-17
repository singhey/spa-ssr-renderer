import fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import path from 'path';
import { loadConfig } from './config';
import { ConsoleLogger } from './utils';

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