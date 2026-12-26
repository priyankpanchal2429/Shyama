import type { FastifyPluginAsync } from 'fastify';
import {
  objectIdSchema,
  wishlistCreateSchema,
  type ApiResponse,
  type WishlistItemDto,
} from '@shyama/shared';
import type { WishlistService } from '../../services/wishlist.service';

interface WishlistRoutesOptions {
  wishlistService: WishlistService;
  requireCustomerAuth: import('fastify').preHandlerHookHandler;
}

export const wishlistRoutes: FastifyPluginAsync<WishlistRoutesOptions> = async (
  fastify,
  opts
) => {
  const { wishlistService, requireCustomerAuth } = opts;

  fastify.addHook('preHandler', requireCustomerAuth);

  fastify.get('/', async (request, reply) => {
    const items = await wishlistService.listWishlist(request.customerAuth!.id);
    const response: ApiResponse<WishlistItemDto[]> = {
      success: true,
      data: items,
    };
    return reply.status(200).send(response);
  });

  fastify.post('/', async (request, reply) => {
    const input = wishlistCreateSchema.parse(request.body);
    const item = await wishlistService.addItem(request.customerAuth!.id, input.productId);
    const response: ApiResponse<{ item: WishlistItemDto }> = {
      success: true,
      data: { item },
    };
    return reply.status(201).send(response);
  });

  fastify.delete('/:productId', async (request, reply) => {
    const { productId } = request.params as { productId: string };
    const parsedProductId = objectIdSchema.parse(productId);
    await wishlistService.removeItem(request.customerAuth!.id, parsedProductId);
    const response: ApiResponse<{ removed: true }> = {
      success: true,
      data: { removed: true },
    };
    return reply.status(200).send(response);
  });
};
