import type { FastifyPluginAsync } from 'fastify';
import type { ApiResponse, PublicBusinessSettingsDto } from '@shyama/shared';
import type { SettingsService } from '../../services/settings.service';

interface SettingsRoutesOptions {
  settingsService: SettingsService;
}

export const settingsRoutes: FastifyPluginAsync<SettingsRoutesOptions> = async (
  fastify,
  opts
) => {
  fastify.get('/public', async (_request, reply) => {
    const settings = await opts.settingsService.getPublicSettings();
    const response: ApiResponse<{ settings: PublicBusinessSettingsDto }> = {
      success: true,
      data: { settings },
    };
    return reply.status(200).send(response);
  });
};
