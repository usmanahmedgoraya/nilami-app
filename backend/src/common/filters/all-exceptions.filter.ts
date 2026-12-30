import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
} from '@nestjs/common';

interface HttpRequestLike {
  method: string;
  url: string;
  originalUrl?: string;
}

interface HttpResponseLike {
  status(code: number): {
    json(body: unknown): void;
  };
}

@Injectable()
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<HttpResponseLike>();
    const request = ctx.getRequest<HttpRequestLike>();
    const requestPath = request.originalUrl ?? request.url;

    const status =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse =
      exception instanceof HttpException ? exception.getResponse() : null;

    let message: string | string[] = 'Internal server error';
    let errorName = this.formatHttpStatusName(status);

    if (typeof exceptionResponse === 'string') {
      message = exceptionResponse;
    } else if (
      exceptionResponse !== null &&
      typeof exceptionResponse === 'object'
    ) {
      const payload = exceptionResponse as {
        message?: unknown;
        error?: unknown;
      };
      if (typeof payload.message === 'string' || Array.isArray(payload.message)) {
        message = payload.message as string | string[];
      }
      if (typeof payload.error === 'string' && payload.error.length > 0) {
        errorName = payload.error;
      }
    }

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method} ${requestPath} -> ${status}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    response.status(status).json({
      success: false,
      statusCode: status,
      error: errorName,
      message,
      path: requestPath,
      timestamp: new Date().toISOString(),
    });
  }

  private formatHttpStatusName(status: number): string {
    const raw = HttpStatus[status];
    if (!raw) {
      return 'Error';
    }
    return raw
      .toLowerCase()
      .split('_')
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
}
