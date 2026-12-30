import { ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../database/prisma.service.js';
import { HealthService } from './health.service.js';

describe('HealthService', () => {
  let service: HealthService;
  let isHealthyMock: ReturnType<typeof vi.fn>;
  let configGetMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    isHealthyMock = vi.fn().mockResolvedValue(true);
    configGetMock = vi.fn((key: string, fallback?: string) =>
      key === 'app.nodeEnv' ? 'test' : fallback,
    );

    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [
        HealthService,
        {
          provide: ConfigService,
          useValue: { get: configGetMock },
        },
        {
          provide: PrismaService,
          useValue: { isHealthy: isHealthyMock },
        },
      ],
    }).compile();

    service = moduleRef.get(HealthService);
  });

  describe('checkLiveness', () => {
    it('returns in-memory liveness metadata without querying PostgreSQL', () => {
      const result = service.checkLiveness();

      expect(result.status).toBe('ok');
      expect(result.environment).toBe('test');
      expect(typeof result.uptime).toBe('number');
      expect(result.uptime).toBeGreaterThanOrEqual(0);
      expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
      expect(isHealthyMock).not.toHaveBeenCalled();
    });
  });

  describe('checkReadiness', () => {
    it('returns ready status when PostgreSQL responds healthy', async () => {
      const result = await service.checkReadiness();

      expect(result.status).toBe('ready');
      expect(result.database).toBe('up');
      expect(Number.isNaN(Date.parse(result.timestamp))).toBe(false);
      expect(isHealthyMock).toHaveBeenCalledOnce();
    });

    it('throws ServiceUnavailableException (503) when PostgreSQL is unreachable', async () => {
      isHealthyMock.mockResolvedValueOnce(false);

      await expect(service.checkReadiness()).rejects.toThrow(
        new ServiceUnavailableException('Database is not reachable'),
      );
      expect(isHealthyMock).toHaveBeenCalledOnce();
    });
  });
});
