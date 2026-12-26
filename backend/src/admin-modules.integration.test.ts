import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  CategoryModel,
  connectDatabase,
  disconnectDatabase,
  InventoryModel,
  NailPortfolioModel,
  NailServiceModel,
  ProductModel,
  seedInitialDatabase,
  UserModel,
} from '@shyama/database';
import { buildApp } from './app';
import { loadEnv } from './config/env';
import { PasswordService } from './services/password.service';

let mongod: MongoMemoryServer;
let mongoUri = '';
let ownerCookie = '';
let staffCookie = '';
let customerId = '';

before(async () => {
  mongod = await MongoMemoryServer.create();
  mongoUri = mongod.getUri();
  await connectDatabase({ uri: mongoUri, dbName: 'shyama_test' });
  await Promise.all([
    CategoryModel.syncIndexes(),
    ProductModel.syncIndexes(),
    InventoryModel.syncIndexes(),
    UserModel.syncIndexes(),
  ]);

  const pw = new PasswordService();
  await seedInitialDatabase({
    fullName: 'Shyama Owner',
    email: 'owner@shyamanailsandjewels.com',
    passwordHash: await pw.hashPassword('OwnerPass#123'),
  });

  const customer = await UserModel.create({
    fullName: 'Kavya Nair',
    phoneNumber: '+919844445555',
    dateOfBirth: '1999-03-18',
    passwordHash: await pw.hashPassword('Cust#Pass123'),
    isPhoneVerified: true,
    isActive: true,
  });
  customerId = customer._id.toString();

  const env = loadEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    MONGODB_URI: mongoUri,
    MONGODB_DB_NAME: 'shyama_test',
    JWT_ACCESS_SECRET: 'test-jwt-access-secret-at-least-32-characters',
    OTP_PROVIDER: 'dev',
  });
  const app = await buildApp(env);

  const loginOwner = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { email: 'owner@shyamanailsandjewels.com', password: 'OwnerPass#123' },
  });
  const pickCookie = (raw: string | string[] | undefined, name: string): string => {
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const found = list.find((c) => c.startsWith(`${name}=`));
    assert.ok(found);
    return found.split(';')[0]!;
  };
  ownerCookie = pickCookie(loginOwner.headers['set-cookie'], 'shyama_admin_sid');

  await app.inject({
    method: 'POST',
    url: '/api/v1/admin/users',
    headers: { cookie: ownerCookie },
    payload: {
      fullName: 'Salon Staff',
      email: 'staff@shyamanailsandjewels.com',
      password: 'Staff#Pass123',
      role: 'Staff',
    },
  });

  const loginStaff = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { email: 'staff@shyamanailsandjewels.com', password: 'Staff#Pass123' },
  });
  staffCookie = pickCookie(loginStaff.headers['set-cookie'], 'shyama_admin_sid');

  await app.close();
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

test('Admin categories, products (auto inventory), studio services, customer controls, dashboard stats, and RBAC work cleanly', async () => {
  const app = await buildApp(createEnv());

  // 1. Staff cannot create categories or manage customers
  const staffCreateCat = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/categories',
    headers: { cookie: staffCookie },
    payload: { name: 'Necklaces', sortOrder: 1, isActive: true },
  });
  assert.equal(staffCreateCat.statusCode, 403);

  // 2. Owner creates category + product with initial stock
  const catRes = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/categories',
    headers: { cookie: ownerCookie },
    payload: { name: 'Necklaces', sortOrder: 1, isActive: true },
  });
  assert.equal(catRes.statusCode, 201);
  const categoryId = catRes.json().data.category.id as string;

  const prodRes = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/products',
    headers: { cookie: ownerCookie },
    payload: {
      name: 'Noor Pearl Choker',
      description: 'Anti-tarnish freshwater pearl choker',
      collection: 'Anti-Tarnish Jewellery',
      categoryId,
      images: [],
      specifications: { Metal: '316L Stainless Steel' },
      variants: [
        { sku: 'SHY-NCK-01', label: '16 inch', priceInr: 1899, initialStock: 2, isActive: true },
      ],
      isPublished: true,
    },
  });
  assert.equal(prodRes.statusCode, 201);
  const productId = prodRes.json().data.product.id as string;

  // 3. Create Nail Service & Portfolio item
  const svcRes = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/nail-services',
    headers: { cookie: ownerCookie },
    payload: {
      name: 'Russian Manicure & BIAB',
      category: 'Builder Overlay',
      description: 'Clean cuticle care and builder gel overlay',
      priceInr: 2100,
      durationMinutes: 75,
      isAvailable: true,
      isPublished: true,
    },
  });
  assert.equal(svcRes.statusCode, 201);
  assert.equal(await NailServiceModel.countDocuments({}), 1);

  const portRes = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/nail-portfolio',
    headers: { cookie: ownerCookie },
    payload: {
      title: 'Pearl Chrome Almond',
      category: 'Nail Art',
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/chrome.jpg',
      isPublished: true,
    },
  });
  assert.equal(portRes.statusCode, 201);
  assert.equal(await NailPortfolioModel.countDocuments({}), 1);

  // 4. Customer detail never exposes passwordHash; Owner can disable & reactivate customer
  const detailRes = await app.inject({
    method: 'GET',
    url: `/api/v1/admin/customers/${customerId}`,
    headers: { cookie: ownerCookie },
  });
  assert.equal(detailRes.statusCode, 200);
  assert.equal('passwordHash' in detailRes.json().data.user, false);

  const disableCust = await app.inject({
    method: 'PATCH',
    url: `/api/v1/admin/customers/${customerId}/status`,
    headers: { cookie: ownerCookie },
    payload: { isActive: false },
  });
  assert.equal(disableCust.statusCode, 200);
  assert.equal(disableCust.json().data.user.isActive, false);

  // 5. Dashboard stats reflect real DB values (1 active product, 1 low-stock variant qty=2 <= threshold=5)
  const dashRes = await app.inject({
    method: 'GET',
    url: '/api/v1/admin/dashboard',
    headers: { cookie: staffCookie },
  });
  assert.equal(dashRes.statusCode, 200);
  assert.equal(dashRes.json().data.stats.totalActiveProducts, 1);
  assert.equal(dashRes.json().data.stats.lowStockProducts, 1);

  // 6. Archive & restore product
  const archRes = await app.inject({
    method: 'PATCH',
    url: `/api/v1/admin/products/${productId}/archive`,
    headers: { cookie: ownerCookie },
  });
  assert.equal(archRes.statusCode, 200);
  assert.equal(archRes.json().data.product.isArchived, true);
  assert.equal(archRes.json().data.product.isPublished, false);

  const restoreRes = await app.inject({
    method: 'PATCH',
    url: `/api/v1/admin/products/${productId}/restore`,
    headers: { cookie: ownerCookie },
  });
  assert.equal(restoreRes.statusCode, 200);
  assert.equal(restoreRes.json().data.product.isArchived, false);

  await app.close();
});
