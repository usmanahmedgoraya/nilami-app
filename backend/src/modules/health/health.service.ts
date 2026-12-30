import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service.js';
import {
  HealthResponseDto,
  ReadinessResponseDto,
} from './dto/health-response.dto.js';

@Injectable()
export class HealthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly prismaService: PrismaService,
  ) {}

  checkLiveness(): HealthResponseDto {
    return {
      status: 'ok',
      environment: this.configService.get<string>('app.nodeEnv', 'development'),
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  async checkReadiness(): Promise<ReadinessResponseDto> {
    const dbUp = await this.prismaService.isHealthy();
    if (!dbUp) {
      throw new ServiceUnavailableException('Database is not reachable');
    }

    return {
      status: 'ready',
      database: 'up',
      timestamp: new Date().toISOString(),
    };
  }
}
