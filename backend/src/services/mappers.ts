import type { HydratedAdminDocument, HydratedUserDocument } from '@shyama/database';
import type { AdminDto, UserDto } from '@shyama/shared';

export function toUserDto(doc: HydratedUserDocument): UserDto {
  return {
    id: doc._id.toString(),
    ...(doc.userId ? { userId: doc.userId } : {}),
    fullName: doc.fullName,
    phoneNumber: doc.phoneNumber,
    dateOfBirth: doc.dateOfBirth,
    isPhoneVerified: doc.isPhoneVerified,
    isActive: doc.isActive,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toAdminDto(doc: HydratedAdminDocument): AdminDto {
  return {
    id: doc._id.toString(),
    fullName: doc.fullName,
    userId: doc.userId,
    ...(doc.email ? { email: doc.email } : {}),
    role: doc.role,
    permissions: [...doc.permissions],
    isActive: doc.isActive,
    lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : undefined,
    createdAt: doc.createdAt.toISOString(),
  };
}
