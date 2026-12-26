import type { FastifyPluginAsync } from 'fastify';
import { getDatabaseHealth } from '@shyama/database';
import type { ApiResponse, HealthStatusDto } from '@shyama/shared';
import type { AppEnv } from '../../config/env';

interface HealthRoutesOptions {
  env: AppEnv;
}

export const healthRoutes: FastifyPluginAsync<HealthRoutesOptions> = async (fastify, opts) => {
  fastify.get('/', async (_request, reply) => {
    const dbState = getDatabaseHealth(opts.env.MONGODB_URI);
    const isDegraded = dbState === 'disconnected';

    const payload: ApiResponse<HealthStatusDto> = {
      success: true,
      data: {
        status: isDegraded ? 'degraded' : 'ok',
        service: 'shyama-backend',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
        database: dbState,
      },
    };
    return reply.status(isDegraded ? 503 : 200).send(payload);
  });
};
