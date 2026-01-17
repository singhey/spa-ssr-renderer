// Example: How to use @singhey/spa-ssr-renderer as a library in your project

import { SPASSRServer, ServerConfig } from '@singhey/spa-ssr-renderer';

// Define your custom configuration
const config: ServerConfig = {
  port: 3000,
  staticDir: 'public',
  spaEntryPoint: 'index.html',
  prerender: {
    // Explicit paths to pre-render
    paths: ['/', '/about', '/products', '/contact'],
    
    // Sitemaps to parse (URLs or local file paths)
    sitemaps: [
      'https://example.com/sitemap.xml',
      './public/sitemap.xml'
    ],
    
    // Paths or patterns to exclude from pre-rendering
    exclude: [
      '/admin/*',
      '/api/*',
      '/private',
      '*/draft'
    ],
    
    // Number of pages to render in parallel (default: 5)
    concurrency: 10
  },
  cache: {
    type: 'memory',
    ttl: 300000, // 5 minutes
    maxSize: 100,
  },
  renderer: {
    timeout: 30000,
    viewport: { width: 1280, height: 720 },
    waitForNetworkIdle: false,
  },
  botDetection: {
    customPatterns: [],
    enableVerification: false,
  },
};

// Create server instance
const server = new SPASSRServer({ config });

// Start the server
async function main() {
  try {
    await server.start();
    console.log('Server started successfully!');
    
    // You can access the underlying Fastify instance if needed
    const fastifyInstance = server.getServer();
    
    // Add custom routes or middleware
    fastifyInstance.get('/api/custom', async () => {
      return { message: 'Custom API endpoint' };
    });
    
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGTERM', async () => {
  await server.stop();
  process.exit(0);
});

process.on('SIGINT', async () => {
  await server.stop();
  process.exit(0);
});

main();
