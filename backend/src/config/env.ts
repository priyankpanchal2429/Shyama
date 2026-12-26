import 'dotenv/config';
import { z } from 'zod';
import { DEFAULT_TIMEZONE } from '@shyama/shared';

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(4000),
    HOST: z.string().trim().min(1).default('0.0.0.0'),
    LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
    APP_TIMEZONE: z.string().trim().min(1).default(DEFAULT_TIMEZONE),

    MONGODB_URI: z.string().trim().default(''),
    MONGODB_DB_NAME: z.string().trim().min(1).default('shyama'),
    SEED_OWNER_NAME: z.string().trim().default('Shyama Owner'),
    SEED_OWNER_USER_ID: z.string().trim().toLowerCase().default(''),
    SEED_OWNER_PASSWORD: z.string().default(''),
    SEED_SYNC_EXISTING_OWNER: z.enum(['true', 'false']).optional().default('false'),
    CLOUDINARY_CLOUD_NAME: z.string().trim().default(''),
    CLOUDINARY_API_KEY: z.string().trim().default(''),
    CLOUDINARY_API_SECRET: z.string().trim().default(''),

    JWT_ACCESS_SECRET: z
      .string()
      .min(32, 'JWT_ACCESS_SECRET must be at least 32 characters')
      .default('dev-only-insecure-secret-change-before-production'),
    CUSTOMER_SESSION_COOKIE_NAME: z.string().trim().min(1).default('shyama_customer_sid'),
    ADMIN_SESSION_COOKIE_NAME: z.string().trim().min(1).default('shyama_admin_sid'),
    SESSION_TTL_SECONDS: z.coerce.number().int().min(300).default(604800),
    COOKIE_DOMAIN: z.string().trim().default(''),

    CUSTOMER_APP_ORIGINS: z.string().trim().default('http://localhost:3000'),
    ADMIN_APP_ORIGINS: z.string().trim().default('http://localhost:3000'),

    OTP_PROVIDER: z.enum(['dev', 'msg91']).default('dev'),
    OTP_EXPIRY_SECONDS: z.coerce.number().int().min(60).max(900).default(300),
    OTP_MAX_ATTEMPTS: z.coerce.number().int().min(1).max(10).default(5),
    MSG91_AUTH_KEY: z.string().trim().default(''),
    MSG91_TEMPLATE_ID: z.string().trim().default(''),
    MSG91_SENDER_ID: z.string().trim().default('SHYAMA'),

    RATE_LIMIT_MAX: z.coerce.number().int().min(10).default(120),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(60000),
  })
  .superRefine((env, ctx) => {
    if (env.CUSTOMER_SESSION_COOKIE_NAME === env.ADMIN_SESSION_COOKIE_NAME) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ADMIN_SESSION_COOKIE_NAME'],
        message: 'Customer and Admin session cookie names must be distinct',
      });
    }

    if (env.NODE_ENV === 'production') {
      if (env.OTP_PROVIDER === 'dev') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['OTP_PROVIDER'],
          message: 'Development OTP adapter is strictly forbidden in production',
        });
      }
      if (env.OTP_PROVIDER === 'msg91' && (!env.MSG91_AUTH_KEY || !env.MSG91_TEMPLATE_ID)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['MSG91_AUTH_KEY'],
          message: 'MSG91_AUTH_KEY and MSG91_TEMPLATE_ID are required in production',
        });
      }
      if (env.JWT_ACCESS_SECRET.startsWith('dev-only') || env.JWT_ACCESS_SECRET.startsWith('replace-')) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_ACCESS_SECRET'],
          message: 'A production-grade JWT_ACCESS_SECRET is required',
        });
      }
      if (!env.MONGODB_URI) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['MONGODB_URI'],
          message: 'MONGODB_URI is required in production',
        });
      }
    }
  });

export type AppEnv = z.infer<typeof envSchema> & {
  allowedOrigins: string[];
};

export function loadEnv(raw: NodeJS.ProcessEnv = process.env): AppEnv {
  const parsed = envSchema.safeParse(raw);
  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid backend environment configuration: ${formatted}`);
  }

  const origins = [
    ...parsed.data.CUSTOMER_APP_ORIGINS.split(','),
    ...parsed.data.ADMIN_APP_ORIGINS.split(','),
  ]
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    ...parsed.data,
    allowedOrigins: Array.from(new Set(origins)),
  };
}
