import type { FastifyPluginAsync } from 'fastify';
import {
  availabilitySlotsQuerySchema,
  type ApiResponse,
  type AvailableTimeSlotDto,
} from '@shyama/shared';
import type { AvailabilityService } from '../../services/availability.service';

interface AvailabilityRoutesOptions {
  availabilityService: AvailabilityService;
}

export const availabilityRoutes: FastifyPluginAsync<AvailabilityRoutesOptions> = async (
  fastify,
  opts
) => {
  fastify.get('/slots', async (request, reply) => {
    const query = availabilitySlotsQuerySchema.parse(request.query);
    const slots = await opts.availabilityService.getAvailableSlots(query);
    const response: ApiResponse<AvailableTimeSlotDto[]> = {
      success: true,
      data: slots,
    };
    return reply.status(200).send(response);
  });
};
