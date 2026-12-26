import type { FastifyPluginAsync } from 'fastify';
import {
  customerLoginSchema,
  customerRegisterSchema,
  forgotPasswordResetSchema,
  otpRequestSchema,
  otpVerifySchema,
  type ApiResponse,
  type UserDto,
} from '@shyama/shared';
import type { AppEnv } from '../../config/env';
import type { CustomerAuthService } from '../../services/customer-auth.service';
import type { TokenService } from '../../services/token.service';

interface AuthRoutesOptions {
  env: AppEnv;
  customerAuthService: CustomerAuthService;
  tokenService: TokenService;
  requireCustomerAuth: import('fastify').preHandlerHookHandler;
}

export const authRoutes: FastifyPluginAsync<AuthRoutesOptions> = async (fastify, opts) => {
  const { env, customerAuthService, tokenService, requireCustomerAuth } = opts;

  fastify.post(
    '/register/request-otp',
    {
      config: {
        rateLimit: { max: 10, timeWindow: 5 * 60 * 1000 },
      },
    },
    async (request, reply) => {
      const input = customerRegisterSchema.parse(request.body);
      const result = await customerAuthService.requestRegistrationOtp(input);

      const response: ApiResponse<{
        message: string;
        expiresInSeconds: number;
        devOtp?: string;
      }> = {
        success: true,
        data: {
          message: 'Verification code sent to your phone number',
          expiresInSeconds: result.expiresInSeconds,
          ...(env.NODE_ENV !== 'production' && result.devCode ? { devOtp: result.devCode } : {}),
        },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/register/verify-otp',
    {
      config: {
        rateLimit: { max: 15, timeWindow: 5 * 60 * 1000 },
      },
    },
    async (request, reply) => {
      const input = otpVerifySchema.parse(request.body);
      if (input.purpose !== 'register') {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Purpose must be "register" on registration verification',
            requestId: request.id,
          },
        });
      }

      const session = await customerAuthService.verifyRegistrationOtpAndCreateUser({
        phoneNumber: input.phoneNumber,
        code: input.code,
      });

      tokenService.setSessionCookie(reply, 'customer', session.token);

      const response: ApiResponse<{ user: UserDto }> = {
        success: true,
        data: { user: session.user },
      };
      return reply.status(201).send(response);
    }
  );

  fastify.post(
    '/login',
    {
      config: {
        rateLimit: { max: 15, timeWindow: 5 * 60 * 1000 },
      },
    },
    async (request, reply) => {
      const input = customerLoginSchema.parse(request.body);
      const session = await customerAuthService.login(input);
      tokenService.setSessionCookie(reply, 'customer', session.token);

      const response: ApiResponse<{ user: UserDto }> = {
        success: true,
        data: { user: session.user },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/forgot-password/request-otp',
    {
      config: {
        rateLimit: { max: 10, timeWindow: 5 * 60 * 1000 },
      },
    },
    async (request, reply) => {
      const input = otpRequestSchema.parse(request.body);
      if (input.purpose !== 'password_reset') {
        return reply.status(400).send({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Purpose must be "password_reset" for password recovery',
            requestId: request.id,
          },
        });
      }

      const result = await customerAuthService.requestPasswordResetOtp(input.phoneNumber);
      const response: ApiResponse<{
        message: string;
        expiresInSeconds: number;
        devOtp?: string;
      }> = {
        success: true,
        data: {
          message: 'Password recovery OTP sent to your registered phone number',
          expiresInSeconds: result.expiresInSeconds,
          ...(env.NODE_ENV !== 'production' && result.devCode ? { devOtp: result.devCode } : {}),
        },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.post(
    '/forgot-password/reset',
    {
      config: {
        rateLimit: { max: 15, timeWindow: 5 * 60 * 1000 },
      },
    },
    async (request, reply) => {
      const input = forgotPasswordResetSchema.parse(request.body);
      await customerAuthService.resetPasswordWithOtp(input);

      const response: ApiResponse<{ message: string }> = {
        success: true,
        data: { message: 'Password updated successfully. Please log in.' },
      };
      return reply.status(200).send(response);
    }
  );

  fastify.post('/logout', async (_request, reply) => {
    tokenService.clearSessionCookie(reply, 'customer');
    const response: ApiResponse<{ loggedOut: true }> = {
      success: true,
      data: { loggedOut: true },
    };
    return reply.status(200).send(response);
  });

  fastify.get('/me', { preHandler: [requireCustomerAuth] }, async (request, reply) => {
    const user = await customerAuthService.getCustomerById(request.customerAuth!.id);
    const response: ApiResponse<{ user: UserDto }> = {
      success: true,
      data: { user },
    };
    return reply.status(200).send(response);
  });
};
