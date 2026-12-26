import { StoreModel } from '@shyama/database';
import {
  DEFAULT_COUNTRY_CODE,
  DEFAULT_CURRENCY,
  DEFAULT_TIMEZONE,
  type PublicBusinessSettingsDto,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';

export interface EffectiveSettings {
  allowInternationalPhones: boolean;
  allowNegativeInventory: boolean;
  timezone: string;
  currency: string;
}

/**
 * Reads live business settings from the singleton Store document with safe defaults.
 */
export class SettingsService {
  async getEffectiveSettings(): Promise<EffectiveSettings> {
    const doc = await StoreModel.findOne({ singletonKey: 'default' }).lean();
    return {
      allowInternationalPhones: doc?.allowInternationalPhones ?? false,
      allowNegativeInventory: doc?.allowNegativeInventory ?? false,
      timezone: doc?.timezone ?? DEFAULT_TIMEZONE,
      currency: doc?.currency ?? DEFAULT_CURRENCY,
    };
  }

  /**
   * Returns sanitized public storefront settings (never internal admin or secret fields).
   */
  async getPublicSettings(): Promise<PublicBusinessSettingsDto> {
    const doc = await StoreModel.findOne({ singletonKey: 'default' }).lean();
    return {
      businessName: doc?.businessName ?? 'Shyama Nails & Jewels',
      logoUrl: doc?.logoUrl ?? '/brand/shyama-logo.png',
      whatsappNumber: doc?.whatsappNumber ?? '+919712121627',
      studioAddress:
        doc?.studioAddress ?? 'Private Studio — Address configurable in Settings',
      contactPhone: doc?.contactPhone ?? '+919712121627',
      ...(doc?.contactEmail ? { contactEmail: doc.contactEmail } : {}),
      timezone: doc?.timezone ?? DEFAULT_TIMEZONE,
      currency: doc?.currency ?? DEFAULT_CURRENCY,
      allowInternationalPhones: doc?.allowInternationalPhones ?? false,
      socialLinks: {
        ...(doc?.socialLinks?.instagram ? { instagram: doc.socialLinks.instagram } : {}),
        ...(doc?.socialLinks?.facebook ? { facebook: doc.socialLinks.facebook } : {}),
        ...(doc?.socialLinks?.youtube ? { youtube: doc.socialLinks.youtube } : {}),
      },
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
