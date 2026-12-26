import type { FastifyPluginAsync } from 'fastify';
import {
  adminAppointmentActionSchema,
  adminAvailabilityUpdateSchema,
  APPOINTMENT_STATUSES,
  objectIdSchema,
  paginationQuerySchema,
  type AdminAppointmentRowDto,
  type AdminPermission,
  type ApiResponse,
  type AvailabilityRuleDto,
} from '@shyama/shared';
import { z } from 'zod';
import type { AdminAppointmentService } from '../../services/admin-appointment.service';

interface AdminAppointmentsRoutesOptions {
  adminAppointmentService: AdminAppointmentService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  requirePermission: (...permissions: AdminPermission[]) => import('fastify').preHandlerHookHandler;
}

const listAppointmentsQuerySchema = paginationQuerySchema.extend({
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const adminAppointmentsRoutes: FastifyPluginAsync<AdminAppointmentsRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminAppointmentService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('appointments:read')] },
    async (request, reply) => {
      const query = listAppointmentsQuerySchema.parse(request.query);
      const { items, meta } = await adminAppointmentService.listAppointments(query);
      const response: ApiResponse<AdminAppointmentRowDto[]> = {
        success: true,
        data: items,
        meta,
      };
      return reply.status(200).send(response);
    }
  );

  fastify.patch(
    '/:id/status',
    { preHandler: [requirePermission('appointments:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const appointmentId = objectIdSchema.parse(id);
      const input = adminAppointmentActionSchema.parse(request.body);
      const appointment = await adminAppointmentService.updateAppointmentStatus(
        appointmentId,
        input
      );
      const response: ApiResponse<{ appointment: AdminAppointmentRowDto }> = {
        success: true,
        data: { appointment },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.get(
    '/availability',
    { preHandler: [requirePermission('appointments:read')] },
    async (_request, reply) => {
      const availability = await adminAppointmentService.getAvailabilityRules();
      const response: ApiResponse<{ availability: AvailabilityRuleDto }> = {
        success: true,
        data: { availability },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.put(
    '/availability',
    { preHandler: [requirePermission('settings:manage')] },
    async (request, reply) => {
      const input = adminAvailabilityUpdateSchema.parse(request.body);
      const availability = await adminAppointmentService.updateAvailabilityRules(input);
      const response: ApiResponse<{ availability: AvailabilityRuleDto }> = {
        success: true,
        data: { availability },
      };
      return reply.status(200).send(response);
    }
  );
};
