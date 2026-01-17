# SPA Server-Side Rendering Server

A Node.js server application that intelligently serves Single Page Applications (SPAs) by providing server-side rendered content to bots and crawlers while serving the original SPA files to regular users.

## Features

- **Bot Detection**: Identifies web crawlers and search engine bots using ua-parser-js
- **Server-Side Rendering**: Uses Playwright for headless browser rendering
- **Intelligent Caching**: In-memory LRU cache with configurable TTL
- **Static File Serving**: Efficient serving of static assets with SPA fallback
- **Graceful Fallbacks**: Continues operation even when components fail
- **Library & CLI**: Can be used as an importable library or standalone CLI tool

## Installation

```bash
npm install spa-ssr-server
# or
pnpm add spa-ssr-server
# or
yarn add spa-ssr-server
```

## Usage

### As a Library

Import and use the server in your Node.js application:

```typescript
import { SPASSRServer, ServerConfig } from 'spa-ssr-server';

// Define your configuration
const config: ServerConfig = {
  port: 3000,
  staticDir: 'public',
  spaEntryPoint: 'index.html',
  prerenderPaths: ['/', '/about', '/products'], // Optional: paths to pre-render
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

// Create and start server
const server = new SPASSRServer({ config });

await server.start();
console.log('Server running!');

// Access underlying Fastify instance for custom routes
const fastifyInstance = server.getServer();
fastifyInstance.get('/api/custom', async () => {
  return { message: 'Custom endpoint' };
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  await server.stop();
});
```

### As a CLI Tool

Run directly from the command line:

```bash
# Using npx
npx spa-ssr-server

# Or install globally
npm install -g spa-ssr-server
spa-ssr-server
```

### Environment Variables

Configure the server using environment variables:

- `PORT` - Server port (default: 3000)
- `STATIC_DIR` - Static files directory (default: public)
- `SPA_ENTRY_POINT` - SPA entry file (default: index.html)
- `PRERENDER_PATHS` - Comma-separated list of paths to pre-render (e.g., "/,/about,/products")
- `CACHE_TYPE` - Cache type: memory|redis (default: memory)
- `CACHE_TTL` - Cache TTL in ms (default: 300000)
- `RENDER_TIMEOUT` - Render timeout in ms (default: 30000)
- `VIEWPORT_WIDTH` - Render viewport width (default: 1280)
- `VIEWPORT_HEIGHT` - Render viewport height (default: 720)

## How It Works

1. **Static Files**: If a file exists in the static directory, it's served directly
2. **Pre-rendering**: On startup, specified paths are rendered using Playwright and cached
3. **Bot Detection**: Incoming requests are analyzed for bot User-Agents using ua-parser-js
4. **Smart Serving**:
   - **Bots**: Served pre-rendered, cached HTML for instant SEO-friendly content
   - **Regular Users**: Served the SPA entry point for full client-side interactivity
5. **SPA Fallback**: For routes without file extensions, serves the SPA entry point (index.html)
6. **Caching**: Pre-rendered content is cached in memory with configurable TTL

## Project Structure

```
src/
├── components/          # Core application components
│   ├── BotDetector.ts   # Bot detection logic
│   ├── FileServer.ts    # Static file serving
│   ├── RequestRouter.ts # Request routing and classification
│   ├── CacheManager.ts  # Caching system
│   ├── SSRRenderer.ts   # Server-side rendering
│   └── index.ts         # Component exports
├── config/              # Configuration management
│   └── index.ts         # Default config and environment loading
├── types/               # TypeScript interfaces and types
│   └── index.ts         # All type definitions
├── utils/               # Shared utilities
│   ├── logger.ts        # Logging utilities
│   └── index.ts         # Utility exports
├── __tests__/           # Test files
│   └── setup.test.ts    # Foundation tests
└── index.ts             # Main application entry point
```

## Development

### Prerequisites

- Node.js 18+
- pnpm

### Installation

```bash
pnpm install
npx playwright install
```

### Scripts

- `pnpm dev` - Start development server with hot reload
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm test` - Run tests
- `pnpm test:watch` - Run tests in watch mode
- `pnpm test:coverage` - Run tests with coverage

### Environment Variables

- `PORT` - Server port (default: 3000)
- `STATIC_DIR` - Static files directory (default: public)
- `SPA_ENTRY_POINT` - SPA entry file (default: index.html)
- `CACHE_TYPE` - Cache type: memory|redis (default: memory)
- `CACHE_TTL` - Cache TTL in ms (default: 300000)
- `RENDER_TIMEOUT` - Render timeout in ms (default: 30000)
- `VIEWPORT_WIDTH` - Render viewport width (default: 1280)
- `VIEWPORT_HEIGHT` - Render viewport height (default: 720)

## Implementation Status

This is the foundation setup. Core functionality will be implemented in subsequent tasks:

- [x] Task 1: Project foundation and interfaces
- [ ] Task 2: Bot Detection System
- [ ] Task 3: File Server Component
- [ ] Task 4: Request Router
- [ ] Task 5: Cache Manager
- [ ] Task 6: SSR Renderer
- [ ] Task 7: Main Server Integration
- [ ] Task 8: Configuration System
- [ ] Task 9: Final Integration

## Testing

The project uses Jest for unit testing and fast-check for property-based testing. Each component will have comprehensive test coverage including:

- Unit tests for specific scenarios
- Property-based tests for universal behaviors
- Integration tests for component interactions