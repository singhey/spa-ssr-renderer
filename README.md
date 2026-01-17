# SPA Server-Side Rendering Server

A Node.js server application that intelligently serves Single Page Applications (SPAs) by providing server-side rendered content to bots and crawlers while serving the original SPA files to regular users.

## Features

- **Bot Detection**: Identifies web crawlers and search engine bots using ua-parser-js
- **Server-Side Rendering**: Uses Playwright for headless browser rendering
- **Intelligent Caching**: In-memory LRU cache with configurable TTL
- **Static File Serving**: Efficient serving of static assets
- **Graceful Fallbacks**: Continues operation even when components fail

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