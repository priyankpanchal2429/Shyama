import { AdminModel } from '@shyama/database';
import {
  DEFAULT_ROLE_PERMISSIONS,
  type AdminCreateInput,
  type AdminDto,
  type AdminLoginInput,
  type AdminPermission,
  type AdminRole,
  type AdminUpdateInput,
  type PaginationMeta,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { toAdminDto } from './mappers';
import type { PasswordService } from './password.service';
import { buildPaginationMeta, escapeRegex } from './query-helpers';
import type { TokenService } from './token.service';

export interface AdminAuthSessionResult {
  admin: AdminDto;
  token: string;
}

/**
 * Handles private Admin authentication, RBAC role management, and Owner protection rules.
 */
export class AdminAuthService {
  constructor(
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService
  ) {}

  async login(input: AdminLoginInput): Promise<AdminAuthSessionResult> {
    const normalizedIdentifier = input.userId.trim().toLowerCase();
    const admin = await AdminModel.findOne({
      $or: [{ userId: normalizedIdentifier }, { email: normalizedIdentifier }],
    }).select('+passwordHash');
    if (!admin) {
      throw AppError.unauthorized('Invalid User ID or password');
    }

    if (!admin.isActive) {
      throw new AppError({
        statusCode: 403,
        code: 'ACCOUNT_DISABLED',
        message: 'This administrator account has been disabled',
      });
    }

    const passwordMatches = await this.passwordService.verifyPassword(
      input.password,
      admin.passwordHash
    );
    if (!passwordMatches) {
      throw AppError.unauthorized('Invalid User ID or password');
    }

    admin.lastLoginAt = new Date();
    await admin.save();

    const token = await this.tokenService.signSessionToken(admin._id.toString(), 'admin');
    return { admin: toAdminDto(admin), token };
  }

  async getAdminById(adminId: string): Promise<AdminDto> {
    const admin = await AdminModel.findById(adminId);
    if (!admin) {
      throw AppError.notFound('Administrator account not found');
    }
    return toAdminDto(admin);
  }

  async listAdmins(params: {
    page: number;
    limit: number;
    search?: string;
  }): Promise<{ items: AdminDto[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = {};
    if (params.search) {
      const safeRegex = new RegExp(escapeRegex(params.search), 'i');
      filter.$or = [{ fullName: safeRegex }, { userId: safeRegex }, { email: safeRegex }];
    }

    const skip = (params.page - 1) * params.limit;
    const [docs, total] = await Promise.all([
      AdminModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(params.limit),
      AdminModel.countDocuments(filter),
    ]);

    return {
      items: docs.map(toAdminDto),
      meta: buildPaginationMeta(params.page, params.limit, total),
    };
  }

  async createAdmin(input: AdminCreateInput, actingRole: AdminRole): Promise<AdminDto> {
    if (input.role === 'Owner' && actingRole !== 'Owner') {
      throw AppError.forbidden('Only an Owner can create another Owner account');
    }

    const normalizedUserId = input.userId.trim().toLowerCase();
    const normalizedEmail = input.email?.trim().toLowerCase() || undefined;
    const duplicateFilter = normalizedEmail
      ? { $or: [{ userId: normalizedUserId }, { email: normalizedEmail }] }
      : { userId: normalizedUserId };

    const existing = await AdminModel.findOne(duplicateFilter).lean();
    if (existing) {
      throw AppError.conflict('An administrator with this User ID already exists');
    }

    const passwordHash = await this.passwordService.hashPassword(input.password);
    const resolvedPermissions: AdminPermission[] = input.permissions
      ? Array.from(new Set(input.permissions))
      : [...DEFAULT_ROLE_PERMISSIONS[input.role]];

    const created = await AdminModel.create({
      fullName: input.fullName,
      userId: normalizedUserId,
      ...(normalizedEmail ? { email: normalizedEmail } : {}),
      passwordHash,
      role: input.role,
      permissions: resolvedPermissions,
      isActive: true,
    });

    return toAdminDto(created);
  }

  async updateAdmin(
    targetAdminId: string,
    input: AdminUpdateInput,
    actingAdmin: { id: string; role: AdminRole }
  ): Promise<AdminDto> {
    const target = await AdminModel.findById(targetAdminId).select('+passwordHash');
    if (!target) {
      throw AppError.notFound('Administrator account not found');
    }

    if (
      (target.role === 'Owner' || input.role === 'Owner') &&
      actingAdmin.role !== 'Owner'
    ) {
      throw AppError.forbidden('Only an Owner can modify an Owner account');
    }

    // Prevent disabling or demoting the final active Owner in the platform
    const isDeactivatingOwner = target.role === 'Owner' && input.isActive === false;
    const isDemotingOwner =
      target.role === 'Owner' && input.role !== undefined && input.role !== 'Owner';

    if (isDeactivatingOwner || isDemotingOwner) {
      const otherActiveOwners = await AdminModel.countDocuments({
        _id: { $ne: target._id },
        role: 'Owner',
        isActive: true,
      });
      if (otherActiveOwners === 0) {
        throw AppError.conflict('Cannot disable or demote the last active Owner account');
      }
    }

    if (target._id.toString() === actingAdmin.id && input.isActive === false) {
      throw AppError.conflict('You cannot disable your own administrator session');
    }

    if (input.fullName !== undefined) {
      target.fullName = input.fullName;
    }

    if (input.role !== undefined) {
      target.role = input.role;
      // Refresh default role permissions unless explicit permissions were also sent
      if (input.permissions === undefined) {
        target.permissions = [...DEFAULT_ROLE_PERMISSIONS[input.role]];
      }
    }

    if (input.permissions !== undefined) {
      target.permissions = Array.from(new Set(input.permissions));
    }

    if (input.isActive !== undefined) {
      target.isActive = input.isActive;
    }

    if (input.newPassword !== undefined) {
      target.passwordHash = await this.passwordService.hashPassword(input.newPassword);
    }

    await target.save();
    return toAdminDto(target);
  }
}
