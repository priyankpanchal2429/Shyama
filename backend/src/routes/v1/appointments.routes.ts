import type { FastifyPluginAsync } from 'fastify';
import {
  appointmentCreateSchema,
  objectIdSchema,
  paginationQuerySchema,
  type ApiResponse,
  type CustomerAppointmentDto,
} from '@shyama/shared';
import type { AppointmentService } from '../../services/appointment.service';

interface AppointmentsRoutesOptions {
  appointmentService: AppointmentService;
  requireCustomerAuth: import('fastify').preHandlerHookHandler;
}

export const appointmentsRoutes: FastifyPluginAsync<AppointmentsRoutesOptions> = async (
  fastify,
  opts
) => {
  const { appointmentService, requireCustomerAuth } = opts;

  fastify.addHook('preHandler', requireCustomerAuth);

  fastify.post('/', async (request, reply) => {
    const input = appointmentCreateSchema.parse(request.body);
    const appointment = await appointmentService.createBookingRequest(
      request.customerAuth!.id,
      input
    );
    const response: ApiResponse<{ appointment: CustomerAppointmentDto }> = {
      success: true,
      data: { appointment },
    };
    return reply.status(201).send(response);
  });

  fastify.get('/me', async (request, reply) => {
    const query = paginationQuerySchema.parse(request.query);
    const { items, meta } = await appointmentService.listCustomerAppointments(
      request.customerAuth!.id,
      query
    );
    const response: ApiResponse<CustomerAppointmentDto[]> = {
      success: true,
      data: items,
      meta,
    };
    return reply.status(200).send(response);
  });

  fastify.patch('/:id/cancel', async (request, reply) => {
    const { id } = request.params as { id: string };
    const appointmentId = objectIdSchema.parse(id);
    const appointment = await appointmentService.cancelCustomerAppointment(
      request.customerAuth!.id,
      appointmentId
    );
    const response: ApiResponse<{ appointment: CustomerAppointmentDto }> = {
      success: true,
      data: { appointment },
    };
    return reply.status(200).send(response);
  });
};
