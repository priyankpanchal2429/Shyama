import type { FastifyPluginAsync } from 'fastify';
import type { AppEnv } from '../../config/env';
import { createAuthMiddleware } from '../../middleware/auth';
import { AdminAppointmentService } from '../../services/admin-appointment.service';
import { AdminAuthService } from '../../services/admin-auth.service';
import { AdminCatalogService } from '../../services/admin-catalog.service';
import { AdminCustomerService } from '../../services/admin-customer.service';
import { AdminDashboardService } from '../../services/admin-dashboard.service';
import { AdminInventoryService } from '../../services/admin-inventory.service';
import { AdminOperationsService } from '../../services/admin-operations.service';
import { AdminStudioService } from '../../services/admin-studio.service';
import { AppointmentService } from '../../services/appointment.service';
import { AvailabilityService } from '../../services/availability.service';
import { CustomerAuthService } from '../../services/customer-auth.service';
import { EnquiryService } from '../../services/enquiry.service';
import { MediaService } from '../../services/media.service';
import { createOtpProvider, OtpService, type OtpDeliveryPayload } from '../../services/otp.service';
import { PasswordService } from '../../services/password.service';
import { PublicCatalogService } from '../../services/public-catalog.service';
import { PublicStudioService } from '../../services/public-studio.service';
import { SettingsService } from '../../services/settings.service';
import { TokenService } from '../../services/token.service';
import { WishlistService } from '../../services/wishlist.service';
import { adminAppointmentsRoutes } from './admin-appointments.routes';
import { adminAuthRoutes } from './admin-auth.routes';
import { adminCategoriesRoutes, adminProductsRoutes } from './admin-catalog.routes';
import { adminCustomersRoutes } from './admin-customers.routes';
import { adminDashboardRoutes } from './admin-dashboard.routes';
import {
  adminInventoryRoutes,
  adminStockMovementsRoutes,
} from './admin-inventory.routes';
import { adminMediaRoutes } from './admin-media.routes';
import {
  adminEnquiriesRoutes,
  adminEventsRoutes,
  adminGalleryRoutes,
  adminSettingsRoutes,
} from './admin-operations.routes';
import { adminNailPortfolioRoutes, adminNailServicesRoutes } from './admin-studio.routes';
import { adminUsersRoutes } from './admin-users.routes';
import { appointmentsRoutes } from './appointments.routes';
import { authRoutes } from './auth.routes';
import { availabilityRoutes } from './availability.routes';
import { categoriesRoutes } from './categories.routes';
import { enquiriesRoutes } from './enquiries.routes';
import { eventsRoutes } from './events.routes';
import { galleryRoutes } from './gallery.routes';
import { healthRoutes } from './health';
import { nailPortfolioRoutes, nailServicesRoutes } from './nail-studio.routes';
import { productsRoutes } from './products.routes';
import { settingsRoutes } from './settings.routes';
import { usersRoutes } from './users.routes';
import { wishlistRoutes } from './wishlist.routes';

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
  const adminDashboardService = new AdminDashboardService();
  const adminCatalogService = new AdminCatalogService();
  const adminStudioService = new AdminStudioService();
  const adminCustomerService = new AdminCustomerService();
  const adminInventoryService = new AdminInventoryService(settingsService);
  const adminAppointmentService = new AdminAppointmentService();
  const adminOperationsService = new AdminOperationsService();
  const mediaService = new MediaService(env);

  const publicCatalogService = new PublicCatalogService();
  const publicStudioService = new PublicStudioService();
  const availabilityService = new AvailabilityService();
  const appointmentService = new AppointmentService(availabilityService);
  const enquiryService = new EnquiryService(settingsService);
  const wishlistService = new WishlistService(publicCatalogService);

  const {
    requireCustomerAuth,
    optionalCustomerAuth,
    requireAdminAuth,
    requirePermission,
  } = createAuthMiddleware(env, tokenService);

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
  await fastify.register(adminDashboardRoutes, {
    prefix: '/admin/dashboard',
    adminDashboardService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminCategoriesRoutes, {
    prefix: '/admin/categories',
    adminCatalogService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminProductsRoutes, {
    prefix: '/admin/products',
    adminCatalogService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminInventoryRoutes, {
    prefix: '/admin/inventory',
    adminInventoryService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminStockMovementsRoutes, {
    prefix: '/admin/stock-movements',
    adminInventoryService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminAppointmentsRoutes, {
    prefix: '/admin/appointments',
    adminAppointmentService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminNailServicesRoutes, {
    prefix: '/admin/nail-services',
    adminStudioService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminNailPortfolioRoutes, {
    prefix: '/admin/nail-portfolio',
    adminStudioService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminCustomersRoutes, {
    prefix: '/admin/customers',
    adminCustomerService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminEventsRoutes, {
    prefix: '/admin/events',
    adminOperationsService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminEnquiriesRoutes, {
    prefix: '/admin/enquiries',
    adminOperationsService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminGalleryRoutes, {
    prefix: '/admin/gallery',
    adminOperationsService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminSettingsRoutes, {
    prefix: '/admin/settings',
    adminOperationsService,
    requireAdminAuth,
    requirePermission,
  });
  await fastify.register(adminMediaRoutes, {
    prefix: '/admin/media',
    mediaService,
    requireAdminAuth,
  });

  // Public browsing endpoints (accessible without login)
  await fastify.register(categoriesRoutes, { prefix: '/categories', publicCatalogService });
  await fastify.register(productsRoutes, { prefix: '/products', publicCatalogService });
  await fastify.register(nailServicesRoutes, { prefix: '/nail-services', publicStudioService });
  await fastify.register(nailPortfolioRoutes, { prefix: '/nail-portfolio', publicStudioService });
  await fastify.register(eventsRoutes, { prefix: '/events', publicStudioService });
  await fastify.register(galleryRoutes, { prefix: '/gallery', publicStudioService });
  await fastify.register(settingsRoutes, { prefix: '/settings', settingsService });

  // Customer workflows (slots & guest WhatsApp enquiry + authenticated booking/wishlist)
  await fastify.register(availabilityRoutes, { prefix: '/availability', availabilityService });
  await fastify.register(appointmentsRoutes, {
    prefix: '/appointments',
    appointmentService,
    requireCustomerAuth,
  });
  await fastify.register(enquiriesRoutes, {
    prefix: '/enquiries',
    enquiryService,
    optionalCustomerAuth,
    requireCustomerAuth,
  });
  await fastify.register(wishlistRoutes, {
    prefix: '/wishlist',
    wishlistService,
    requireCustomerAuth,
  });
};
