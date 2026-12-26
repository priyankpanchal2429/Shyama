import type { FastifyPluginAsync } from 'fastify';
import {
  adminBusinessSettingsUpdateSchema,
  adminEnquiryUpdateSchema,
  adminEventCreateSchema,
  adminEventUpdateSchema,
  adminGalleryCreateSchema,
  adminGalleryUpdateSchema,
  ENQUIRY_STATUSES,
  objectIdSchema,
  paginationQuerySchema,
  type AdminPermission,
  type ApiResponse,
  type BusinessSettingsDto,
  type EnquiryDto,
  type GalleryItemDto,
  type PopUpEventDto,
} from '@shyama/shared';
import { z } from 'zod';
import type { AdminOperationsService } from '../../services/admin-operations.service';

interface AdminOperationsRoutesOptions {
  adminOperationsService: AdminOperationsService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
  requirePermission: (...permissions: AdminPermission[]) => import('fastify').preHandlerHookHandler;
}

const listEnquiriesQuerySchema = paginationQuerySchema.extend({
  status: z.enum(ENQUIRY_STATUSES).optional(),
});

export const adminEventsRoutes: FastifyPluginAsync<AdminOperationsRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminOperationsService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('events:read')] },
    async (_request, reply) => {
      const items = await adminOperationsService.listEvents();
      const response: ApiResponse<PopUpEventDto[]> = { success: true, data: items };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/',
    { preHandler: [requirePermission('events:manage')] },
    async (request, reply) => {
      const input = adminEventCreateSchema.parse(request.body);
      const event = await adminOperationsService.createEvent(input);
      const response: ApiResponse<{ event: PopUpEventDto }> = { success: true, data: { event } };
      return reply.status(201).send(response);
    }
  );

  fastify.patch(
    '/:id',
    { preHandler: [requirePermission('events:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const eventId = objectIdSchema.parse(id);
      const input = adminEventUpdateSchema.parse(request.body);
      const event = await adminOperationsService.updateEvent(eventId, input);
      const response: ApiResponse<{ event: PopUpEventDto }> = { success: true, data: { event } };
      return reply.status(200).send(response);
    }
  );
};

export const adminEnquiriesRoutes: FastifyPluginAsync<AdminOperationsRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminOperationsService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('enquiries:read')] },
    async (request, reply) => {
      const query = listEnquiriesQuerySchema.parse(request.query);
      const { items, meta } = await adminOperationsService.listEnquiries(query);
      const response: ApiResponse<EnquiryDto[]> = { success: true, data: items, meta };
      return reply.status(200).send(response);
    }
  );

  fastify.patch(
    '/:id',
    { preHandler: [requirePermission('enquiries:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const enquiryId = objectIdSchema.parse(id);
      const input = adminEnquiryUpdateSchema.parse(request.body);
      const enquiry = await adminOperationsService.updateEnquiry(enquiryId, input);
      const response: ApiResponse<{ enquiry: EnquiryDto }> = {
        success: true,
        data: { enquiry },
      };
      return reply.status(200).send(response);
    }
  );
};

export const adminGalleryRoutes: FastifyPluginAsync<AdminOperationsRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminOperationsService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('gallery:manage')] },
    async (_request, reply) => {
      const items = await adminOperationsService.listGallery();
      const response: ApiResponse<GalleryItemDto[]> = { success: true, data: items };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/',
    { preHandler: [requirePermission('gallery:manage')] },
    async (request, reply) => {
      const input = adminGalleryCreateSchema.parse(request.body);
      const item = await adminOperationsService.createGalleryItem(input);
      const response: ApiResponse<{ item: GalleryItemDto }> = { success: true, data: { item } };
      return reply.status(201).send(response);
    }
  );

  fastify.patch(
    '/:id',
    { preHandler: [requirePermission('gallery:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const itemId = objectIdSchema.parse(id);
      const input = adminGalleryUpdateSchema.parse(request.body);
      const item = await adminOperationsService.updateGalleryItem(itemId, input);
      const response: ApiResponse<{ item: GalleryItemDto }> = { success: true, data: { item } };
      return reply.status(200).send(response);
    }
  );

  fastify.delete(
    '/:id',
    { preHandler: [requirePermission('gallery:manage')] },
    async (request, reply) => {
      const { id } = request.params as { id: string };
      const itemId = objectIdSchema.parse(id);
      await adminOperationsService.deleteGalleryItem(itemId);
      const response: ApiResponse<{ deleted: true }> = { success: true, data: { deleted: true } };
      return reply.status(200).send(response);
    }
  );
};

export const adminSettingsRoutes: FastifyPluginAsync<AdminOperationsRoutesOptions> = async (
  fastify,
  opts
) => {
  const { adminOperationsService, requireAdminAuth, requirePermission } = opts;
  fastify.addHook('preHandler', requireAdminAuth);

  fastify.get(
    '/',
    { preHandler: [requirePermission('settings:read')] },
    async (_request, reply) => {
      const settings = await adminOperationsService.getBusinessSettings();
      const response: ApiResponse<{ settings: BusinessSettingsDto }> = {
        success: true,
        data: { settings },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.put(
    '/',
    { preHandler: [requirePermission('settings:manage')] },
    async (request, reply) => {
      const input = adminBusinessSettingsUpdateSchema.parse(request.body);
      const settings = await adminOperationsService.updateBusinessSettings(
        input,
        request.adminAuth!.id
      );
      const response: ApiResponse<{ settings: BusinessSettingsDto }> = {
        success: true,
        data: { settings },
      };
      return reply.status(200).send(response);
    }
  );
};
