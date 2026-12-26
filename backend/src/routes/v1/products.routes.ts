import type { FastifyPluginAsync } from 'fastify';
import {
  publicProductsQuerySchema,
  type ApiResponse,
  type PublicProductDto,
} from '@shyama/shared';
import type { PublicCatalogService } from '../../services/public-catalog.service';

interface ProductsRoutesOptions {
  publicCatalogService: PublicCatalogService;
}

export const productsRoutes: FastifyPluginAsync<ProductsRoutesOptions> = async (
  fastify,
  opts
) => {
  fastify.get('/', async (request, reply) => {
    const query = publicProductsQuerySchema.parse(request.query);
    const { items, meta } = await opts.publicCatalogService.listProducts(query);
    const response: ApiResponse<PublicProductDto[]> = {
      success: true,
      data: items,
      meta,
    };
    return reply.status(200).send(response);
  });

  fastify.get('/:slug', async (request, reply) => {
    const { slug } = request.params as { slug: string };
    const product = await opts.publicCatalogService.getProductBySlug(slug);
    const response: ApiResponse<{ product: PublicProductDto }> = {
      success: true,
      data: { product },
    };
    return reply.status(200).send(response);
  });
};
