import type { FastifyPluginAsync } from 'fastify';
import {
  publicGalleryQuerySchema,
  type ApiResponse,
  type GalleryItemDto,
} from '@shyama/shared';
import type { PublicStudioService } from '../../services/public-studio.service';

interface GalleryRoutesOptions {
  publicStudioService: PublicStudioService;
}

export const galleryRoutes: FastifyPluginAsync<GalleryRoutesOptions> = async (fastify, opts) => {
  fastify.get('/', async (request, reply) => {
    const query = publicGalleryQuerySchema.parse(request.query);
    const { items, meta } = await opts.publicStudioService.listGallery(query);
    const response: ApiResponse<GalleryItemDto[]> = {
      success: true,
      data: items,
      meta,
    };
    return reply.status(200).send(response);
  });
};
