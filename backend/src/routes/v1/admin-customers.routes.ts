import type { FastifyPluginAsync } from 'fastify';
import {
  adminCustomerStatusSchema,
  objectIdSchema,
  paginationQuerySchema,
  type AdminCustomerDetailDto,
  type AdminPermission,
  type ApiResponse,
  type UserDto,
} from '@shyama/shared';
import type { AdminCustomerService } from '../../services/admin-customer.service';

interface AdminCustomersRoutesOptions {
  adminCustomerService: AdminCustomerService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  requirePermission: (...permissions: AdminPermission[]) => import('fastify').preHandlerHookHandler;
}

export const adminCustomersRoutes: FastifyPluginAsync<AdminCustomersRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminCustomerService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('customers:read')] },
    async (request, reply) => {
      const query = paginationQuerySchema.parse(request.query);
      const { items, meta } = await adminCustomerService.listCustomers(query);
      const response: ApiResponse<UserDto[]> = { success: true, data: items, meta };
      return reply.status(200).send(response);
    }
  );

  fastify.get(
    '/:id',
    { preHandler: [requirePermission('customers:read')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const customerId = objectIdSchema.parse(id);
      const detail = await adminCustomerService.getCustomerDetail(customerId);
      const response: ApiResponse<AdminCustomerDetailDto> = { success: true, data: detail };
      return reply.status(200).send(response);
    }
  );

  fastify.patch(
    '/:id/status',
    { preHandler: [requirePermission('customers:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const customerId = objectIdSchema.parse(id);
      const input = adminCustomerStatusSchema.parse(request.body);
      const user = await adminCustomerService.setCustomerStatus(customerId, input.isActive);
      const response: ApiResponse<{ user: UserDto }> = { success: true, data: { user } };
      return reply.status(200).send(response);
    }
  );
};
