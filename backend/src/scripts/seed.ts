import 'dotenv/config';
import { z } from 'zod';
import {
  AdminModel,
  AvailabilityRuleModel,
  connectDatabase,
  disconnectDatabase,
  seedInitialDatabase,
  SettingsModel,
} from '@shyama/database';
import { adminUserIdSchema, passwordSchema } from '@shyama/shared';
import { PasswordService } from '../services/password.service';

const seedEnvSchema = z.object({
  MONGODB_URI: z.string().trim().min(1, 'MONGODB_URI is required to run the database seeder'),
  MONGODB_DB_NAME: z.string().trim().min(1).default('shyama_dev'),
  SEED_OWNER_NAME: z.string().trim().min(2, 'SEED_OWNER_NAME must be at least 2 characters'),
  SEED_OWNER_USER_ID: adminUserIdSchema,
  SEED_OWNER_EMAIL: z
    .string()
    .trim()
    .toLowerCase()
    .email('SEED_OWNER_EMAIL must be valid')
    .optional()
    .or(z.literal('')),
  SEED_OWNER_PASSWORD: passwordSchema,
  SEED_SYNC_EXISTING_OWNER: z.enum(['true', 'false']).optional().default('false'),
});

async function runSeed(): Promise<void> {
  const parsed = seedEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid seed environment configuration: ${details}`);
  }

  const {
    MONGODB_URI,
    MONGODB_DB_NAME,
    SEED_OWNER_NAME,
    SEED_OWNER_USER_ID,
    SEED_OWNER_EMAIL,
    SEED_OWNER_PASSWORD,
    SEED_SYNC_EXISTING_OWNER,
  } = parsed.data;
  const syncExistingOwner =
    SEED_SYNC_EXISTING_OWNER === 'true' || process.argv.includes('--sync-owner');

  await connectDatabase({ uri: MONGODB_URI, dbName: MONGODB_DB_NAME });
  try {
    await Promise.all([
      AdminModel.syncIndexes(),
      SettingsModel.syncIndexes(),
      AvailabilityRuleModel.syncIndexes(),
    ]);

    const passwordService = new PasswordService();
    const passwordHash = await passwordService.hashPassword(SEED_OWNER_PASSWORD);

    const result = await seedInitialDatabase({
      fullName: SEED_OWNER_NAME,
      userId: SEED_OWNER_USER_ID,
      email: SEED_OWNER_EMAIL || undefined,
      passwordHash,
      syncExistingOwner,
    });

    console.info('Database seed completed:', {
      database: MONGODB_DB_NAME,
      settingsCreated: result.settingsCreated,
      availabilityCreated: result.availabilityCreated,
      ownerAction: result.ownerAction,
      ownerUserId: result.ownerUserId,
    });
  } finally {
    await disconnectDatabase();
  }
}

runSeed().catch((error) => {
  console.error('Database seed failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
