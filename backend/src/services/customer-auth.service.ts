import { UserModel } from '@shyama/database';
import {
  normalizePhoneNumber,
  type CustomerChangePasswordInput,
  type CustomerLoginInput,
  type CustomerProfileUpdateInput,
  type CustomerRegisterInput,
  type ForgotPasswordResetInput,
  type UserDto,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { toUserDto } from './mappers';
import type { OtpService } from './otp.service';
import type { PasswordService } from './password.service';
import type { SettingsService } from './settings.service';
import type { TokenService } from './token.service';

export interface CustomerAuthSessionResult {
  user: UserDto;
  token: string;
}

/**
 * Handles customer OTP-gated registration, login (User ID or phone),
 * password recovery, and self-service profile updates.
 */
export class CustomerAuthService {
  constructor(
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly otpService: OtpService,
    private readonly settingsService: SettingsService
  ) {}

  private async ensureUniqueUserId(
    requestedUserId: string | undefined,
    excludeId?: string
  ): Promise<string | undefined> {
    if (!requestedUserId) return undefined;
    const normalized = requestedUserId.trim().toLowerCase();
    const existing = await UserModel.findOne({
      userId: normalized,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    }).lean();
    if (existing) {
      throw AppError.conflict('This User ID is already taken. Choose another one.');
    }
    return normalized;
  }

  async requestRegistrationOtp(
    input: CustomerRegisterInput
  ): Promise<{ expiresInSeconds: number; devCode?: string }> {
    await this.settingsService.assertPhoneAllowed(input.phoneNumber);

    const existingPhone = await UserModel.findOne({ phoneNumber: input.phoneNumber }).lean();
    if (existingPhone) {
      throw AppError.conflict('An account with this phone number already exists');
    }

    const normalizedUserId = await this.ensureUniqueUserId(input.userId);
    const passwordHash = await this.passwordService.hashPassword(input.password);

    return this.otpService.issueOtp({
      phoneNumber: input.phoneNumber,
      purpose: 'register',
      pendingRegistration: {
        ...(normalizedUserId ? { userId: normalizedUserId } : {}),
        fullName: input.fullName,
        dateOfBirth: input.dateOfBirth,
        passwordHash,
      },
    });
  }

  async verifyRegistrationOtpAndCreateUser(params: {
    phoneNumber: string;
    code: string;
  }): Promise<CustomerAuthSessionResult> {
    const existing = await UserModel.findOne({ phoneNumber: params.phoneNumber }).lean();
    if (existing) {
      throw AppError.conflict('An account with this phone number already exists');
    }

    const otpRecord = await this.otpService.verifyOtp({
      phoneNumber: params.phoneNumber,
      purpose: 'register',
      code: params.code,
    });

    if (!otpRecord.pendingRegistration) {
      throw AppError.badRequest('Registration data was missing or expired. Please register again.');
    }

    const validatedUserId = await this.ensureUniqueUserId(
      otpRecord.pendingRegistration.userId
    );

    const createdUser = await UserModel.create({
      ...(validatedUserId ? { userId: validatedUserId } : {}),
      fullName: otpRecord.pendingRegistration.fullName,
      phoneNumber: params.phoneNumber,
      dateOfBirth: otpRecord.pendingRegistration.dateOfBirth,
      passwordHash: otpRecord.pendingRegistration.passwordHash,
      wishlistProductIds: [],
      isPhoneVerified: true,
      isActive: true,
    });

    const token = await this.tokenService.signSessionToken(createdUser._id.toString(), 'customer');
    return { user: toUserDto(createdUser), token };
  }

  async login(input: CustomerLoginInput): Promise<CustomerAuthSessionResult> {
    const rawIdentifier = (input.userId ?? input.phoneNumber ?? '').trim();
    const normalizedPhone = normalizePhoneNumber(rawIdentifier, { allowInternational: true });
    const normalizedUserId = rawIdentifier.toLowerCase();

    const queryFilter = normalizedPhone
      ? { $or: [{ phoneNumber: normalizedPhone }, { userId: normalizedUserId }] }
      : { userId: normalizedUserId };

    const user = await UserModel.findOne(queryFilter).select('+passwordHash');
    if (!user) {
      throw AppError.unauthorized('Invalid User ID / phone number or password');
    }

    if (!user.isActive) {
      throw new AppError({
        statusCode: 403,
        code: 'ACCOUNT_DISABLED',
        message: 'This customer account is disabled. Please contact the studio.',
      });
    }

    const passwordMatches = await this.passwordService.verifyPassword(
      input.password,
      user.passwordHash
    );
    if (!passwordMatches) {
      throw AppError.unauthorized('Invalid User ID / phone number or password');
    }

    if (!user.isPhoneVerified) {
      throw new AppError({
        statusCode: 403,
        code: 'FORBIDDEN',
        message: 'Phone number verification is required before signing in',
      });
    }

    const token = await this.tokenService.signSessionToken(user._id.toString(), 'customer');
    return { user: toUserDto(user), token };
  }

  async requestPasswordResetOtp(
    phoneNumber: string
  ): Promise<{ expiresInSeconds: number; devCode?: string }> {
    await this.settingsService.assertPhoneAllowed(phoneNumber);

    const user = await UserModel.findOne({ phoneNumber }).lean();
    if (!user) {
      throw AppError.notFound('No customer account is registered with this phone number');
    }

    if (!user.isActive) {
      throw new AppError({
        statusCode: 403,
        code: 'ACCOUNT_DISABLED',
        message: 'This customer account is disabled. Please contact the studio.',
      });
    }

    return this.otpService.issueOtp({
      phoneNumber,
      purpose: 'password_reset',
    });
  }

  async resetPasswordWithOtp(input: ForgotPasswordResetInput): Promise<void> {
    const user = await UserModel.findOne({ phoneNumber: input.phoneNumber }).select('+passwordHash');
    if (!user) {
      throw AppError.notFound('No customer account is registered with this phone number');
    }

    if (!user.isActive) {
      throw new AppError({
        statusCode: 403,
        code: 'ACCOUNT_DISABLED',
        message: 'This customer account is disabled. Please contact the studio.',
      });
    }

    await this.otpService.verifyOtp({
      phoneNumber: input.phoneNumber,
      purpose: 'password_reset',
      code: input.code,
    });

    user.passwordHash = await this.passwordService.hashPassword(input.newPassword);
    await user.save();
  }

  async getCustomerById(customerId: string): Promise<UserDto> {
    const user = await UserModel.findById(customerId);
    if (!user) {
      throw AppError.notFound('Customer account not found');
    }
    return toUserDto(user);
  }

  async updateProfile(customerId: string, input: CustomerProfileUpdateInput): Promise<UserDto> {
    const user = await UserModel.findById(customerId);
    if (!user) {
      throw AppError.notFound('Customer account not found');
    }

    if (input.userId !== undefined) {
      user.userId = await this.ensureUniqueUserId(input.userId, customerId);
    }
    if (input.fullName !== undefined) {
      user.fullName = input.fullName;
    }
    if (input.dateOfBirth !== undefined) {
      user.dateOfBirth = input.dateOfBirth;
    }

    await user.save();
    return toUserDto(user);
  }

  async changePassword(customerId: string, input: CustomerChangePasswordInput): Promise<void> {
    const user = await UserModel.findById(customerId).select('+passwordHash');
    if (!user) {
      throw AppError.notFound('Customer account not found');
    }

    const matches = await this.passwordService.verifyPassword(
      input.currentPassword,
      user.passwordHash
    );
    if (!matches) {
      throw AppError.unauthorized('Current password is incorrect');
    }

    user.passwordHash = await this.passwordService.hashPassword(input.newPassword);
    await user.save();
  }
}
