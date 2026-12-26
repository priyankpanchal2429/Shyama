import { model, models, Schema, type HydratedDocument, type Model } from 'mongoose';

export interface UserDocument {
  fullName: string;
  phoneNumber: string;
  dateOfBirth: string;
  passwordHash: string;
  isPhoneVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedUserDocument = HydratedDocument<UserDocument>;

const userSchema = new Schema<UserDocument>(
  {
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
