import type { FastifyPluginAsync } from 'fastify';
import type { AppEnv } from '../../config/env';
import { createAuthMiddleware } from '../../middleware/auth';
import { AdminAuthService } from '../../services/admin-auth.service';
import { CustomerAuthService } from '../../services/customer-auth.service';
import { createOtpProvider, OtpService, type OtpDeliveryPayload } from '../../services/otp.service';
import { PasswordService } from '../../services/password.service';
import { PublicCatalogService } from '../../services/public-catalog.service';
import { PublicStudioService } from '../../services/public-studio.service';
import { SettingsService } from '../../services/settings.service';
import { TokenService } from '../../services/token.service';
import { adminAuthRoutes } from './admin-auth.routes';
import { adminUsersRoutes } from './admin-users.routes';
import { authRoutes } from './auth.routes';
import { categoriesRoutes } from './categories.routes';
import { eventsRoutes } from './events.routes';
import { galleryRoutes } from './gallery.routes';
import { healthRoutes } from './health';
import { nailPortfolioRoutes, nailServicesRoutes } from './nail-studio.routes';
import { productsRoutes } from './products.routes';
import { settingsRoutes } from './settings.routes';
import { usersRoutes } from './users.routes';

export interface V1RoutesOptions {
  env: AppEnv;
  onDevOtpDispatched?: (payload: OtpDeliveryPayload) => void;
  adminLoginRateLimitMax?: number;
}

export const v1Routes: FastifyPluginAsync<V1RoutesOptions> = async (fastify, opts) => {
  const { env, onDevOtpDispatched, adminLoginRateLimitMax } = opts;

  const passwordService = new PasswordService();
  const tokenService = new TokenService(env);
  const settingsService = new SettingsService();
  const otpProvider = createOtpProvider(env, {
    logger: fastify.log,
    onDevDispatch: onDevOtpDispatched,
  });
  const otpService = new OtpService(env, passwordService, otpProvider);
  const customerAuthService = new CustomerAuthService(
    passwordService,
    tokenService,
    otpService,
    settingsService
  );
  const adminAuthService = new AdminAuthService(passwordService, tokenService);
  const publicCatalogService = new PublicCatalogService();
  const publicStudioService = new PublicStudioService();
  const { requireCustomerAuth, requireAdminAuth, requirePermission } = createAuthMiddleware(
    env,
    tokenService
  );

  await fastify.register(healthRoutes, { prefix: '/health', env });
  await fastify.register(authRoutes, {
    prefix: '/auth',
    env,
    customerAuthService,
    tokenService,
    requireCustomerAuth,
  });
  await fastify.register(usersRoutes, {
    prefix: '/users',
    customerAuthService,
    requireCustomerAuth,
  });
  await fastify.register(adminAuthRoutes, {
    prefix: '/admin/auth',
    adminAuthService,
    tokenService,
    requireAdminAuth,
    loginRateLimitMax: adminLoginRateLimitMax,
  });
  await fastify.register(adminUsersRoutes, {
    prefix: '/admin/users',
    adminAuthService,
    requireAdminAuth,
    requirePermission,
  });

  // Public browsing endpoints (accessible without login)
  await fastify.register(categoriesRoutes, { prefix: '/categories', publicCatalogService });
  await fastify.register(productsRoutes, { prefix: '/products', publicCatalogService });
  await fastify.register(nailServicesRoutes, { prefix: '/nail-services', publicStudioService });
  await fastify.register(nailPortfolioRoutes, { prefix: '/nail-portfolio', publicStudioService });
  await fastify.register(eventsRoutes, { prefix: '/events', publicStudioService });
  await fastify.register(galleryRoutes, { prefix: '/gallery', publicStudioService });
  await fastify.register(settingsRoutes, { prefix: '/settings', settingsService });
};
