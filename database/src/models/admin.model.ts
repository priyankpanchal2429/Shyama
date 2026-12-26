import { model, models, Schema, type HydratedDocument, type Model } from 'mongoose';
import {
  ADMIN_PERMISSIONS,
  ADMIN_ROLES,
  type AdminPermission,
  type AdminRole,
} from '@shyama/shared';

export interface AdminDocument {
  fullName: string;
  userId: string;
  email?: string;
  passwordHash: string;
  role: AdminRole;
  permissions: AdminPermission[];
  isActive: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedAdminDocument = HydratedDocument<AdminDocument>;

const adminSchema = new Schema<AdminDocument>(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    userId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true,
      minlength: 3,
      maxlength: 40,
    },
    email: {
      type: String,
      required: false,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      required: true,
      enum: ADMIN_ROLES,
      default: 'Staff',
    },
    permissions: {
      type: [String],
      required: true,
      enum: ADMIN_PERMISSIONS,
      default: [],
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      required: false,
    },
  },
  {
    timestamps: true,
    collection: 'admins',
  }
);

adminSchema.index({ role: 1, isActive: 1 });

export const AdminModel: Model<AdminDocument> =
  (models.Admin as Model<AdminDocument> | undefined) ?? model<AdminDocument>('Admin', adminSchema);
