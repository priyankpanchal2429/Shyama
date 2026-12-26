import { z } from 'zod';
import { DEFAULT_COUNTRY_CODE } from '../constants/domain';

const E164_INDIA_REGEX = /^\+91[6-9]\d{9}$/;
const E164_INTL_REGEX = /^\+[1-9]\d{7,14}$/;
const DOB_DISPLAY_REGEX = /^(\d{2})-(\d{2})-(\d{4})$/;
const DOB_ISO_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * Normalizes phone input into strict E.164 format.
 * Defaults bare 10-digit Indian mobile numbers (or 0-prefixed 11-digit) to +91.
 * Returns null if the normalized number fails format validation.
 */
export function normalizePhoneNumber(
  rawInput: string,
  options: { allowInternational?: boolean } = {}
): string | null {
  const { allowInternational = false } = options;
  const cleaned = rawInput.trim().replace(/[\s\-().]/g, '');
  if (!cleaned) return null;

  let normalized = cleaned;
  if (normalized.startsWith('00')) {
    normalized = `+${normalized.slice(2)}`;
  } else if (/^0[6-9]\d{9}$/.test(normalized)) {
    normalized = `${DEFAULT_COUNTRY_CODE}${normalized.slice(1)}`;
  } else if (/^[6-9]\d{9}$/.test(normalized)) {
    normalized = `${DEFAULT_COUNTRY_CODE}${normalized}`;
  } else if (!normalized.startsWith('+')) {
    if (/^91[6-9]\d{9}$/.test(normalized)) {
      normalized = `+${normalized}`;
    } else {
      return null;
    }
  }

  if (normalized.startsWith(DEFAULT_COUNTRY_CODE)) {
    return E164_INDIA_REGEX.test(normalized) ? normalized : null;
  }

  if (!allowInternational) {
    return null;
  }

  return E164_INTL_REGEX.test(normalized) ? normalized : null;
}

/**
 * Validates and converts a DD-MM-YYYY or YYYY-MM-DD date string into
 * timezone-neutral ISO date YYYY-MM-DD, checking calendar validity and age bounds.
 */
export function parseDobToIso(rawDob: string): string | null {
  const trimmed = rawDob.trim();
  let year: number;
  let month: number;
  let day: number;

  const displayMatch = DOB_DISPLAY_REGEX.exec(trimmed);
  if (displayMatch) {
    day = Number(displayMatch[1]);
    month = Number(displayMatch[2]);
    year = Number(displayMatch[3]);
  } else {
    const isoMatch = DOB_ISO_REGEX.exec(trimmed);
    if (!isoMatch) return null;
    year = Number(isoMatch[1]);
    month = Number(isoMatch[2]);
    day = Number(isoMatch[3]);
  }

  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const candidate = new Date(Date.UTC(year, month - 1, day));
  if (
    candidate.getUTCFullYear() !== year ||
    candidate.getUTCMonth() !== month - 1 ||
    candidate.getUTCDate() !== day
  ) {
    return null;
  }

  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  if (candidate.getTime() > todayUtc) {
    return null;
  }

  // Enforce reasonable minimum age of 13 years for customer accounts
  const minAgeDate = Date.UTC(now.getUTCFullYear() - 13, now.getUTCMonth(), now.getUTCDate());
  if (candidate.getTime() > minAgeDate) {
    return null;
  }

  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/**
 * Formats canonical YYYY-MM-DD into DD-MM-YYYY for display without timezone drift.
 */
export function formatIsoDobToDisplay(isoDate: string): string {
  const match = DOB_ISO_REGEX.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}-${match[2]}-${match[1]}`;
}

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must not exceed 128 characters')
  .regex(/[A-Z]/, 'Password must include at least one uppercase letter')
  .regex(/[a-z]/, 'Password must include at least one lowercase letter')
  .regex(/\d/, 'Password must include at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must include at least one special character');

export const userIdSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, 'User ID must be at least 3 characters long')
  .max(40, 'User ID must not exceed 40 characters')
  .regex(
    /^[a-z0-9][a-z0-9._-]*$/,
    'User ID must start with a letter or digit and use only letters, numbers, dots, underscores, or hyphens'
  );

export const adminUserIdSchema = userIdSchema;

export const objectIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, 'Invalid resource identifier');

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().trim().max(120).optional(),
});
