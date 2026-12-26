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
