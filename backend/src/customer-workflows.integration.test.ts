import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  AppointmentModel,
  AvailabilityRuleModel,
  CategoryModel,
  connectDatabase,
  disconnectDatabase,
  EnquiryModel,
  InventoryModel,
  NailServiceModel,
  ProductModel,
  seedInitialDatabase,
  SettingsModel,
  UserModel,
  WishlistModel,
} from '@shyama/database';
import { buildApp } from './app';
import { loadEnv } from './config/env';
import { PasswordService } from './services/password.service';

let mongod: MongoMemoryServer;
let mongoUri = '';
let serviceId = '';
let productId = '';
let variantId = '';
let customerCookie = '';
let secondCustomerCookie = '';
let futureSaturdayStr = '';

function getNextSaturdayYyyyMmDd(): string {
  const now = new Date();
  const future = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 7));
  while (future.getUTCDay() !== 6) {
    future.setUTCDate(future.getUTCDate() + 1);
  }
  return future.toISOString().slice(0, 10);
}

before(async () => {
  mongod = await MongoMemoryServer.create();
  mongoUri = mongod.getUri();
  await connectDatabase({ uri: mongoUri, dbName: 'shyama_test' });
  await Promise.all([
    UserModel.syncIndexes(),
    AppointmentModel.syncIndexes(),
    WishlistModel.syncIndexes(),
    EnquiryModel.syncIndexes(),
    InventoryModel.syncIndexes(),
  ]);

  const pw = new PasswordService();
  await seedInitialDatabase({
    fullName: 'Shyama Owner',
    email: 'owner@shyamanailsandjewels.com',
    passwordHash: await pw.hashPassword('OwnerPass#123'),
  });

  await SettingsModel.updateOne(
    { singletonKey: 'default' },
    { $set: { whatsappNumber: '+919820011223' } }
  );

  const svc = await NailServiceModel.create({
    name: 'Luxury Bridal Gel Set',
    category: 'Gel Extensions',
    description: '90-minute signature bridal extension session',
    priceInr: 2800,
    durationMinutes: 90,
    images: [],
    isAvailable: true,
    isPublished: true,
    sortOrder: 1,
  });
  serviceId = svc._id.toString();

  const cat = await CategoryModel.create({
    name: 'Rings',
    slug: 'rings',
    sortOrder: 1,
    isActive: true,
  });
  const product = await ProductModel.create({
    name: 'Aurelia Solitaire Ring',
    slug: 'aurelia-solitaire-ring',
    description: 'Anti-tarnish brushed gold ring',
    collectionName: 'Anti-Tarnish Jewellery',
    categoryId: cat._id,
    images: [],
    variants: [{ sku: 'SHY-RNG-101', label: 'Size 6', priceInr: 1199, isActive: true }],
    isPublished: true,
    isArchived: false,
  });
  productId = product._id.toString();
  variantId = product.variants[0]!._id.toString();

  await InventoryModel.create({
    productId: product._id,
    variantId: product.variants[0]!._id,
    locationType: 'studio',
    locationId: 'main-studio',
    quantity: 10,
    lowStockThreshold: 2,
  });

  futureSaturdayStr = getNextSaturdayYyyyMmDd();

  // Confirm an appointment at 11:00–12:30 IST so overlapping slots get filtered out
  const user1 = await UserModel.create({
    fullName: 'Priya Shah',
    phoneNumber: '+919811111111',
    dateOfBirth: '1996-02-11',
    passwordHash: await pw.hashPassword('CustPass#123'),
    isPhoneVerified: true,
    isActive: true,
  });
  const user2 = await UserModel.create({
    fullName: 'Meera Joshi',
    phoneNumber: '+919822222222',
    dateOfBirth: '1995-09-20',
    passwordHash: await pw.hashPassword('CustPass#123'),
    isPhoneVerified: true,
    isActive: true,
  });

  await AppointmentModel.create({
    customerId: user2._id,
    serviceId: svc._id,
    startAt: new Date(`${futureSaturdayStr}T11:00:00+05:30`),
    endAt: new Date(`${futureSaturdayStr}T12:30:00+05:30`),
    status: 'Confirmed',
  });

  // Ensure unavailable date can be verified later without modifying global default
  await AvailabilityRuleModel.updateOne(
    { singletonKey: 'default' },
    { $push: { unavailableDates: { date: '2028-01-01', reason: 'New Year Holiday' } } }
  );

  const env = loadEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    MONGODB_URI: mongoUri,
    MONGODB_DB_NAME: 'shyama_test',
    JWT_ACCESS_SECRET: 'test-jwt-access-secret-at-least-32-characters',
    OTP_PROVIDER: 'dev',
  });
  const tempApp = await buildApp(env);

  const pickCookie = (raw: string | string[] | undefined, name: string): string => {
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const found = list.find((c) => c.startsWith(`${name}=`));
    assert.ok(found, `Expected cookie ${name}`);
    return found.split(';')[0]!;
  };

  const l1 = await tempApp.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: { phoneNumber: user1.phoneNumber, password: 'CustPass#123' },
  });
  assert.equal(l1.statusCode, 200);
  customerCookie = pickCookie(l1.headers['set-cookie'], 'shyama_customer_sid');

  const l2 = await tempApp.inject({
    method: 'POST',
    url: '/api/v1/auth/login',
    payload: { phoneNumber: user2.phoneNumber, password: 'CustPass#123' },
  });
  assert.equal(l2.statusCode, 200);
  secondCustomerCookie = pickCookie(l2.headers['set-cookie'], 'shyama_customer_sid');

  await tempApp.close();
});

after(async () => {
  await disconnectDatabase();
  if (mongod) await mongod.stop();
});

function createEnv() {
  return loadEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    MONGODB_URI: mongoUri,
    MONGODB_DB_NAME: 'shyama_test',
    JWT_ACCESS_SECRET: 'test-jwt-access-secret-at-least-32-characters',
    OTP_PROVIDER: 'dev',
  });
}

test('Availability slots respect breaks, holidays, and Confirmed appointment overlaps; booking stays Pending and customer-scoped', async () => {
  const app = await buildApp(createEnv());

  // 1. Holiday date returns zero slots
  const holidayRes = await app.inject({
    method: 'GET',
    url: `/api/v1/availability/slots?date=2028-01-01&serviceId=${serviceId}`,
  });
  assert.equal(holidayRes.statusCode, 200);
  assert.equal(holidayRes.json().data.length, 0);

  // 2. Saturday excludes 11:00 (confirmed 11:00-12:30 overlap) and 13:00-14:30 (lunch break 14:00-14:45)
  const slotsRes = await app.inject({
    method: 'GET',
    url: `/api/v1/availability/slots?date=${futureSaturdayStr}&serviceId=${serviceId}`,
  });
  assert.equal(slotsRes.statusCode, 200);
  const startTimes = (slotsRes.json().data as Array<{ startTime: string }>).map((s) => s.startTime);
  assert.equal(startTimes.includes('11:00'), false);
  assert.equal(startTimes.includes('13:00'), false);
  assert.equal(startTimes.includes('15:00'), true);

  // 3. Attempting to book overlapping confirmed slot returns 409 APPOINTMENT_CONFLICT
  const conflictRes = await app.inject({
    method: 'POST',
    url: '/api/v1/appointments',
    headers: { cookie: customerCookie },
    payload: { serviceId, date: futureSaturdayStr, slotStartTime: '11:30' },
  });
  assert.equal(conflictRes.statusCode, 409);
  assert.equal(conflictRes.json().error.code, 'APPOINTMENT_CONFLICT');

  // 4. Booking open slot (15:00) creates Pending appointment (never auto-confirmed)
  const createRes = await app.inject({
    method: 'POST',
    url: '/api/v1/appointments',
    headers: { cookie: customerCookie },
    payload: {
      serviceId,
      date: futureSaturdayStr,
      slotStartTime: '15:00',
      customerNotes: 'Subtle pearl accent requested',
    },
  });
  assert.equal(createRes.statusCode, 201);
  const createdId = createRes.json().data.appointment.id as string;
  assert.equal(createRes.json().data.appointment.status, 'Pending');

  // 5. Customer 2 cannot cancel Customer 1 appointment
  const forbiddenCancel = await app.inject({
    method: 'PATCH',
    url: `/api/v1/appointments/${createdId}/cancel`,
    headers: { cookie: secondCustomerCookie },
  });
  assert.equal(forbiddenCancel.statusCode, 404);

  // 6. Customer 1 cancels own appointment cleanly
  const cancelRes = await app.inject({
    method: 'PATCH',
    url: `/api/v1/appointments/${createdId}/cancel`,
    headers: { cookie: customerCookie },
  });
  assert.equal(cancelRes.statusCode, 200);
  assert.equal(cancelRes.json().data.appointment.status, 'Cancelled');

  await app.close();
});

test('Wishlist CRUD and WhatsApp enquiries persist cleanly without reducing inventory', async () => {
  const app = await buildApp(createEnv());

  // 1. Add and list wishlist item for Customer 1
  const addWish = await app.inject({
    method: 'POST',
    url: '/api/v1/wishlist',
    headers: { cookie: customerCookie },
    payload: { productId },
  });
  assert.equal(addWish.statusCode, 201);

  const listWish = await app.inject({
    method: 'GET',
    url: '/api/v1/wishlist',
    headers: { cookie: customerCookie },
  });
  assert.equal(listWish.statusCode, 200);
  assert.equal(listWish.json().data.length, 1);
  assert.equal(listWish.json().data[0].product.slug, 'aurelia-solitaire-ring');

  // 2. Guest enquiry records cleanly without customer fields and never reduces inventory
  const guestEnq = await app.inject({
    method: 'POST',
    url: '/api/v1/enquiries',
    payload: {
      productId,
      variantId,
      productUrl: 'https://shyama-theta.vercel.app/jewellery/aurelia-solitaire-ring',
    },
  });
  assert.equal(guestEnq.statusCode, 201);
  assert.equal(guestEnq.json().data.enquiry.sku, 'SHY-RNG-101');
  assert.equal('customerId' in guestEnq.json().data.enquiry, false);
  assert.match(guestEnq.json().data.whatsappUrl as string, /^https:\/\/wa\.me\/919820011223\?text=/);

  // 3. Authenticated enquiry attaches customer details and appears under /enquiries/me
  const authEnq = await app.inject({
    method: 'POST',
    url: '/api/v1/enquiries',
    headers: { cookie: customerCookie },
    payload: {
      productId,
      variantId,
      productUrl: 'https://shyama-theta.vercel.app/jewellery/aurelia-solitaire-ring',
    },
  });
  assert.equal(authEnq.statusCode, 201);
  assert.equal(authEnq.json().data.enquiry.customerName, 'Priya Shah');

  const myEnqRes = await app.inject({
    method: 'GET',
    url: '/api/v1/enquiries/me',
    headers: { cookie: customerCookie },
  });
  assert.equal(myEnqRes.statusCode, 200);
  assert.equal(myEnqRes.json().data.length, 1);

  // Confirm inventory was NEVER reduced by WhatsApp enquiries
  const invAfter = await InventoryModel.findOne({ productId, variantId }).lean();
  assert.equal(invAfter?.quantity, 10);

  // 4. Remove wishlist item
  const removeWish = await app.inject({
    method: 'DELETE',
    url: `/api/v1/wishlist/${productId}`,
    headers: { cookie: customerCookie },
  });
  assert.equal(removeWish.statusCode, 200);

  await app.close();
});
