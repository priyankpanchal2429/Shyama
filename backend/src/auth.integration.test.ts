import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  AdminModel,
  connectDatabase,
  disconnectDatabase,
  OtpVerificationModel,
  seedInitialDatabase,
  StoreModel,
  UserModel,
} from '@shyama/database';
import { buildApp } from './app';
import { loadEnv } from './config/env';
import { PasswordService } from './services/password.service';

let mongod: MongoMemoryServer;
let mongoUri = '';

function extractCookie(setCookieHeaders: string | string[] | undefined, cookieName: string): string {
  const list = Array.isArray(setCookieHeaders)
    ? setCookieHeaders
    : setCookieHeaders
      ? [setCookieHeaders]
      : [];
  const match = list.find((item) => item.startsWith(`${cookieName}=`));
  assert.ok(match, `Expected Set-Cookie header for ${cookieName}`);
  return match.split(';')[0]!;
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  mongoUri = mongod.getUri();
  await connectDatabase({ uri: mongoUri, dbName: 'shyama_test' });
  await Promise.all([
    UserModel.syncIndexes(),
    AdminModel.syncIndexes(),
    OtpVerificationModel.syncIndexes(),
    StoreModel.syncIndexes(),
  ]);

  const passwordHash = await new PasswordService().hashPassword('OwnerPass#123');
  await seedInitialDatabase({
    fullName: 'Shyama Owner',
    userId: 'krishna',
    passwordHash,
  });
});

after(async () => {
  await disconnectDatabase();
  if (mongod) {
    await mongod.stop();
  }
});

function createTestEnv() {
  return loadEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    MONGODB_URI: mongoUri,
    MONGODB_DB_NAME: 'shyama_test',
    JWT_ACCESS_SECRET: 'test-jwt-access-secret-at-least-32-characters',
    OTP_PROVIDER: 'dev',
    RATE_LIMIT_MAX: '500',
  });
}

test('Customer OTP-gated registration, profile update, login, and password recovery work end-to-end', async () => {
  const dispatchedOtps: string[] = [];
  const app = await buildApp(createTestEnv(), {
    onDevOtpDispatched: (payload) => dispatchedOtps.push(payload.code),
  });

  // 1. International phone rejected while Settings.allowInternationalPhones is false
  const intlReject = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/register/request-otp',
    payload: {
      fullName: 'Ananya Verma',
      phoneNumber: '+14155552671',
      dateOfBirth: '14-08-1998',
      password: 'Customer#Password1',
    },
  });
  assert.equal(intlReject.statusCode, 400);

  // 2. Request OTP for Indian mobile number — User account must NOT be created yet
  const reqOtpRes = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/register/request-otp',
    payload: {
      fullName: 'Ananya Verma',
      userId: 'ananya_verma',
      phoneNumber: '9876543210',
      dateOfBirth: '14-08-1998',
      password: 'Customer#Password1',
    },
  });
  assert.equal(reqOtpRes.statusCode, 200);
  const otpCode = dispatchedOtps.at(-1);
  assert.ok(otpCode && /^\d{6}$/.test(otpCode));

  const userCountBeforeVerify = await UserModel.countDocuments({ phoneNumber: '+919876543210' });
  assert.equal(userCountBeforeVerify, 0);

  // 3. Invalid OTP must fail cleanly without creating user
  const wrongOtpRes = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/register/verify-otp',
    payload: {
      phoneNumber: '+919876543210',
      purpose: 'register',
      code: '000000',
    },
  });
  assert.equal(wrongOtpRes.statusCode, 400);
  assert.equal(wrongOtpRes.json().error.code, 'OTP_INVALID');

  // 4. Valid OTP creates verified User and sets customer HttpOnly cookie
  const verifyRes = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/register/verify-otp',
    payload: {
      phoneNumber: '+919876543210',
      purpose: 'register',
      code: otpCode,
    },
  });
  assert.equal(verifyRes.statusCode, 201);
  const verifyBody = verifyRes.json();
  assert.equal(verifyBody.data.user.phoneNumber, '+919876543210');
  assert.equal(verifyBody.data.user.userId, 'ananya_verma');
  assert.equal(verifyBody.data.user.dateOfBirth, '1998-08-14');
  assert.equal('passwordHash' in verifyBody.data.user, false);

  const customerCookie = extractCookie(verifyRes.headers['set-cookie'], 'shyama_customer_sid');

  // 5. Customer updates profile
  const patchRes = await app.inject({
    method: 'PATCH',
    url: '/api/v1/users/me',
    headers: { cookie: customerCookie },
    payload: { fullName: 'Ananya Sharma' },
  });
  assert.equal(patchRes.statusCode, 200);
  assert.equal(patchRes.json().data.user.fullName, 'Ananya Sharma');

  // 6. Customer session must NOT authenticate on Admin routes
  const crossScopeRes = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/auth/me',
    headers: { cookie: customerCookie },
  });
  assert.equal(crossScopeRes.statusCode, 401);

  // 7. Forgot-password OTP recovery
  const resetReqRes = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/forgot-password/request-otp',
    payload: { phoneNumber: '+919876543210', purpose: 'password_reset' },
  });
  assert.equal(resetReqRes.statusCode, 200);
  const resetOtp = dispatchedOtps.at(-1)!;

  const resetRes = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/forgot-password/reset',
    payload: {
      phoneNumber: '+919876543210',
      code: resetOtp,
      newPassword: 'Updated#Password2',
    },
  });
  assert.equal(resetRes.statusCode, 200);

  const oldPassLogin = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: { phoneNumber: '+919876543210', password: 'Customer#Password1' },
  });
  assert.equal(oldPassLogin.statusCode, 401);

  const newPassLogin = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: { phoneNumber: '+919876543210', password: 'Updated#Password2' },
  });
  assert.equal(newPassLogin.statusCode, 200);

  // Customer can also sign in using User ID + Password directly
  const userIdLogin = await app.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: { userId: 'ananya_verma', password: 'Updated#Password2' },
  });
  assert.equal(userIdLogin.statusCode, 200);

  await app.close();
});

test('Admin login, RBAC enforcement, session isolation, and last-Owner safeguards work cleanly', async () => {
  const app = await buildApp(createTestEnv());

  // 1. Seeded Owner logs in
  const ownerLogin = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { userId: 'krishna', password: 'OwnerPass#123' },
  });
  assert.equal(ownerLogin.statusCode, 200);
  const ownerId = ownerLogin.json().data.admin.id as string;
  const ownerCookie = extractCookie(ownerLogin.headers['set-cookie'], 'shyama_admin_sid');

  // 2. Admin session must NOT authenticate on Customer routes
  const adminOnCustomer = await app.inject({
    method: 'GET',
    url: '/api/v1/auth/me',
    headers: { cookie: ownerCookie },
  });
  assert.equal(adminOnCustomer.statusCode, 401);

  // 3. Owner cannot disable or demote the sole active Owner
  const demoteLastOwner = await app.inject({
    method: 'PATCH',
    url: `/api/v1/admin/users/${ownerId}`,
    headers: { cookie: ownerCookie },
    payload: { role: 'Administrator' },
  });
  assert.equal(demoteLastOwner.statusCode, 409);

  // 4. Owner creates Staff admin
  const createStaff = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/users',
    headers: { cookie: ownerCookie },
    payload: {
      fullName: 'Studio Staff',
      userId: 'studio_staff',
      password: 'Staff#Password1',
      role: 'Staff',
    },
  });
  assert.equal(createStaff.statusCode, 201);

  // 5. Staff logs in and is denied admins:read & admins:manage endpoints
  const staffLogin = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { userId: 'studio_staff', password: 'Staff#Password1' },
  });
  assert.equal(staffLogin.statusCode, 200);
  const staffCookie = extractCookie(staffLogin.headers['set-cookie'], 'shyama_admin_sid');

  const staffListAdmins = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/users',
    headers: { cookie: staffCookie },
  });
  assert.equal(staffListAdmins.statusCode, 403);
  assert.equal(staffListAdmins.json().error.code, 'FORBIDDEN');

  await app.close();
});

test('Admin login enforces route-level rate limiting', async () => {
  const app = await buildApp(createTestEnv(), { adminLoginRateLimitMax: 2 });

  for (let i = 0; i < 2; i += 1) {
    const res = await app.inject({
      method: 'POST',
      url: '/api/v1/admin/auth/login',
      payload: { userId: 'krishna', password: 'Wrong#Password1' },
    });
    assert.equal(res.statusCode, 401);
  }

  const rateLimited = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { userId: 'krishna', password: 'Wrong#Password1' },
  });
  assert.equal(rateLimited.statusCode, 429);
  assert.equal(rateLimited.json().error.code, 'RATE_LIMITED');

  await app.close();
});
