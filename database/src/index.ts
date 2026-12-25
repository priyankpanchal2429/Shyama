/**
 * @shyama/database — Phase 1 Database Foundation
 * MongoDB Atlas connection lifecycle, Mongoose schemas, indexes, and CLI seeders
 * will be implemented here in Phase 2.
 */

export const DATABASE_ENVIRONMENTS = {
  development: 'shyama_dev',
  staging: 'shyama_staging',
  production: 'shyama_prod',
} as const;

export type DatabaseEnvironment = keyof typeof DATABASE_ENVIRONMENTS;

export interface DatabaseConfig {
  uri: string;
  dbName: string;
}

export function resolveDatabaseName(nodeEnv: string | undefined): string {
  if (nodeEnv === 'production') return DATABASE_ENVIRONMENTS.production;
  if (nodeEnv === 'test') return 'shyama_test';
  return DATABASE_ENVIRONMENTS.development;
}
