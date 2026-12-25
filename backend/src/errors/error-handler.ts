import type { FastifyError, FastifyReply, FastifyRequest } from 'fastify';
import { ZodError } from 'zod';
import type { ApiErrorResponse } from '@shyama/shared';
import { AppError } from './app-error';

export function globalErrorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply
): void {
  if (error instanceof AppError) {
    const payload: ApiErrorResponse = {
      success: false,
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        requestId: request.id,
      },
    };
    void reply.status(error.statusCode).send(payload);
    return;
  }

  if (error instanceof ZodError) {
    const payload: ApiErrorResponse = {
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: error.issues.map((issue) => ({
          field: issue.path.join('.') || undefined,
          message: issue.message,
        })),
        requestId: request.id,
      },
    };
    void reply.status(400).send(payload);
    return;
  }

  const fastifyErr = error as FastifyError;
  if (fastifyErr.statusCode === 429) {
    const payload: ApiErrorResponse = {
      success: false,
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please try again shortly.',
        requestId: request.id,
      },
    };
    void reply.status(429).send(payload);
    return;
  }

  request.log.error({ err: error, requestId: request.id }, 'Unhandled server error');
  const statusCode =
    typeof fastifyErr.statusCode === 'number' && fastifyErr.statusCode >= 400
      ? fastifyErr.statusCode
      : 500;

  const payload: ApiErrorResponse = {
    success: false,
    error: {
      code: statusCode >= 500 ? 'INTERNAL_ERROR' : 'VALIDATION_ERROR',
      message: statusCode >= 500 ? 'An unexpected server error occurred' : error.message,
      requestId: request.id,
    },
  };
  void reply.status(statusCode).send(payload);
}
