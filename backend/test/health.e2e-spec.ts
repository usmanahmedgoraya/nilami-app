import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { createTestApp } from './helpers/create-test-app.js';

describe('Health Feature Contract (e2e)', () => {
  let app: INestApplication<App>;
  let isHealthyMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    isHealthyMock = vi.fn().mockResolvedValue(true);

    app = await createTestApp((builder) =>
      builder.overrideProvider(PrismaService).useValue({
        isHealthy: isHealthyMock,
      }),
    );
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /api/v1/health returns 200 ok liveness payload without querying DB', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/health')
      .expect(200)
      .expect(
        (res: {
          body: {
            status?: string;
            environment?: string;
            uptime?: number;
            timestamp?: string;
          };
        }) => {
          expect(res.body.status).toBe('ok');
          expect(typeof res.body.environment).toBe('string');
          expect(typeof res.body.uptime).toBe('number');
          expect(res.body.timestamp).toBeDefined();
        },
      );

    expect(isHealthyMock).not.toHaveBeenCalled();
  });

  it('GET /api/v1/health/ready returns 200 ready when PostgreSQL is healthy', () => {
    return request(app.getHttpServer())
      .get('/api/v1/health/ready')
      .expect(200)
      .expect(
        (res: {
          body: { status?: string; database?: string; timestamp?: string };
        }) => {
          expect(res.body.status).toBe('ready');
          expect(res.body.database).toBe('up');
          expect(res.body.timestamp).toBeDefined();
        },
      );
  });

  it('GET /api/v1/health/ready returns 503 standard error envelope when PostgreSQL is down', () => {
    isHealthyMock.mockResolvedValueOnce(false);

    return request(app.getHttpServer())
      .get('/api/v1/health/ready')
      .expect(503)
      .expect(
        (res: {
          body: {
            success?: boolean;
            statusCode?: number;
            error?: string;
            message?: string;
            path?: string;
            timestamp?: string;
          };
        }) => {
          expect(res.body.success).toBe(false);
          expect(res.body.statusCode).toBe(503);
          expect(res.body.error).toBe('Service Unavailable');
          expect(res.body.message).toBe('Database is not reachable');
          expect(res.body.path).toBe('/api/v1/health/ready');
          expect(res.body.timestamp).toBeDefined();
        },
      );
  });
});
