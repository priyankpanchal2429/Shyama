export const DEFAULT_DATABASE_NAME = 'shyama' as const;

export const DATABASE_ENVIRONMENTS = {
  development: DEFAULT_DATABASE_NAME,
  staging: DEFAULT_DATABASE_NAME,
  production: DEFAULT_DATABASE_NAME,
} as const;

export type DatabaseEnvironment = keyof typeof DATABASE_ENVIRONMENTS;

export interface DatabaseConfig {
  uri: string;
  dbName: string;
}
