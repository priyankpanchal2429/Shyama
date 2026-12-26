import { model, models, Schema, type HydratedDocument, type Model } from 'mongoose';
import { OTP_PURPOSES, type OtpPurpose } from '@shyama/shared';

export interface PendingRegistrationSnapshot {
  userId?: string;
  fullName: string;
  dateOfBirth: string;
  passwordHash: string;
}

export interface OtpVerificationDocument {
  phoneNumber: string;
  purpose: OtpPurpose;
  codeHash: string;
  pendingRegistration?: PendingRegistrationSnapshot;
  attempts: number;
  maxAttempts: number;
  expiresAt: Date;
  verifiedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedOtpVerificationDocument = HydratedDocument<OtpVerificationDocument>;

const pendingRegistrationSchema = new Schema<PendingRegistrationSnapshot>(
  {
    userId: { type: String, required: false, trim: true, lowercase: true },
    fullName: { type: String, required: true, trim: true },
    dateOfBirth: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    passwordHash: { type: String, required: true },
  },
  { _id: false }
);

const otpVerificationSchema = new Schema<OtpVerificationDocument>(
  {
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
    },
    purpose: {
      type: String,
      required: true,
      enum: OTP_PURPOSES,
    },
    codeHash: {
      type: String,
      required: true,
    },
    pendingRegistration: {
      type: pendingRegistrationSchema,
      required: false,
    },
    attempts: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    maxAttempts: {
      type: Number,
      required: true,
      default: 5,
      min: 1,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    verifiedAt: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
    collection: 'otp_verifications',
  }
);

otpVerificationSchema.index({ phoneNumber: 1, purpose: 1, createdAt: -1 });
otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const OtpVerificationModel: Model<OtpVerificationDocument> =
  (models.OtpVerification as Model<OtpVerificationDocument> | undefined) ??
  model<OtpVerificationDocument>('OtpVerification', otpVerificationSchema);
