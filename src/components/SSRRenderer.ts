import { SSRRenderer as ISSRRenderer, RenderOptions } from '../types/index.js';
import { chromium, Browser, Page } from 'playwright';

export class SSRRenderer implements ISSRRenderer {
  private browser: Browser | null = null;
  private isInitialized = false;

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    this.browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    this.isInitialized = true;
  }

  async render(url: string, options?: RenderOptions): Promise<string> {
    if (!this.browser) {
      await this.initialize();
    }

    if (!this.browser) {
      throw new Error('Browser not initialized');
    }

    const page: Page = await this.browser.newPage({
      viewport: options?.viewport || { width: 1280, height: 720 },
    });

    try {
      const timeout = options?.timeout || 30000;

      // Navigate and wait for network to be idle (no pending requests)
      await page.goto(url, {
        waitUntil: 'networkidle',
        timeout,
      });

      // Wait for specific selector if provided
      if (options?.waitForSelector) {
        await page.waitForSelector(options.waitForSelector, { timeout });
      }

      // Additional wait to ensure dynamic content is rendered
      await page.waitForLoadState('networkidle', { timeout });

      // Get the rendered HTML
      const html = await page.content();
      
      await page.close();
      
      return html;
    } catch (error) {
      await page.close();
      throw error;
    }
  }

  async cleanup(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.isInitialized = false;
    }
  }
}