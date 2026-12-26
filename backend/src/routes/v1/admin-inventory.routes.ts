import type { FastifyPluginAsync } from 'fastify';
import {
  adminInventoryAdjustSchema,
  adminInventoryAllocateSchema,
  INVENTORY_LOCATION_TYPES,
  objectIdSchema,
  paginationQuerySchema,
  type AdminInventoryRowDto,
  type AdminPermission,
  type AdminStockMovementRowDto,
  type ApiResponse,
} from '@shyama/shared';
import { z } from 'zod';
import type { AdminInventoryService } from '../../services/admin-inventory.service';

interface AdminInventoryRoutesOptions {
  adminInventoryService: AdminInventoryService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  requirePermission: (...permissions: AdminPermission[]) => import('fastify').preHandlerHookHandler;
}

const listInventoryQuerySchema = z.object({
  lowStockOnly: z.coerce.boolean().optional(),
  locationType: z.enum(INVENTORY_LOCATION_TYPES).optional(),
});

const listMovementsQuerySchema = paginationQuerySchema.extend({
  productId: objectIdSchema.optional(),
});

export const adminInventoryRoutes: FastifyPluginAsync<AdminInventoryRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminInventoryService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('inventory:read')] },
    async (request, reply) => {
      const query = listInventoryQuerySchema.parse(request.query);
      const items = await adminInventoryService.listInventory(query);
      const response: ApiResponse<AdminInventoryRowDto[]> = { success: true, data: items };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/adjust',
    { preHandler: [requirePermission('inventory:adjust')] },
    async (request, reply) => {
      const input = adminInventoryAdjustSchema.parse(request.body);
      const canAllowNegative =
        request.adminAuth!.role === 'Owner' ||
        request.adminAuth!.permissions.includes('inventory:allow_negative');

      const row = await adminInventoryService.adjustInventory(input, {
        id: request.adminAuth!.id,
        canAllowNegative,
      });
      const response: ApiResponse<{ inventory: AdminInventoryRowDto }> = {
        success: true,
        data: { inventory: row },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/allocate',
    { preHandler: [requirePermission('inventory:adjust')] },
    async (request, reply) => {
      const input = adminInventoryAllocateSchema.parse(request.body);
      const result = await adminInventoryService.allocateToEvent(input, request.adminAuth!.id);
      const response: ApiResponse<{ studioQuantity: number; eventQuantity: number }> = {
        success: true,
        data: result,
      };
      return reply.status(200).send(response);
    }
  );
};

export const adminStockMovementsRoutes: FastifyPluginAsync<AdminInventoryRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminInventoryService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('inventory:read')] },
    async (request, reply) => {
      const query = listMovementsQuerySchema.parse(request.query);
      const { items, meta } = await adminInventoryService.listStockMovements(query);
      const response: ApiResponse<AdminStockMovementRowDto[]> = {
        success: true,
        data: items,
        meta,
      };
      return reply.status(200).send(response);
    }
  );
};
