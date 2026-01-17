import { SPASSRServer } from './server.js';
import { loadConfig } from './config/index.js';
import { ConsoleLogger } from './utils/index.js';

const config = loadConfig();
const logger = new ConsoleLogger();

// Create and start server
const server = new SPASSRServer({ config, logger });

// Graceful shutdown
const shutdown = async () => {
  logger.info('Shutting down gracefully');
  await server.stop();
  process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Start the server
server.start().catch((err) => {
  logger.error('Failed to start server:', err);
  process.exit(1);
});
