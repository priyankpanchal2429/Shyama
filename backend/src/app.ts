import Fastify, { type FastifyInstance } from 'fastify';
import cookie from '@fastify/cookie';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import { API_V1_PREFIX } from '@shyama/shared';
import type { AppEnv } from './config/env';
import { AppError } from './errors/app-error';
import { globalErrorHandler } from './errors/error-handler';
import { v1Routes } from './routes/v1';
import type { OtpDeliveryPayload } from './services/otp.service';

export interface BuildAppOptions {
  onDevOtpDispatched?: (payload: OtpDeliveryPayload) => void;
  adminLoginRateLimitMax?: number;
}

export async function buildApp(
  env: AppEnv,
  options: BuildAppOptions = {}
): Promise<FastifyInstance> {
  const app = Fastify({
    trustProxy: true,
    logger: {
      level: env.LOG_LEVEL,
      redact: ['req.headers.authorization', 'req.headers.cookie'],
    },
  });

  await app.register(helmet, {
    contentSecurityPolicy: false,
  });

  await app.register(cors, {
    credentials: true,
    origin: (origin, callback) => {
      // Allow server-to-server BFF proxy calls without Origin header, plus explicit allowlist
      if (!origin || env.allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(
        new AppError({ statusCode: 403, code: 'FORBIDDEN', message: 'CORS origin denied' }),
        false
      );
    },
  });

  await app.register(cookie);

  await app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_WINDOW_MS,
  });

  app.setErrorHandler(globalErrorHandler);

  app.setNotFoundHandler((request, reply) => {
    void reply.status(404).send({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: `Route ${request.method} ${request.url} not found`,
        requestId: request.id,
      },
    });
  });

  await app.register(v1Routes, {
    prefix: API_V1_PREFIX,
    env,
    onDevOtpDispatched: options.onDevOtpDispatched,
    adminLoginRateLimitMax: options.adminLoginRateLimitMax,
  });

  return app;
}
