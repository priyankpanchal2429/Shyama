import crypto from 'node:crypto';
import type { FastifyBaseLogger } from 'fastify';
import {
  OtpVerificationModel,
  type HydratedOtpVerificationDocument,
  type PendingRegistrationSnapshot,
} from '@shyama/database';
import type { OtpPurpose } from '@shyama/shared';
import type { AppEnv } from '../config/env';
import { AppError } from '../errors/app-error';
import type { PasswordService } from './password.service';

export interface OtpDeliveryPayload {
  phoneNumber: string;
  purpose: OtpPurpose;
  code: string;
  expiresInSeconds: number;
}

export interface OtpProvider {
  readonly name: 'dev' | 'msg91';
  sendOtp(payload: OtpDeliveryPayload): Promise<void>;
}

/**
 * Development/test OTP adapter. Strictly blocked from instantiation or use in production.
 */
export class DevOtpProvider implements OtpProvider {
  public readonly name = 'dev' as const;
  private readonly logger?: FastifyBaseLogger;
  private readonly onDispatch?: (payload: OtpDeliveryPayload) => void;

  constructor(options: {
    nodeEnv: AppEnv['NODE_ENV'];
    logger?: FastifyBaseLogger;
    onDispatch?: (payload: OtpDeliveryPayload) => void;
  }) {
    if (options.nodeEnv === 'production') {
      throw new Error('DevOtpProvider is strictly forbidden in production');
    }
    this.logger = options.logger;
    this.onDispatch = options.onDispatch;
  }

  async sendOtp(payload: OtpDeliveryPayload): Promise<void> {
    this.logger?.info(
      { phoneNumber: payload.phoneNumber, purpose: payload.purpose, devOtp: payload.code },
      'Development OTP generated (non-production only)'
    );
    this.onDispatch?.(payload);
  }
}

/**
 * Production MSG91 OTP adapter targeting Indian mobile numbers (+91) cleanly.
 */
export class Msg91OtpProvider implements OtpProvider {
  public readonly name = 'msg91' as const;
  private readonly authKey: string;
  private readonly templateId: string;
  private readonly senderId: string;

  constructor(env: AppEnv) {
    if (!env.MSG91_AUTH_KEY || !env.MSG91_TEMPLATE_ID) {
      throw new Error('MSG91_AUTH_KEY and MSG91_TEMPLATE_ID are required for Msg91OtpProvider');
    }
    this.authKey = env.MSG91_AUTH_KEY;
    this.templateId = env.MSG91_TEMPLATE_ID;
    this.senderId = env.MSG91_SENDER_ID;
  }

  async sendOtp(payload: OtpDeliveryPayload): Promise<void> {
    const mobileDigits = payload.phoneNumber.replace(/^\+/, '');
    const response = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authkey: this.authKey,
      },
      body: JSON.stringify({
        template_id: this.templateId,
        mobile: mobileDigits,
        sender: this.senderId,
        otp: payload.code,
        otp_expiry: Math.max(1, Math.floor(payload.expiresInSeconds / 60)),
      }),
    });

    if (!response.ok) {
      throw new AppError({
        statusCode: 503,
        code: 'SERVICE_UNAVAILABLE',
        message: 'Unable to dispatch SMS verification code at this moment',
      });
    }
  }
}

export function createOtpProvider(
  env: AppEnv,
  options?: { logger?: FastifyBaseLogger; onDevDispatch?: (payload: OtpDeliveryPayload) => void }
): OtpProvider {
  if (env.NODE_ENV === 'production') {
    if (env.OTP_PROVIDER !== 'msg91') {
      throw new Error('Production environment must use MSG91 OTP provider');
    }
    return new Msg91OtpProvider(env);
  }

  if (env.OTP_PROVIDER === 'msg91') {
    return new Msg91OtpProvider(env);
  }

  return new DevOtpProvider({
    nodeEnv: env.NODE_ENV,
    logger: options?.logger,
    onDispatch: options?.onDevDispatch,
  });
}

/**
 * Coordinates secure 6-digit OTP generation, hashed persistence, TTL expiry, and attempt limits.
 */
export class OtpService {
  private readonly env: AppEnv;
  private readonly passwordService: PasswordService;
  private readonly provider: OtpProvider;

  constructor(env: AppEnv, passwordService: PasswordService, provider: OtpProvider) {
    this.env = env;
    this.passwordService = passwordService;
    this.provider = provider;
  }

  async issueOtp(params: {
    phoneNumber: string;
    purpose: OtpPurpose;
    pendingRegistration?: PendingRegistrationSnapshot;
  }): Promise<{ expiresInSeconds: number; devCode?: string }> {
    const code = String(crypto.randomInt(100000, 1000000));
    const codeHash = this.passwordService.hashOtpCode(
      code,
      params.phoneNumber,
      this.env.JWT_ACCESS_SECRET
    );
    const expiresAt = new Date(Date.now() + this.env.OTP_EXPIRY_SECONDS * 1000);

    // Replace any unverified OTPs for the same phone + purpose
    await OtpVerificationModel.deleteMany({
      phoneNumber: params.phoneNumber,
      purpose: params.purpose,
      verifiedAt: { $exists: false },
    });

    await OtpVerificationModel.create({
      phoneNumber: params.phoneNumber,
      purpose: params.purpose,
      codeHash,
      pendingRegistration: params.pendingRegistration,
      attempts: 0,
      maxAttempts: this.env.OTP_MAX_ATTEMPTS,
      expiresAt,
    });

    await this.provider.sendOtp({
      phoneNumber: params.phoneNumber,
      purpose: params.purpose,
      code,
      expiresInSeconds: this.env.OTP_EXPIRY_SECONDS,
    });

    return {
      expiresInSeconds: this.env.OTP_EXPIRY_SECONDS,
      ...(this.env.NODE_ENV !== 'production' && this.provider.name === 'dev'
        ? { devCode: code }
        : {}),
    };
  }

  async verifyOtp(params: {
    phoneNumber: string;
    purpose: OtpPurpose;
    code: string;
  }): Promise<HydratedOtpVerificationDocument> {
    const record = await OtpVerificationModel.findOne({
      phoneNumber: params.phoneNumber,
      purpose: params.purpose,
      verifiedAt: { $exists: false },
    }).sort({ createdAt: -1 });

    if (!record) {
      throw new AppError({
        statusCode: 400,
        code: 'OTP_INVALID',
        message: 'No active verification code found. Please request a new code.',
      });
    }

    if (record.expiresAt.getTime() <= Date.now()) {
      throw new AppError({
        statusCode: 400,
        code: 'OTP_EXPIRED',
        message: 'Verification code has expired. Please request a new code.',
      });
    }

    if (record.attempts >= record.maxAttempts) {
      throw new AppError({
        statusCode: 429,
        code: 'OTP_MAX_ATTEMPTS',
        message: 'Maximum OTP attempts exceeded. Please request a new code.',
      });
    }

    const valid = this.passwordService.verifyOtpCode(
      params.code,
      params.phoneNumber,
      this.env.JWT_ACCESS_SECRET,
      record.codeHash
    );

    if (!valid) {
      record.attempts += 1;
      await record.save();
      throw new AppError({
        statusCode: 400,
        code: record.attempts >= record.maxAttempts ? 'OTP_MAX_ATTEMPTS' : 'OTP_INVALID',
        message:
          record.attempts >= record.maxAttempts
            ? 'Maximum OTP attempts exceeded. Please request a new code.'
            : 'Invalid verification code.',
      });
    }

    record.verifiedAt = new Date();
    await record.save();
    return record;
  }
}
