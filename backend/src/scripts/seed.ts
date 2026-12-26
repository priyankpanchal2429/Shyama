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
import { passwordSchema } from '@shyama/shared';
import { PasswordService } from '../services/password.service';

const seedEnvSchema = z.object({
  MONGODB_URI: z.string().trim().min(1, 'MONGODB_URI is required to run the database seeder'),
  MONGODB_DB_NAME: z.string().trim().min(1).default('shyama_dev'),
  SEED_OWNER_NAME: z.string().trim().min(2, 'SEED_OWNER_NAME must be at least 2 characters'),
  SEED_OWNER_EMAIL: z.string().trim().toLowerCase().email('SEED_OWNER_EMAIL must be valid'),
  SEED_OWNER_PASSWORD: passwordSchema,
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
    SEED_OWNER_EMAIL,
    SEED_OWNER_PASSWORD,
  } = parsed.data;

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
      email: SEED_OWNER_EMAIL,
      passwordHash,
    });

    console.info('Database seed completed:', {
      database: MONGODB_DB_NAME,
      settingsCreated: result.settingsCreated,
      availabilityCreated: result.availabilityCreated,
      ownerAction: result.ownerAction,
      ownerEmail: result.ownerEmail,
    });
  } finally {
    await disconnectDatabase();
  }
}

runSeed().catch((error) => {
  console.error('Database seed failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
