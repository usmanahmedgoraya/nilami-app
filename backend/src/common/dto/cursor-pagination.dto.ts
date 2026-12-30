import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsString, Max, Min, ValidateIf } from 'class-validator';

export class CursorPaginationQueryDto {
  @ApiPropertyOptional({
    description: 'Opaque cursor ID from the previous page',
    example: '0193d4a0-8f3c-7000-8000-000000000001',
  })
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  cursor?: string;

  @ApiPropertyOptional({
    description: 'Maximum number of records to return',
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  @ValidateIf((_, value) => value !== undefined)
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}

export class CursorPaginationMetaDto {
  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({
    example: '0193d4a0-8f3c-7000-8000-000000000020',
    nullable: true,
  })
  nextCursor: string | null;

  @ApiProperty({ example: true })
  hasMore: boolean;
}
