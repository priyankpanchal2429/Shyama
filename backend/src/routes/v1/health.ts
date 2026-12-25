import type { FastifyPluginAsync } from 'fastify';
import type { ApiResponse, HealthStatusDto } from '@shyama/shared';

export const healthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/', async (_request, reply) => {
    const payload: ApiResponse<HealthStatusDto> = {
      success: true,
      data: {
        status: 'ok',
        service: 'shyama-backend',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptimeSeconds: Math.floor(process.uptime()),
      },
    };
    return reply.status(200).send(payload);
  });
};
