import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma.service.js';

describe('PrismaService', () => {
  function createService(nodeEnv: string): PrismaService {
    const configService = {
      get: vi.fn((key: string, fallback?: string) => {
        if (key === 'database.url') {
          return 'postgresql://postgres:postgres@localhost:5432/nilami_test?schema=public';
        }
        if (key === 'app.nodeEnv') {
          return nodeEnv;
        }
        return fallback;
      }),
    } as unknown as ConfigService;

    return new PrismaService(configService);
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('connects and verifies query on module init when database is online', async () => {
    const service = createService('development');
    const connectSpy = vi
      .spyOn(service, '$connect')
      .mockResolvedValue(undefined);
    const querySpy = vi.spyOn(service, '$queryRaw').mockResolvedValue([1]);
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);

    await service.onModuleInit();

    expect(connectSpy).toHaveBeenCalledOnce();
    expect(querySpy).toHaveBeenCalledOnce();
    expect(logSpy).toHaveBeenCalledWith('Connected to PostgreSQL database');
  });

  it('logs warning without crashing in development when database is offline', async () => {
    const service = createService('development');
    vi.spyOn(service, '$connect').mockRejectedValue(
      new Error('ECONNREFUSED 127.0.0.1:5432'),
    );
    const warnSpy = vi
      .spyOn(Logger.prototype, 'warn')
      .mockImplementation(() => undefined);

    await expect(service.onModuleInit()).resolves.toBeUndefined();
    expect(warnSpy).toHaveBeenCalledOnce();
  });

  it('fails fast (rethrows) in production when database is offline', async () => {
    const service = createService('production');
    vi.spyOn(service, '$connect').mockRejectedValue(
      new Error('ECONNREFUSED prod-db:5432'),
    );

    await expect(service.onModuleInit()).rejects.toThrow(
      'ECONNREFUSED prod-db:5432',
    );
  });

  it('isHealthy returns true when SELECT 1 succeeds and false when it fails', async () => {
    const service = createService('test');
    const querySpy = vi.spyOn(service, '$queryRaw');

    querySpy.mockResolvedValueOnce([1]);
    await expect(service.isHealthy()).resolves.toBe(true);

    querySpy.mockRejectedValueOnce(new Error('Connection lost'));
    await expect(service.isHealthy()).resolves.toBe(false);
  });

  it('disconnects cleanly on module destroy', async () => {
    const service = createService('test');
    const disconnectSpy = vi
      .spyOn(service, '$disconnect')
      .mockResolvedValue(undefined);

    await service.onModuleDestroy();
    expect(disconnectSpy).toHaveBeenCalledOnce();
  });
});
