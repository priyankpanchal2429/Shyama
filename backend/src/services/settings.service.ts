import { SettingsModel } from '@shyama/database';
import { DEFAULT_COUNTRY_CODE, DEFAULT_CURRENCY, DEFAULT_TIMEZONE } from '@shyama/shared';
import { AppError } from '../errors/app-error';

export interface EffectiveSettings {
  allowInternationalPhones: boolean;
  allowNegativeInventory: boolean;
  timezone: string;
  currency: string;
}

/**
 * Reads live business settings with safe defaults when not yet seeded.
 */
export class SettingsService {
  async getEffectiveSettings(): Promise<EffectiveSettings> {
    const doc = await SettingsModel.findOne({ singletonKey: 'default' }).lean();
    return {
      allowInternationalPhones: doc?.allowInternationalPhones ?? false,
      allowNegativeInventory: doc?.allowNegativeInventory ?? false,
      timezone: doc?.timezone ?? DEFAULT_TIMEZONE,
      currency: doc?.currency ?? DEFAULT_CURRENCY,
    };
  }

  /**
   * Enforces admin policy on international phone numbers beyond syntax validation.
   */
  async assertPhoneAllowed(normalizedE164: string): Promise<void> {
    if (normalizedE164.startsWith(DEFAULT_COUNTRY_CODE)) {
      return;
    }
    const { allowInternationalPhones } = await this.getEffectiveSettings();
    if (!allowInternationalPhones) {
      throw AppError.badRequest('Only Indian (+91) mobile numbers are currently enabled', [
        { field: 'phoneNumber', message: 'Enter a valid +91 mobile number' },
      ]);
    }
  }
}
