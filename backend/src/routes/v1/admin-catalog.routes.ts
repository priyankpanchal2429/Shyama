import type { FastifyPluginAsync } from 'fastify';
import {
  adminCategoryCreateSchema,
  adminCategoryUpdateSchema,
  adminProductCreateSchema,
  adminProductUpdateSchema,
  objectIdSchema,
  paginationQuerySchema,
  type AdminPermission,
  type ApiResponse,
  type CategoryDto,
  type ProductDto,
} from '@shyama/shared';
import { z } from 'zod';
import type { AdminCatalogService } from '../../services/admin-catalog.service';

interface AdminCatalogRoutesOptions {
  adminCatalogService: AdminCatalogService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  requirePermission: (...permissions: AdminPermission[]) => import('fastify').preHandlerHookHandler;
}

const adminProductsQuerySchema = paginationQuerySchema.extend({
  includeArchived: z.coerce.boolean().optional(),
});

export const adminCategoriesRoutes: FastifyPluginAsync<AdminCatalogRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminCatalogService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('products:read')] },
    async (_request, reply) => {
      const items = await adminCatalogService.listCategories();
      const response: ApiResponse<CategoryDto[]> = { success: true, data: items };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/',
    { preHandler: [requirePermission('categories:manage')] },
    async (request, reply) => {
      const input = adminCategoryCreateSchema.parse(request.body);
      const category = await adminCatalogService.createCategory(input);
      const response: ApiResponse<{ category: CategoryDto }> = {
        success: true,
        data: { category },
      };
      return reply.status(201).send(response);
    }
  );

  fastify.patch(
    '/:id',
    { preHandler: [requirePermission('categories:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const categoryId = objectIdSchema.parse(id);
      const input = adminCategoryUpdateSchema.parse(request.body);
      const category = await adminCatalogService.updateCategory(categoryId, input);
      const response: ApiResponse<{ category: CategoryDto }> = {
        success: true,
        data: { category },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.delete(
    '/:id',
    { preHandler: [requirePermission('categories:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const categoryId = objectIdSchema.parse(id);
      await adminCatalogService.deleteCategory(categoryId);
      const response: ApiResponse<{ deleted: true }> = {
        success: true,
        data: { deleted: true },
      };
      return reply.status(200).send(response);
    }
  );
};

export const adminProductsRoutes: FastifyPluginAsync<AdminCatalogRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminCatalogService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('products:read')] },
    async (request, reply) => {
      const query = adminProductsQuerySchema.parse(request.query);
      const { items, meta } = await adminCatalogService.listProducts(query);
      const response: ApiResponse<ProductDto[]> = { success: true, data: items, meta };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/',
    { preHandler: [requirePermission('products:manage')] },
    async (request, reply) => {
      const input = adminProductCreateSchema.parse(request.body);
      const product = await adminCatalogService.createProduct(input);
      const response: ApiResponse<{ product: ProductDto }> = {
        success: true,
        data: { product },
      };
      return reply.status(201).send(response);
    }
  );

  fastify.patch(
    '/:id',
    { preHandler: [requirePermission('products:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const productId = objectIdSchema.parse(id);
      const input = adminProductUpdateSchema.parse(request.body);
      const product = await adminCatalogService.updateProduct(productId, input);
      const response: ApiResponse<{ product: ProductDto }> = {
        success: true,
        data: { product },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.patch(
    '/:id/archive',
    { preHandler: [requirePermission('products:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const productId = objectIdSchema.parse(id);
      const product = await adminCatalogService.setArchivedStatus(productId, true);
      const response: ApiResponse<{ product: ProductDto }> = {
        success: true,
        data: { product },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.patch(
    '/:id/restore',
    { preHandler: [requirePermission('products:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const productId = objectIdSchema.parse(id);
      const product = await adminCatalogService.setArchivedStatus(productId, false);
      const response: ApiResponse<{ product: ProductDto }> = {
        success: true,
        data: { product },
      };
      return reply.status(200).send(response);
    }
  );
};
