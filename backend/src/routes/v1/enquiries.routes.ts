import type { FastifyPluginAsync } from 'fastify';
import {
  enquiryCreateSchema,
  paginationQuerySchema,
  type ApiResponse,
  type EnquiryDto,
} from '@shyama/shared';
import type { EnquiryService } from '../../services/enquiry.service';

interface EnquiriesRoutesOptions {
  enquiryService: EnquiryService;
  optionalCustomerAuth: import('fastify').preHandlerHookHandler;
  requireCustomerAuth: import('fastify').preHandlerHookHandler;
}

export const enquiriesRoutes: FastifyPluginAsync<EnquiriesRoutesOptions> = async (
  fastify,
  opts
) => {
  const { enquiryService, optionalCustomerAuth, requireCustomerAuth } = opts;

  fastify.post(
    '/',
    {
      preHandler: [optionalCustomerAuth],
      config: { rateLimit: { max: 30, timeWindow: 5 * 60 * 1000 } },
    },
    async (request, reply) => {
      const input = enquiryCreateSchema.parse(request.body);
      const result = await enquiryService.createEnquiry(input, request.customerAuth?.id);
      const response: ApiResponse<{ enquiry: EnquiryDto; whatsappUrl: string }> = {
        success: true,
        data: result,
      };
      return reply.status(201).send(response);
    }
  );

  fastify.get(
    '/me',
    { preHandler: [requireCustomerAuth] },
    async (request, reply) => {
      const query = paginationQuerySchema.parse(request.query);
      const { items, meta } = await enquiryService.listCustomerEnquiries(
        request.customerAuth!.id,
        query
      );
      const response: ApiResponse<EnquiryDto[]> = {
        success: true,
        data: items,
        meta,
      };
      return reply.status(200).send(response);
    }
  );
};
