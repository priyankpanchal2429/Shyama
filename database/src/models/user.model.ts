import { model, models, Schema, type HydratedDocument, type Model, type Types } from 'mongoose';

export interface UserDocument {
  userId?: string;
  fullName: string;
  phoneNumber: string;
  dateOfBirth: string;
  passwordHash: string;
  wishlistProductIds: Types.ObjectId[];
  isPhoneVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedUserDocument = HydratedDocument<UserDocument>;

const userSchema = new Schema<UserDocument>(
  {
    userId: {
      type: String,
      required: false,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      minlength: 3,
      maxlength: 40,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    phoneNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    dateOfBirth: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    wishlistProductIds: {
      type: [Schema.Types.ObjectId],
      ref: 'Product',
      required: true,
      default: [],
    },
    isPhoneVerified: {
      type: Boolean,
      required: true,
      default: false,
    },
    isActive: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

userSchema.index({ isActive: 1, createdAt: -1 });
userSchema.index({ fullName: 'text' });

export const UserModel: Model<UserDocument> =
  (models.User as Model<UserDocument> | undefined) ?? model<UserDocument>('User', userSchema);
