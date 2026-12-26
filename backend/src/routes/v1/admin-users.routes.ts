import type { FastifyPluginAsync } from 'fastify';
import {
  adminCreateSchema,
  adminUpdateSchema,
  objectIdSchema,
  paginationQuerySchema,
  type AdminDto,
  type AdminPermission,
  type ApiResponse,
} from '@shyama/shared';
import type { AdminAuthService } from '../../services/admin-auth.service';

interface AdminUsersRoutesOptions {
  adminAuthService: AdminAuthService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  requirePermission: (...permissions: AdminPermission[]) => import('fastify').preHandlerHookHandler;
}

export const adminUsersRoutes: FastifyPluginAsync<AdminUsersRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminAuthService, requireAdminAuth, requirePermission } = opts;

  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('admins:read')] },
    async (request, reply) => {
      const query = paginationQuerySchema.parse(request.query);
      const { items, meta } = await adminAuthService.listAdmins(query);
      const response: ApiResponse<AdminDto[]> = {
        success: true,
        data: items,
        meta,
      };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/',
    { preHandler: [requirePermission('admins:manage')] },
    async (request, reply) => {
      const input = adminCreateSchema.parse(request.body);
      const created = await adminAuthService.createAdmin(input, request.adminAuth!.role);
      const response: ApiResponse<{ admin: AdminDto }> = {
        success: true,
        data: { admin: created },
      };
      return reply.status(201).send(response);
    }
  );

  fastify.patch(
    '/:id',
    { preHandler: [requirePermission('admins:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const parsedId = objectIdSchema.parse(id);
      const input = adminUpdateSchema.parse(request.body);

      const updated = await adminAuthService.updateAdmin(parsedId, input, {
        id: request.adminAuth!.id,
        role: request.adminAuth!.role,
      });

      const response: ApiResponse<{ admin: AdminDto }> = {
        success: true,
        data: { admin: updated },
      };
      return reply.status(200).send(response);
    }
  );
};
