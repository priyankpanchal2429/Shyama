import {
  connectDatabase,
  disconnectDatabase,
  ensureSingletonDefaults,
  seedInitialDatabase,
} from '@shyama/database';
import { adminUserIdSchema, passwordSchema } from '@shyama/shared';
import { loadEnv } from './config/env';
import { buildApp } from './app';
import { PasswordService } from './services/password.service';

async function start(): Promise<void> {
  const env = loadEnv();

  if (env.MONGODB_URI) {
    await connectDatabase({
      uri: env.MONGODB_URI,
      dbName: env.MONGODB_DB_NAME,
    });

    await ensureSingletonDefaults();

    if (env.SEED_OWNER_USER_ID && env.SEED_OWNER_PASSWORD) {
      const validUserId = adminUserIdSchema.safeParse(env.SEED_OWNER_USER_ID);
      const validPassword = passwordSchema.safeParse(env.SEED_OWNER_PASSWORD);
      if (validUserId.success && validPassword.success) {
        const passwordHash = await new PasswordService().hashPassword(validPassword.data);
        await seedInitialDatabase({
          fullName: env.SEED_OWNER_NAME || 'Shyama Owner',
          userId: validUserId.data,
          passwordHash,
          syncExistingOwner: env.SEED_SYNC_EXISTING_OWNER === 'true',
        });
      }
    }
  }

  const app = await buildApp(env);

  const shutdown = async (signal: string): Promise<void> => {
    app.log.info({ signal }, 'Gracefully shutting down Fastify server');
    await app.close();
    await disconnectDatabase();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));

  await app.listen({ port: env.PORT, host: env.HOST });
}

start().catch((error) => {
  console.error('Failed to start shyama-backend:', error);
  process.exit(1);
});
