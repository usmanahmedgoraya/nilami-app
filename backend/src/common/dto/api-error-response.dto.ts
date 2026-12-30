import { ApiProperty } from '@nestjs/swagger';

export class ApiErrorResponseDto {
  @ApiProperty({ example: false })
  success: false;

  @ApiProperty({ example: 400 })
  statusCode: number;

  @ApiProperty({ example: 'Bad Request' })
  error: string;

  @ApiProperty({
    oneOf: [
      { type: 'string', example: 'Invalid request parameters' },
      {
        type: 'array',
        items: { type: 'string' },
        example: ['title must be longer than or equal to 3 characters'],
      },
    ],
  })
  message: string | string[];

  @ApiProperty({ example: '/api/v1/auctions' })
  path: string;

  @ApiProperty({ example: '2026-12-17T08:50:00.000Z' })
  timestamp: string;
}
