import { z } from 'zod';
import { ADMIN_PERMISSIONS, ADMIN_ROLES, OTP_PURPOSES } from '../constants/domain';
import {
  adminUserIdSchema,
  normalizePhoneNumber,
  parseDobToIso,
  passwordSchema,
  userIdSchema,
} from './common';

export function buildPhoneSchema(allowInternational = false) {
  return z
    .string()
    .trim()
    .min(8, 'Phone number is required')
    .max(20, 'Phone number is too long')
    .transform((val, ctx) => {
      const normalized = normalizePhoneNumber(val, { allowInternational });
      if (!normalized) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: allowInternational
            ? 'Enter a valid mobile number with country code'
            : 'Enter a valid 10-digit Indian mobile number (+91)',
        });
        return z.NEVER;
      }
      return normalized;
    });
}

export const dobSchema = z
  .string()
  .trim()
  .min(1, 'Date of birth is required')
  .transform((val, ctx) => {
    const iso = parseDobToIso(val);
    if (!iso) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid date of birth in DD-MM-YYYY format (minimum age 13)',
      });
      return z.NEVER;
    }
    return iso;
  });

export const customerRegisterSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must not exceed 100 characters'),
  userId: userIdSchema.optional(),
  phoneNumber: buildPhoneSchema(true),
  dateOfBirth: dobSchema,
  password: passwordSchema,
});

export const customerLoginSchema = z
  .object({
    phoneNumber: z.string().trim().min(1).max(64).optional(),
    userId: z.string().trim().toLowerCase().min(1).max(64).optional(),
    password: z.string().min(1, 'Password is required').max(128),
  })
  .refine((data) => Boolean(data.phoneNumber || data.userId), {
    message: 'Enter your User ID or phone number',
    path: ['phoneNumber'],
  });

export const otpRequestSchema = z.object({
  phoneNumber: buildPhoneSchema(true),
  purpose: z.enum(OTP_PURPOSES),
});

export const otpVerifySchema = z.object({
  phoneNumber: buildPhoneSchema(true),
  purpose: z.enum(OTP_PURPOSES),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
});

export const forgotPasswordResetSchema = z.object({
  phoneNumber: buildPhoneSchema(true),
  code: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
  newPassword: passwordSchema,
});

export const adminLoginSchema = z.object({
  userId: z.string().trim().toLowerCase().min(1, 'User ID is required').max(64),
  password: z.string().min(1, 'Password is required').max(128),
});

export const customerProfileUpdateSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name must not exceed 100 characters')
      .optional(),
    userId: userIdSchema.optional(),
    dateOfBirth: dobSchema.optional(),
  })
  .refine(
    (data) =>
      data.fullName !== undefined || data.userId !== undefined || data.dateOfBirth !== undefined,
    {
      message: 'Provide at least one profile field to update',
    }
  );

export const customerChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required').max(128),
  newPassword: passwordSchema,
});

export const adminCreateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must not exceed 100 characters'),
  userId: adminUserIdSchema,
  email: z.string().trim().toLowerCase().email('Enter a valid admin email address').optional(),
  password: passwordSchema,
  role: z.enum(ADMIN_ROLES),
  permissions: z.array(z.enum(ADMIN_PERMISSIONS)).optional(),
});

export const adminUpdateSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name must not exceed 100 characters')
      .optional(),
    role: z.enum(ADMIN_ROLES).optional(),
    permissions: z.array(z.enum(ADMIN_PERMISSIONS)).optional(),
    isActive: z.boolean().optional(),
    newPassword: passwordSchema.optional(),
  })
  .refine(
    (data) =>
      data.fullName !== undefined ||
      data.role !== undefined ||
      data.permissions !== undefined ||
      data.isActive !== undefined ||
      data.newPassword !== undefined,
    { message: 'Provide at least one admin field to update' }
  );

export type CustomerRegisterInput = z.infer<typeof customerRegisterSchema>;
export type CustomerLoginInput = z.infer<typeof customerLoginSchema>;
export type OtpRequestInput = z.infer<typeof otpRequestSchema>;
export type OtpVerifyInput = z.infer<typeof otpVerifySchema>;
export type ForgotPasswordResetInput = z.infer<typeof forgotPasswordResetSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type CustomerProfileUpdateInput = z.infer<typeof customerProfileUpdateSchema>;
export type CustomerChangePasswordInput = z.infer<typeof customerChangePasswordSchema>;
export type AdminCreateInput = z.infer<typeof adminCreateSchema>;
export type AdminUpdateInput = z.infer<typeof adminUpdateSchema>;
