import type { FastifyPluginAsync } from 'fastify';
import type { AppEnv } from '../../config/env';
import { createAuthMiddleware } from '../../middleware/auth';
import { AdminAuthService } from '../../services/admin-auth.service';
import { CustomerAuthService } from '../../services/customer-auth.service';
import { createOtpProvider, OtpService, type OtpDeliveryPayload } from '../../services/otp.service';
import { PasswordService } from '../../services/password.service';
import { SettingsService } from '../../services/settings.service';
import { TokenService } from '../../services/token.service';
import { adminAuthRoutes } from './admin-auth.routes';
import { adminUsersRoutes } from './admin-users.routes';
import { authRoutes } from './auth.routes';
import { healthRoutes } from './health';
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
};
