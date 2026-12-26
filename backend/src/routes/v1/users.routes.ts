import type { FastifyPluginAsync } from 'fastify';
import {
  customerChangePasswordSchema,
  customerProfileUpdateSchema,
  type ApiResponse,
  type UserDto,
} from '@shyama/shared';
import type { CustomerAuthService } from '../../services/customer-auth.service';

interface UsersRoutesOptions {
  customerAuthService: CustomerAuthService;
  requireCustomerAuth: import('fastify').preHandlerHookHandler;
}

export const usersRoutes: FastifyPluginAsync<UsersRoutesOptions> = async (fastify, opts) => {
  const { customerAuthService, requireCustomerAuth } = opts;

  fastify.addHook('preHandler', requireCustomerAuth);

  fastify.get('/me', async (request, reply) => {
    const user = await customerAuthService.getCustomerById(request.customerAuth!.id);
    const response: ApiResponse<{ user: UserDto }> = {
      success: true,
      data: { user },
    };
    return reply.status(200).send(response);
  });

  fastify.patch('/me', async (request, reply) => {
    const input = customerProfileUpdateSchema.parse(request.body);
    const user = await customerAuthService.updateProfile(request.customerAuth!.id, input);
    const response: ApiResponse<{ user: UserDto }> = {
      success: true,
      data: { user },
    };
    return reply.status(200).send(response);
  });

  fastify.patch('/me/password', async (request, reply) => {
    const input = customerChangePasswordSchema.parse(request.body);
    await customerAuthService.changePassword(request.customerAuth!.id, input);
    const response: ApiResponse<{ message: string }> = {
      success: true,
      data: { message: 'Password updated successfully' },
    };
    return reply.status(200).send(response);
  });
};
