import type { FastifyPluginAsync } from 'fastify';
import { adminLoginSchema, type AdminDto, type ApiResponse } from '@shyama/shared';
import type { AdminAuthService } from '../../services/admin-auth.service';
import type { TokenService } from '../../services/token.service';

interface AdminAuthRoutesOptions {
  adminAuthService: AdminAuthService;
  tokenService: TokenService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  loginRateLimitMax?: number;
}

export const adminAuthRoutes: FastifyPluginAsync<AdminAuthRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminAuthService, tokenService, requireAdminAuth, loginRateLimitMax = 10 } = opts;

  fastify.post(
    '/login',
    {
      config: {
        rateLimit: {
          max: loginRateLimitMax,
          timeWindow: 15 * 60 * 1000,
        },
      },
    },
    async (request, reply) => {
      const input = adminLoginSchema.parse(request.body);
      const session = await adminAuthService.login(input);
      tokenService.setSessionCookie(reply, 'admin', session.token);

      const response: ApiResponse<{ admin: AdminDto }> = {
        success: true,
        data: { admin: session.admin },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.post('/logout', async (_request, reply) => {
    tokenService.clearSessionCookie(reply, 'admin');
    const response: ApiResponse<{ loggedOut: true }> = {
      success: true,
      data: { loggedOut: true },
    };
    return reply.status(200).send(response);
  });

  fastify.get('/me', { preHandler: [requireAdminAuth] }, async (request, reply) => {
    const admin = await adminAuthService.getAdminById(request.adminAuth!.id);
    const response: ApiResponse<{ admin: AdminDto }> = {
      success: true,
      data: { admin },
    };
    return reply.status(200).send(response);
  });
};
