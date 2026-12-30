import {
  Body,
  Controller,
  Get,
  INestApplication,
  Post,
  Query,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { IsInt, IsString, Min, MinLength, ValidateIf } from 'class-validator';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { CursorPaginationQueryDto } from '../src/common/dto/cursor-pagination.dto.js';
import { PrismaService } from '../src/database/prisma.service.js';
import { createTestApp } from './helpers/create-test-app.js';

class SampleBidContractDto {
  @IsString()
  @MinLength(3)
  title: string;

  @IsInt()
  @Min(100)
  amountMinor: number;

  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  note?: string;
}

@Controller('contract-probe')
class ContractProbeController {
  @Post()
  create(@Body() dto: SampleBidContractDto) {
    return { accepted: true, dto };
  }

  @Get('paged')
  list(@Query() query: CursorPaginationQueryDto) {
    return { limit: query.limit, cursor: query.cursor ?? null };
  }

  @Get('throttled')
  @Throttle({ default: { limit: 2, ttl: 60_000 } })
  throttled() {
    return { ok: true };
  }
}

describe('System Architecture & Cross-Cutting Contracts (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    app = await createTestApp({
      swagger: true,
      extraMetadata: {
        controllers: [ContractProbeController],
      },
      customize: (builder) =>
        builder.overrideProvider(PrismaService).useValue({
          isHealthy: vi.fn().mockResolvedValue(true),
        }),
    });
  });

  afterEach(async () => {
    await app.close();
  });

  it('sets Helmet security headers and CORS headers on HTTP responses', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/health')
      .set('Origin', 'http://localhost:8081')
      .expect(200);

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['access-control-allow-origin']).toBe('*');
  });

  it('serves Swagger OpenAPI JSON contract at /api/docs-json with health routes', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/docs-json')
      .expect(200);

    const body = res.body as {
      info?: { title?: string };
      paths?: Record<string, unknown>;
    };
    expect(body.info?.title).toBe('Nilami API');
    expect(body.paths).toBeDefined();
    expect(body.paths?.['/api/v1/health']).toBeDefined();
    expect(body.paths?.['/api/v1/health/ready']).toBeDefined();
  });

  it('validates and transforms valid DTO payloads via global ValidationPipe (201)', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/contract-probe')
      .send({ title: 'Vintage Watch', amountMinor: 5000 })
      .expect(201);

    expect(res.body).toEqual({
      accepted: true,
      dto: { title: 'Vintage Watch', amountMinor: 5000 },
    });
  });

  it('rejects invalid DTO fields and non-whitelisted properties with 400 error envelope', async () => {
    const invalidRes = await request(app.getHttpServer())
      .post('/api/v1/contract-probe')
      .send({ title: 'ab', amountMinor: 10 })
      .expect(400);

    const invalidBody = invalidRes.body as {
      success: boolean;
      statusCode: number;
      error: string;
      message: string[];
    };
    expect(invalidBody.success).toBe(false);
    expect(invalidBody.statusCode).toBe(400);
    expect(invalidBody.error).toBe('Bad Request');
    expect(Array.isArray(invalidBody.message)).toBe(true);

    const nonWhitelistedRes = await request(app.getHttpServer())
      .post('/api/v1/contract-probe')
      .send({ title: 'Valid Item', amountMinor: 1000, injectedRole: 'admin' })
      .expect(400);

    const nonWhitelistedBody = nonWhitelistedRes.body as { message: string[] };
    expect(nonWhitelistedBody.message.join(' ')).toContain(
      'property injectedRole should not exist',
    );
  });

  it('rejects null on @ValidateIf optional fields and coerces cursor pagination query params', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/contract-probe')
      .send({ title: 'Valid Item', amountMinor: 1000, note: null })
      .expect(400);

    const pagedRes = await request(app.getHttpServer())
      .get('/api/v1/contract-probe/paged?limit=35&cursor=abc-123')
      .expect(200);

    expect(pagedRes.body).toEqual({ limit: 35, cursor: 'abc-123' });
  });

  it('enforces ThrottlerGuard rate limit with 429 Too Many Requests and Retry-After header', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/contract-probe/throttled')
      .expect(200);
    await request(app.getHttpServer())
      .get('/api/v1/contract-probe/throttled')
      .expect(200);

    const blocked = await request(app.getHttpServer())
      .get('/api/v1/contract-probe/throttled')
      .expect(429);

    expect(blocked.headers['retry-after']).toBeDefined();
    expect((blocked.body as { statusCode?: number }).statusCode).toBe(429);
  });

  it('returns standard 404 Not Found error envelope for unknown routes', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/v1/does-not-exist')
      .expect(404);

    expect(res.body).toEqual(
      expect.objectContaining({
        success: false,
        statusCode: 404,
        error: 'Not Found',
        path: '/api/v1/does-not-exist',
      }),
    );
  });
});
