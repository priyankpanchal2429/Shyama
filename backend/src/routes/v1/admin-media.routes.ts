import type { FastifyPluginAsync } from 'fastify';
import {
  adminMediaSignatureSchema,
  type ApiResponse,
  type CloudinaryUploadSignatureDto,
} from '@shyama/shared';
import type { MediaService } from '../../services/media.service';

interface AdminMediaRoutesOptions {
  mediaService: MediaService;
  requireAdminAuth: import('fastify').preHandlerHookHandler;
}

export const adminMediaRoutes: FastifyPluginAsync<AdminMediaRoutesOptions> = async (
  fastify,
  opts
) => {
  fastify.addHook('preHandler', opts.requireAdminAuth);

  fastify.post('/signature', async (request, reply) => {
    const input = adminMediaSignatureSchema.parse(request.body);
    const payload = opts.mediaService.createCloudinarySignature(input.folder);
    const response: ApiResponse<{ upload: CloudinaryUploadSignatureDto }> = {
      success: true,
      data: { upload: payload },
    };
    return reply.status(200).send(response);
  });
};
