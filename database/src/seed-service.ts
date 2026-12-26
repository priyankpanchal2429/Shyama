import { DEFAULT_ROLE_PERMISSIONS, DEFAULT_TIMEZONE, DEFAULT_CURRENCY } from '@shyama/shared';
import { AdminModel, AvailabilityRuleModel, SettingsModel } from './models';

export interface InitialOwnerInput {
  fullName: string;
  email: string;
  passwordHash: string;
}

export interface SeedResult {
  settingsCreated: boolean;
  availabilityCreated: boolean;
  ownerAction: 'created' | 'already_exists';
  ownerEmail: string;
}

/**
 * Ensures Settings and AvailabilityRule singleton records exist without overwriting
 * values later customized via the Admin dashboard.
 */
export async function ensureSingletonDefaults(): Promise<{
  settingsCreated: boolean;
  availabilityCreated: boolean;
}> {
  const existingSettings = await SettingsModel.findOne({ singletonKey: 'default' }).lean();
  let settingsCreated = false;
  if (!existingSettings) {
    await SettingsModel.create({
      singletonKey: 'default',
      businessName: 'Shyama Nails & Jewels',
      logoUrl: '/brand/shyama-logo.png',
      whatsappNumber: '+919712121627',
      studioAddress: 'Private Studio — Address configurable in Settings',
      contactPhone: '+919712121627',
      timezone: DEFAULT_TIMEZONE,
      currency: DEFAULT_CURRENCY,
      allowInternationalPhones: false,
      allowNegativeInventory: false,
      socialLinks: {
        instagram: 'https://www.instagram.com/shyama_nails_and_jewels/',
      },
    });
    settingsCreated = true;
  }

  const existingAvailability = await AvailabilityRuleModel.findOne({ singletonKey: 'default' }).lean();
  let availabilityCreated = false;
  if (!existingAvailability) {
    const defaultWeeklyHours = Array.from({ length: 7 }, (_, dayOfWeek) => ({
      dayOfWeek,
      isOpen: dayOfWeek !== 0, // Mon-Sat open by default; Sun closed by default
      openTime: '11:00',
      closeTime: '19:30',
      breaks: [{ startTime: '14:00', endTime: '14:45' }],
    }));

    await AvailabilityRuleModel.create({
      singletonKey: 'default',
      timezone: DEFAULT_TIMEZONE,
      weeklyHours: defaultWeeklyHours,
      unavailableDates: [],
    });
    availabilityCreated = true;
  }

  return { settingsCreated, availabilityCreated };
}

/**
 * Bootstraps initial Owner account idempotently. Never resets an existing Owner
 * so manual password changes in production are preserved across re-runs.
 */
export async function seedInitialDatabase(owner: InitialOwnerInput): Promise<SeedResult> {
  const { settingsCreated, availabilityCreated } = await ensureSingletonDefaults();
  const normalizedEmail = owner.email.trim().toLowerCase();

  const existingOwner = await AdminModel.findOne({
    $or: [{ email: normalizedEmail }, { role: 'Owner' }],
  }).lean();

  if (existingOwner) {
    return {
      settingsCreated,
      availabilityCreated,
      ownerAction: 'already_exists',
      ownerEmail: existingOwner.email,
    };
  }

  await AdminModel.create({
    fullName: owner.fullName.trim(),
    email: normalizedEmail,
    passwordHash: owner.passwordHash,
    role: 'Owner',
    permissions: [...DEFAULT_ROLE_PERMISSIONS.Owner],
    isActive: true,
  });

  return {
    settingsCreated,
    availabilityCreated,
    ownerAction: 'created',
    ownerEmail: normalizedEmail,
  };
}
