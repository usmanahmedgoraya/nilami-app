import { ServiceUnavailableException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  let controller: HealthController;
  let checkLivenessMock: ReturnType<typeof vi.fn>;
  let checkReadinessMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    checkLivenessMock = vi.fn().mockReturnValue({
      status: 'ok',
      environment: 'test',
      uptime: 12,
      timestamp: '2026-12-17T09:00:00.000Z',
    });

    checkReadinessMock = vi.fn().mockResolvedValue({
      status: 'ready',
      database: 'up',
      timestamp: '2026-12-17T09:00:00.000Z',
    });

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        {
          provide: HealthService,
          useValue: {
            checkLiveness: checkLivenessMock,
            checkReadiness: checkReadinessMock,
          },
        },
      ],
    }).compile();

    controller = moduleRef.get(HealthController);
  });

  it('delegates checkLiveness to HealthService', () => {
    const result = controller.checkLiveness();

    expect(checkLivenessMock).toHaveBeenCalledOnce();
    expect(result).toEqual({
      status: 'ok',
      environment: 'test',
      uptime: 12,
      timestamp: '2026-12-17T09:00:00.000Z',
    });
  });

  it('delegates checkReadiness to HealthService', async () => {
    const result = await controller.checkReadiness();

    expect(checkReadinessMock).toHaveBeenCalledOnce();
    expect(result).toEqual({
      status: 'ready',
      database: 'up',
      timestamp: '2026-12-17T09:00:00.000Z',
    });
  });

  it('propagates ServiceUnavailableException from HealthService', async () => {
    checkReadinessMock.mockRejectedValueOnce(
      new ServiceUnavailableException('Database is not reachable'),
    );

    await expect(controller.checkReadiness()).rejects.toThrow(
      ServiceUnavailableException,
    );
  });
});
