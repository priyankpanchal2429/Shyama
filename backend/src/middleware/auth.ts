import type { FastifyRequest, preHandlerHookHandler } from 'fastify';
import { AdminModel, UserModel } from '@shyama/database';
import type { AdminPermission, AdminRole } from '@shyama/shared';
import type { AppEnv } from '../config/env';
import { AppError } from '../errors/app-error';
import type { TokenService } from '../services/token.service';

export interface CustomerAuthContext {
  id: string;
  phoneNumber: string;
}

export interface AdminAuthContext {
  id: string;
  userId: string;
  email?: string;
  role: AdminRole;
  permissions: AdminPermission[];
}

declare module 'fastify' {
  interface FastifyRequest {
    customerAuth?: CustomerAuthContext;
    adminAuth?: AdminAuthContext;
  }
}

export function createAuthMiddleware(env: AppEnv, tokenService: TokenService) {
  const requireCustomerAuth: preHandlerHookHandler = async (request: FastifyRequest) => {
    const rawToken = request.cookies[env.CUSTOMER_SESSION_COOKIE_NAME];
    const verified = await tokenService.verifySessionToken(rawToken, 'customer');

    const user = await UserModel.findById(verified.sub).lean();
    if (!user) {
      throw AppError.unauthorized('Customer account no longer exists');
    }
    if (!user.isActive) {
      throw new AppError({
        statusCode: 403,
        code: 'ACCOUNT_DISABLED',
        message: 'This customer account is disabled',
      });
    }
    if (!user.isPhoneVerified) {
      throw AppError.forbidden('Verified phone number required');
    }

    request.customerAuth = {
      id: user._id.toString(),
      phoneNumber: user.phoneNumber,
    };
  };

  const requireAdminAuth: preHandlerHookHandler = async (request: FastifyRequest) => {
    const rawToken = request.cookies[env.ADMIN_SESSION_COOKIE_NAME];
    const verified = await tokenService.verifySessionToken(rawToken, 'admin');

    const admin = await AdminModel.findById(verified.sub).lean();
    if (!admin) {
      throw AppError.unauthorized('Administrator account no longer exists');
    }
    if (!admin.isActive) {
      throw new AppError({
        statusCode: 403,
        code: 'ACCOUNT_DISABLED',
        message: 'This administrator account is disabled',
      });
    }

    request.adminAuth = {
      id: admin._id.toString(),
      userId: admin.userId,
      ...(admin.email ? { email: admin.email } : {}),
      role: admin.role,
      permissions: [...admin.permissions],
    };
  };

  const requirePermission = (...required: AdminPermission[]): preHandlerHookHandler => {
    return async (request: FastifyRequest) => {
      if (!request.adminAuth) {
        throw AppError.unauthorized('Administrator authentication required');
      }
      if (request.adminAuth.role === 'Owner') {
        return;
      }
      const allowed = required.every((perm) => request.adminAuth!.permissions.includes(perm));
      if (!allowed) {
        throw AppError.forbidden('Missing required permission for this operation');
      }
    };
  };

  const optionalCustomerAuth: preHandlerHookHandler = async (request: FastifyRequest) => {
    const rawToken = request.cookies[env.CUSTOMER_SESSION_COOKIE_NAME];
    if (!rawToken) return;
    try {
      const verified = await tokenService.verifySessionToken(rawToken, 'customer');
      const user = await UserModel.findById(verified.sub).lean();
      if (user && user.isActive && user.isPhoneVerified) {
        request.customerAuth = {
          id: user._id.toString(),
          phoneNumber: user.phoneNumber,
        };
      }
    } catch {
      // Guest browse/enquiry still succeeds when optional cookie is invalid or expired
    }
  };

  return {
    requireCustomerAuth,
    optionalCustomerAuth,
    requireAdminAuth,
    requirePermission,
  };
}
