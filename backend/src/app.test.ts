import assert from 'node:assert/strict';
import test from 'node:test';
import { buildApp } from './app';
import { loadEnv } from './config/env';

test('GET /api/v1/health returns ok status', async () => {
  const env = loadEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    JWT_ACCESS_SECRET: 'test-secret-with-at-least-32-characters-long',
  });
  const app = await buildApp(env);

  const res = await app.inject({ method: 'GET', url: '/api/v1/health' });
  assert.equal(res.statusCode, 200);
  const body = res.json() as { success: boolean; data: { status: string; service: string } };
  assert.equal(body.success, true);
  assert.equal(body.data.status, 'ok');
  assert.equal(body.data.service, 'shyama-backend');

  await app.close();
});

test('loadEnv rejects dev OTP provider in production', () => {
  assert.throws(
    () =>
      loadEnv({
        NODE_ENV: 'production',
        OTP_PROVIDER: 'dev',
        MONGODB_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/shyama',
        JWT_ACCESS_SECRET: 'prod-secret-that-is-sufficiently-long-32chars',
      }),
    /Development OTP adapter is strictly forbidden in production/
  );
});
