import { DEFAULT_ROLE_PERMISSIONS, DEFAULT_TIMEZONE, DEFAULT_CURRENCY } from '@shyama/shared';
import { AdminModel, StoreModel } from './models';

export interface InitialOwnerInput {
  fullName: string;
  userId: string;
  email?: string;
  passwordHash: string;
  syncExistingOwner?: boolean;
}

export interface SeedResult {
  storeCreated: boolean;
  ownerAction: 'created' | 'updated' | 'already_exists';
  ownerUserId: string;
}

function buildDefaultWeeklyHours() {
  return Array.from({ length: 7 }, (_, dayOfWeek) => ({
    dayOfWeek,
    isOpen: dayOfWeek !== 0, // Mon-Sat open by default; Sun closed by default
    openTime: '11:00',
    closeTime: '19:30',
    breaks: [{ startTime: '14:00', endTime: '14:45' }],
  }));
}

/**
 * Ensures the singleton Store document (settings, availability, categories, gallery)
 * exists without overwriting admin-edited values.
 */
export async function ensureSingletonDefaults(): Promise<{ storeCreated: boolean }> {
  const existingStore = await StoreModel.findOne({ singletonKey: 'default' }).lean();
  if (existingStore) {
    return { storeCreated: false };
  }

  await StoreModel.create({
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
    availability: {
      timezone: DEFAULT_TIMEZONE,
      weeklyHours: buildDefaultWeeklyHours(),
      unavailableDates: [],
    },
    categories: [],
    gallery: [],
  });

  return { storeCreated: true };
}

/**
 * Bootstraps initial Owner account idempotently. Preserves existing Owners unless
 * `userId` is missing (legacy migration) or `syncExistingOwner` is explicitly enabled.
 */
export async function seedInitialDatabase(owner: InitialOwnerInput): Promise<SeedResult> {
  const { storeCreated } = await ensureSingletonDefaults();
  const normalizedUserId = owner.userId.trim().toLowerCase();
  const normalizedEmail = owner.email?.trim().toLowerCase() || undefined;

  const existingOwner = await AdminModel.findOne({
    $or: [{ userId: normalizedUserId }, { role: 'Owner' }],
  });

  if (existingOwner) {
    let updated = false;
    if (!existingOwner.userId) {
      existingOwner.userId = normalizedUserId;
      updated = true;
    }
    if (owner.syncExistingOwner) {
      existingOwner.fullName = owner.fullName.trim();
      existingOwner.userId = normalizedUserId;
      existingOwner.passwordHash = owner.passwordHash;
      if (normalizedEmail) {
        existingOwner.email = normalizedEmail;
      }
      updated = true;
    }
    if (updated) {
      await existingOwner.save();
    }

    return {
      storeCreated,
      ownerAction: updated ? 'updated' : 'already_exists',
      ownerUserId: existingOwner.userId,
    };
  }

  await AdminModel.create({
    fullName: owner.fullName.trim(),
    userId: normalizedUserId,
    ...(normalizedEmail ? { email: normalizedEmail } : {}),
    passwordHash: owner.passwordHash,
    role: 'Owner',
    permissions: [...DEFAULT_ROLE_PERMISSIONS.Owner],
    isActive: true,
  });

  return {
    storeCreated,
    ownerAction: 'created',
    ownerUserId: normalizedUserId,
  };
}
