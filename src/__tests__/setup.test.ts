import { loadConfig } from '../config/index.js';
import { ConsoleLogger } from '../utils/index.js';

describe('Project Foundation Setup', () => {
  test('should load default configuration', () => {
    const config = loadConfig();
    
    expect(config).toBeDefined();
    expect(config.port).toBe(3000);
    expect(config.staticDir).toBe('public');
    expect(config.spaEntryPoint).toBe('index.html');
    expect(config.cache.type).toBe('memory');
    expect(config.renderer.timeout).toBe(30000);
  });

  test('should create logger instance', () => {
    const logger = new ConsoleLogger();
    
    expect(logger).toBeDefined();
    expect(typeof logger.info).toBe('function');
    expect(typeof logger.warn).toBe('function');
    expect(typeof logger.error).toBe('function');
    expect(typeof logger.debug).toBe('function');
  });
});