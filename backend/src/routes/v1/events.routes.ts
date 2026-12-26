import type { FastifyPluginAsync } from 'fastify';
import {
  publicEventsQuerySchema,
  type ApiResponse,
  type PopUpEventDto,
} from '@shyama/shared';
import type { PublicStudioService } from '../../services/public-studio.service';

interface EventsRoutesOptions {
  publicStudioService: PublicStudioService;
}

export const eventsRoutes: FastifyPluginAsync<EventsRoutesOptions> = async (fastify, opts) => {
  fastify.get('/', async (request, reply) => {
    const query = publicEventsQuerySchema.parse(request.query);
    const { items, meta } = await opts.publicStudioService.listEvents(query);
    const response: ApiResponse<PopUpEventDto[]> = {
      success: true,
      data: items,
      meta,
    };
    return reply.status(200).send(response);
  });
};
