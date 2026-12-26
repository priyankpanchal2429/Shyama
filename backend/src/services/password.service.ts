import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;

/**
 * Single source of truth for password hashing and constant-time OTP digest checks.
 */
export class PasswordService {
  async hashPassword(plainPassword: string): Promise<string> {
    return bcrypt.hash(plainPassword, BCRYPT_ROUNDS);
  }

  async verifyPassword(plainPassword: string, passwordHash: string): Promise<boolean> {
    if (!plainPassword || !passwordHash) {
      return false;
    }
    return bcrypt.compare(plainPassword, passwordHash);
  }

  hashOtpCode(code: string, phoneNumber: string, secretSalt: string): string {
    return crypto
      .createHmac('sha256', secretSalt)
      .update(`${phoneNumber}:${code}`)
      .digest('hex');
  }

  verifyOtpCode(
    candidateCode: string,
    phoneNumber: string,
    secretSalt: string,
    expectedHash: string
  ): boolean {
    const candidateHash = this.hashOtpCode(candidateCode, phoneNumber, secretSalt);
    const a = Buffer.from(candidateHash, 'hex');
    const b = Buffer.from(expectedHash, 'hex');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
}
