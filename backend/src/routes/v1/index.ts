import type { FastifyPluginAsync } from 'fastify';
import { healthRoutes } from './health';

export const v1Routes: FastifyPluginAsync = async (fastify) => {
  await fastify.register(healthRoutes, { prefix: '/health' });
};
