import { BotDetector as IBotDetector, BotInfo } from '../types/index.js';
import { UAParser } from 'ua-parser-js';
import { isBot } from 'ua-parser-js/bot-detection'

export class BotDetector implements IBotDetector {
  private customPatterns: RegExp[] = [];
  private parser: UAParser;

  // Known bot patterns organized by type
  private readonly knownBots = {
    search: [
      { name: 'Googlebot', patterns: ['googlebot', 'google'] },
      { name: 'Bingbot', patterns: ['bingbot', 'msnbot'] },
      { name: 'Yahoo Slurp', patterns: ['slurp'] },
      { name: 'DuckDuckBot', patterns: ['duckduckbot'] },
      { name: 'Baiduspider', patterns: ['baiduspider'] },
      { name: 'YandexBot', patterns: ['yandexbot'] }
    ],
    social: [
      { name: 'Facebook', patterns: ['facebookexternalhit', 'facebookcatalog'] },
      { name: 'Twitter', patterns: ['twitterbot'] },
      { name: 'LinkedIn', patterns: ['linkedinbot'] },
      { name: 'Pinterest', patterns: ['pinterest'] },
      { name: 'WhatsApp', patterns: ['whatsapp'] },
      { name: 'Telegram', patterns: ['telegrambot'] }
    ],
    ai: [
      { name: 'ChatGPT', patterns: ['chatgpt-user', 'gptbot'] },
      { name: 'Claude', patterns: ['claude-web', 'anthropic'] },
      { name: 'Perplexity', patterns: ['perplexitybot'] },
      { name: 'Bing AI', patterns: ['edgechat', 'sydney'] }
    ]
  };

  constructor() {
    this.parser = new UAParser();
  }

  isBot(userAgent: string): boolean {
    return isBot(userAgent)
  }

  addBotPattern(pattern: RegExp): void {
    this.customPatterns.push(pattern);
  }

  getBotInfo(userAgent: string): BotInfo | null {
    return null
  }

  parseUserAgent(userAgent: string): UAParser.IResult {
    return this.parser.setUA(userAgent).getResult();
  }
}