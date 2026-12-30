import { plainToInstance } from 'class-transformer';
import { validateSync } from 'class-validator';
import { CursorPaginationQueryDto } from './cursor-pagination.dto.js';

describe('CursorPaginationQueryDto', () => {
  it('applies default limit = 20 when query is empty', () => {
    const dto = plainToInstance(CursorPaginationQueryDto, {});
    const errors = validateSync(dto);

    expect(errors).toHaveLength(0);
    expect(dto.limit).toBe(20);
    expect(dto.cursor).toBeUndefined();
  });

  it('transforms valid string limit and cursor', () => {
    const dto = plainToInstance(CursorPaginationQueryDto, {
      cursor: '0193d4a0-8f3c-7000-8000-000000000001',
      limit: '50',
    });
    const errors = validateSync(dto);

    expect(errors).toHaveLength(0);
    expect(dto.limit).toBe(50);
    expect(dto.cursor).toBe('0193d4a0-8f3c-7000-8000-000000000001');
  });

  it('rejects null cursor (@ValidateIf null-safety)', () => {
    const dto = plainToInstance(CursorPaginationQueryDto, {
      cursor: null,
    });
    const errors = validateSync(dto);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0]?.property).toBe('cursor');
  });

  it('rejects limit < 1 or limit > 100', () => {
    const tooSmall = plainToInstance(CursorPaginationQueryDto, { limit: '0' });
    const tooLarge = plainToInstance(CursorPaginationQueryDto, {
      limit: '101',
    });

    expect(validateSync(tooSmall).length).toBeGreaterThan(0);
    expect(validateSync(tooLarge).length).toBeGreaterThan(0);
  });
});
