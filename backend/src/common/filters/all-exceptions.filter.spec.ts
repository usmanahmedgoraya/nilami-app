import {
  ArgumentsHost,
  BadRequestException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;
  let statusMock: ReturnType<typeof vi.fn>;
  let jsonMock: ReturnType<typeof vi.fn>;
  let host: ArgumentsHost;

  beforeEach(() => {
    filter = new AllExceptionsFilter();
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    jsonMock = vi.fn();
    statusMock = vi.fn().mockReturnValue({ json: jsonMock });

    host = {
      switchToHttp: () => ({
        getResponse: () => ({ status: statusMock }),
        getRequest: () => ({ method: 'POST', url: '/api/v1/auctions' }),
      }),
    } as unknown as ArgumentsHost;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('formats HttpException with validation error array (400)', () => {
    const exception = new BadRequestException({
      statusCode: 400,
      error: 'Bad Request',
      message: ['title should not be empty'],
    });

    filter.catch(exception, host);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        statusCode: 400,
        error: 'Bad Request',
        message: ['title should not be empty'],
        path: '/api/v1/auctions',
      }),
    );
  });

  it('formats HttpException constructed with a plain string message (404)', () => {
    const exception = new NotFoundException('Auction not found');

    filter.catch(exception, host);

    expect(statusMock).toHaveBeenCalledWith(404);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        statusCode: 404,
        error: 'Not Found',
        message: 'Auction not found',
        path: '/api/v1/auctions',
      }),
    );
  });

  it('masks unexpected Error details behind generic 500 response and logs stack', () => {
    const errorSpy = vi.spyOn(Logger.prototype, 'error');
    const exception = new Error('Sensitive SQL connection crash');

    filter.catch(exception, host);

    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        statusCode: 500,
        error: 'Internal Server Error',
        message: 'Internal server error',
        path: '/api/v1/auctions',
      }),
    );
    expect(errorSpy).toHaveBeenCalledOnce();
  });

  it('handles non-Error unknown thrown values safely as 500', () => {
    filter.catch('unexpected string throw', host);

    expect(statusMock).toHaveBeenCalledWith(500);
    expect(jsonMock).toHaveBeenCalledWith(
      expect.objectContaining({
        success: false,
        statusCode: 500,
        error: 'Internal Server Error',
        message: 'Internal server error',
      }),
    );
  });
});
