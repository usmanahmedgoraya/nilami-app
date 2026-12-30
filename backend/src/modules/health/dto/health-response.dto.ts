import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok' })
  status: 'ok';

  @ApiProperty({ example: 'development' })
  environment: string;

  @ApiProperty({ example: 42, description: 'Process uptime in seconds' })
  uptime: number;

  @ApiProperty({ example: '2026-12-17T08:50:00.000Z' })
  timestamp: string;
}

export class ReadinessResponseDto {
  @ApiProperty({ example: 'ready' })
  status: 'ready';

  @ApiProperty({ example: 'up' })
  database: 'up';

  @ApiProperty({ example: '2026-12-17T08:50:00.000Z' })
  timestamp: string;
}
