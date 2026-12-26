import type { FastifyPluginAsync } from 'fastify';
import {
  adminNailPortfolioCreateSchema,
  adminNailPortfolioUpdateSchema,
  adminNailServiceCreateSchema,
  adminNailServiceUpdateSchema,
  objectIdSchema,
  type AdminPermission,
  type ApiResponse,
  type NailPortfolioItemDto,
  type NailServiceDto,
} from '@shyama/shared';
import type { AdminStudioService } from '../../services/admin-studio.service';

interface AdminStudioRoutesOptions {
  adminStudioService: AdminStudioService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  requirePermission: (...permissions: AdminPermission[]) => import('fastify').preHandlerHookHandler;
}

export const adminNailServicesRoutes: FastifyPluginAsync<AdminStudioRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminStudioService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('services:read')] },
    async (_request, reply) => {
      const items = await adminStudioService.listNailServices();
      const response: ApiResponse<NailServiceDto[]> = { success: true, data: items };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/',
    { preHandler: [requirePermission('services:manage')] },
    async (request, reply) => {
      const input = adminNailServiceCreateSchema.parse(request.body);
      const service = await adminStudioService.createNailService(input);
      const response: ApiResponse<{ service: NailServiceDto }> = {
        success: true,
        data: { service },
      };
      return reply.status(201).send(response);
    }
  );

  fastify.patch(
    '/:id',
    { preHandler: [requirePermission('services:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const serviceId = objectIdSchema.parse(id);
      const input = adminNailServiceUpdateSchema.parse(request.body);
      const service = await adminStudioService.updateNailService(serviceId, input);
      const response: ApiResponse<{ service: NailServiceDto }> = {
        success: true,
        data: { service },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.delete(
    '/:id',
    { preHandler: [requirePermission('services:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const serviceId = objectIdSchema.parse(id);
      await adminStudioService.deleteNailService(serviceId);
      const response: ApiResponse<{ deleted: true }> = { success: true, data: { deleted: true } };
      return reply.status(200).send(response);
    }
  );
};

export const adminNailPortfolioRoutes: FastifyPluginAsync<AdminStudioRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminStudioService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('services:read')] },
    async (_request, reply) => {
      const items = await adminStudioService.listNailPortfolio();
      const response: ApiResponse<NailPortfolioItemDto[]> = { success: true, data: items };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/',
    { preHandler: [requirePermission('portfolio:manage')] },
    async (request, reply) => {
      const input = adminNailPortfolioCreateSchema.parse(request.body);
      const item = await adminStudioService.createNailPortfolioItem(input);
      const response: ApiResponse<{ item: NailPortfolioItemDto }> = {
        success: true,
        data: { item },
      };
      return reply.status(201).send(response);
    }
  );

  fastify.patch(
    '/:id',
    { preHandler: [requirePermission('portfolio:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const itemId = objectIdSchema.parse(id);
      const input = adminNailPortfolioUpdateSchema.parse(request.body);
      const item = await adminStudioService.updateNailPortfolioItem(itemId, input);
      const response: ApiResponse<{ item: NailPortfolioItemDto }> = {
        success: true,
        data: { item },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.delete(
    '/:id',
    { preHandler: [requirePermission('portfolio:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const itemId = objectIdSchema.parse(id);
      await adminStudioService.deleteNailPortfolioItem(itemId);
      const response: ApiResponse<{ deleted: true }> = { success: true, data: { deleted: true } };
      return reply.status(200).send(response);
    }
  );
};
