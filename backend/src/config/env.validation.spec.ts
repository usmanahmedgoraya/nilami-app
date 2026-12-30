import { appConfig } from './app.config.js';
import { databaseConfig } from './database.config.js';
import { NodeEnvironment, validateEnv } from './env.validation.js';
import { throttleConfig } from './throttle.config.js';

describe('Environment Configuration & Validation', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  describe('validateEnv', () => {
    it('returns coerced defaults when optional vars are omitted', () => {
      const validated = validateEnv({});

      expect(validated.NODE_ENV).toBe(NodeEnvironment.Development);
      expect(validated.PORT).toBe(3000);
      expect(validated.API_PREFIX).toBe('api/v1');
      expect(validated.CORS_ORIGIN).toBe('*');
      expect(validated.THROTTLE_TTL).toBe(60_000);
      expect(validated.THROTTLE_LIMIT).toBe(100);
    });

    it('coerces valid numeric strings and enum values', () => {
      const validated = validateEnv({
        NODE_ENV: 'production',
        PORT: '8080',
        THROTTLE_TTL: '30000',
        THROTTLE_LIMIT: '50',
      });

      expect(validated.NODE_ENV).toBe(NodeEnvironment.Production);
      expect(validated.PORT).toBe(8080);
      expect(validated.THROTTLE_TTL).toBe(30_000);
      expect(validated.THROTTLE_LIMIT).toBe(50);
    });

    it('throws descriptive error on invalid NODE_ENV or out-of-range PORT', () => {
      expect(() => validateEnv({ NODE_ENV: 'staging' })).toThrow(
        /Environment validation failed/,
      );
      expect(() => validateEnv({ PORT: '70000' })).toThrow(
        /Environment validation failed/,
      );
      expect(() => validateEnv({ THROTTLE_TTL: '500' })).toThrow(
        /Environment validation failed/,
      );
    });
  });

  describe('registerAs namespaces', () => {
    it('parses comma-separated CORS_ORIGIN list and swagger toggle in appConfig', () => {
      process.env.CORS_ORIGIN = 'http://localhost:8081, https://nilami.app';
      process.env.SWAGGER_ENABLED = 'false';
      process.env.PORT = '4000';

      const cfg = appConfig();
      expect(cfg.port).toBe(4000);
      expect(cfg.swaggerEnabled).toBe(false);
      expect(cfg.corsOrigin).toEqual([
        'http://localhost:8081',
        'https://nilami.app',
      ]);
    });

    it('returns wildcard CORS_ORIGIN when set to *', () => {
      process.env.CORS_ORIGIN = '*';
      expect(appConfig().corsOrigin).toBe('*');
    });

    it('loads databaseConfig and throttleConfig values', () => {
      process.env.DATABASE_URL = 'postgresql://user:pass@db:5432/nilami_test';
      process.env.THROTTLE_TTL = '15000';
      process.env.THROTTLE_LIMIT = '25';

      expect(databaseConfig().url).toBe(
        'postgresql://user:pass@db:5432/nilami_test',
      );
      expect(throttleConfig()).toEqual({ ttl: 15_000, limit: 25 });
    });
  });
});
