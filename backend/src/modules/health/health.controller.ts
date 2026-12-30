import { Controller, Get } from '@nestjs/common';
import {
  ApiOkResponse,
  ApiOperation,
  ApiServiceUnavailableResponse,
  ApiTags,
} from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiErrorResponseDto } from '../../common/dto/api-error-response.dto.js';
import {
  HealthResponseDto,
  ReadinessResponseDto,
} from './dto/health-response.dto.js';
import { HealthService } from './health.service.js';

@ApiTags('Health')
@SkipThrottle()
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'Check API process liveness and runtime metadata' })
  @ApiOkResponse({ type: HealthResponseDto })
  checkLiveness(): HealthResponseDto {
    return this.healthService.checkLiveness();
  }

  @Get('ready')
  @ApiOperation({
    summary: 'Check whether the API and PostgreSQL database are ready',
  })
  @ApiOkResponse({ type: ReadinessResponseDto })
  @ApiServiceUnavailableResponse({ type: ApiErrorResponseDto })
  checkReadiness(): Promise<ReadinessResponseDto> {
    return this.healthService.checkReadiness();
  }
}
