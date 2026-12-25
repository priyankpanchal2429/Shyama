import type { ApiErrorDetail, ErrorCode } from '@shyama/shared';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ErrorCode;
  public readonly details?: ApiErrorDetail[];

  constructor(params: {
    statusCode: number;
    code: ErrorCode;
    message: string;
    details?: ApiErrorDetail[];
  }) {
    super(params.message);
    this.name = 'AppError';
    this.statusCode = params.statusCode;
    this.code = params.code;
    this.details = params.details;
  }

  static badRequest(message: string, details?: ApiErrorDetail[]): AppError {
    return new AppError({ statusCode: 400, code: 'VALIDATION_ERROR', message, details });
  }

  static unauthorized(message = 'Authentication required'): AppError {
    return new AppError({ statusCode: 401, code: 'UNAUTHORIZED', message });
  }

  static forbidden(message = 'You do not have permission to perform this action'): AppError {
    return new AppError({ statusCode: 403, code: 'FORBIDDEN', message });
  }

  static notFound(message = 'Requested resource was not found'): AppError {
    return new AppError({ statusCode: 404, code: 'NOT_FOUND', message });
  }

  static conflict(message: string, code: ErrorCode = 'CONFLICT'): AppError {
    return new AppError({ statusCode: 409, code, message });
  }
}
