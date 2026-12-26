import { connectDatabase, disconnectDatabase } from '@shyama/database';
import { loadEnv } from './config/env';
import { buildApp } from './app';

async function start(): Promise<void> {
  const env = loadEnv();

  if (env.MONGODB_URI) {
    await connectDatabase({
      uri: env.MONGODB_URI,
      dbName: env.MONGODB_DB_NAME,
    });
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
