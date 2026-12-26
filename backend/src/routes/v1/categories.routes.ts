import type { FastifyPluginAsync } from 'fastify';
import type { ApiResponse, CategoryDto } from '@shyama/shared';
import type { PublicCatalogService } from '../../services/public-catalog.service';

interface CategoriesRoutesOptions {
  publicCatalogService: PublicCatalogService;
}

export const categoriesRoutes: FastifyPluginAsync<CategoriesRoutesOptions> = async (
  fastify,
  opts
) => {
  fastify.get('/', async (_request, reply) => {
    const categories = await opts.publicCatalogService.listCategories();
    const response: ApiResponse<CategoryDto[]> = {
      success: true,
      data: categories,
    };
    return reply.status(200).send(response);
  });
};
