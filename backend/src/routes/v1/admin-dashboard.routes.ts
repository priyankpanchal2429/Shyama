import type { FastifyPluginAsync } from 'fastify';
import type { AdminDashboardStatsDto, AdminPermission, ApiResponse } from '@shyama/shared';
import type { AdminDashboardService } from '../../services/admin-dashboard.service';

interface AdminDashboardRoutesOptions {
  adminDashboardService: AdminDashboardService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  requirePermission: (...permissions: AdminPermission[]) => import('fastify').preHandlerHookHandler;
}

export const adminDashboardRoutes: FastifyPluginAsync<AdminDashboardRoutesOptions> = async (
  fastify,
  opts
) => {
  fastify.addHook('preHandler', opts.requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [opts.requirePermission('dashboard:view')] },
    async (_request, reply) => {
      const stats = await opts.adminDashboardService.getDashboardStats();
      const response: ApiResponse<{ stats: AdminDashboardStatsDto }> = {
        success: true,
        data: { stats },
      };
      return reply.status(200).send(response);
    }
  );
};
