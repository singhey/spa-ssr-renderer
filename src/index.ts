import { SPASSRServer } from './server.js';
import { loadConfig } from './config/index.js';
import { ConsoleLogger } from './utils/index.js';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const config = loadConfig();
const logger = new ConsoleLogger();

// Create and start server
const server = new SPASSRServer({ config: {
  ...config,
  staticDir: path.join(__dirname, '..', 'public')
}, logger });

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
