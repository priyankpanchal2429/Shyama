import type { FastifyPluginAsync } from 'fastify';
import {
  publicNailServicesQuerySchema,
  publicPortfolioQuerySchema,
  type ApiResponse,
  type NailPortfolioItemDto,
  type NailServiceDto,
} from '@shyama/shared';
import type { PublicStudioService } from '../../services/public-studio.service';

interface NailStudioRoutesOptions {
  publicStudioService: PublicStudioService;
}

export const nailServicesRoutes: FastifyPluginAsync<NailStudioRoutesOptions> = async (
  fastify,
  opts
) => {
  fastify.get('/', async (request, reply) => {
    const query = publicNailServicesQuerySchema.parse(request.query);
    const { items, meta } = await opts.publicStudioService.listNailServices(query);
    const response: ApiResponse<NailServiceDto[]> = {
      success: true,
      data: items,
      meta,
    };
    return reply.status(200).send(response);
  });
};

export const nailPortfolioRoutes: FastifyPluginAsync<NailStudioRoutesOptions> = async (
  fastify,
  opts
) => {
  fastify.get('/', async (request, reply) => {
    const query = publicPortfolioQuerySchema.parse(request.query);
    const { items, meta } = await opts.publicStudioService.listNailPortfolio(query);
    const response: ApiResponse<NailPortfolioItemDto[]> = {
      success: true,
      data: items,
      meta,
    };
    return reply.status(200).send(response);
  });
};
