import mongoose, { type ClientSession, type Connection } from 'mongoose';
import { DATABASE_ENVIRONMENTS } from './constants';

export type DatabaseHealthState = 'connected' | 'disconnected' | 'unconfigured';

export interface ConnectDatabaseOptions {
  uri: string;
  dbName?: string;
}

let activeConnectionPromise: Promise<Connection> | null = null;

/**
 * Establishes and caches a singleton Mongoose connection suitable for Fastify on Render
 * and serverless/CLI environments without opening duplicate connection pools.
 */
export async function connectDatabase(options: ConnectDatabaseOptions): Promise<Connection> {
  const trimmedUri = options.uri.trim();
  if (!trimmedUri) {
    throw new Error('MONGODB_URI must be provided before connecting to MongoDB');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!activeConnectionPromise) {
    const dbName = options.dbName?.trim() || resolveDatabaseName(process.env.NODE_ENV);
    activeConnectionPromise = mongoose
      .connect(trimmedUri, {
        dbName,
        maxPoolSize: 10,
        minPoolSize: 1,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 30000,
      })
      .then((instance) => instance.connection)
      .catch((error: unknown) => {
        activeConnectionPromise = null;
        throw error;
      });
  }

  return activeConnectionPromise;
}

/**
 * Cleanly closes the active Mongoose connection and resets connection state.
 */
export async function disconnectDatabase(): Promise<void> {
  activeConnectionPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

/**
 * Reports non-blocking MongoDB readiness for `/api/v1/health`.
 */
export function getDatabaseHealth(configuredUri: string): DatabaseHealthState {
  if (!configuredUri.trim()) {
    return 'unconfigured';
  }
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}

/**
 * Runs work inside a MongoDB ACID transaction when supported by the topology (Atlas replica set),
 * falling back cleanly on standalone topologies where multi-document transactions are unsupported.
 */
export async function withOptionalTransaction<T>(
  work: (session: ClientSession | null) => Promise<T>
): Promise<T> {
  const client = mongoose.connection.getClient() as unknown as {
    topology?: { description?: { type?: string } };
  };
  if (client?.topology?.description?.type === 'Single') {
    return await work(null);
  }

  const session = await mongoose.startSession();
  try {
    let result: T | undefined;
    try {
      await session.withTransaction(async () => {
        result = await work(session);
      });
      return result as T;
    } catch (error: unknown) {
      const errObj = error as {
        message?: string;
        code?: number;
        originalError?: { code?: number; message?: string };
      };
      const message = `${errObj?.message ?? ''} ${errObj?.originalError?.message ?? ''}`;
      const isStandaloneUnsupported =
        errObj?.code === 20 ||
        errObj?.originalError?.code === 20 ||
        message.includes('Transaction numbers are only allowed on a replica set member') ||
        message.includes('does not support transactions') ||
        message.includes('does not support retryable writes');
      if (isStandaloneUnsupported) {
        return await work(null);
      }
      throw error;
    }
  } finally {
    await session.endSession();
  }
}

export function resolveDatabaseName(nodeEnv: string | undefined): string {
  if (nodeEnv === 'production') return DATABASE_ENVIRONMENTS.production;
  if (nodeEnv === 'test') return 'shyama_test';
  return DATABASE_ENVIRONMENTS.development;
}
