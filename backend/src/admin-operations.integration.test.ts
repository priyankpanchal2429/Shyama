import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  AppointmentModel,
  CategoryModel,
  connectDatabase,
  disconnectDatabase,
  EnquiryModel,
  InventoryModel,
  NailServiceModel,
  PopUpEventModel,
  ProductModel,
  seedInitialDatabase,
  StockMovementModel,
  UserModel,
} from '@shyama/database';
import { buildApp } from './app';
import { loadEnv } from './config/env';
import { PasswordService } from './services/password.service';

let mongod: MongoMemoryServer;
let mongoUri = '';
let ownerCookie = '';
let staffCookie = '';
let productId = '';
let variantId = '';
let customerId = '';
let serviceId = '';

before(async () => {
  mongod = await MongoMemoryServer.create();
  mongoUri = mongod.getUri();
  await connectDatabase({ uri: mongoUri, dbName: 'shyama_test' });
  await Promise.all([
    CategoryModel.syncIndexes(),
    ProductModel.syncIndexes(),
    InventoryModel.syncIndexes(),
    StockMovementModel.syncIndexes(),
    AppointmentModel.syncIndexes(),
    PopUpEventModel.syncIndexes(),
  ]);

  const pw = new PasswordService();
  await seedInitialDatabase({
    fullName: 'Shyama Owner',
    email: 'owner@shyamanailsandjewels.com',
    passwordHash: await pw.hashPassword('OwnerPass#123'),
  });

  const cat = await CategoryModel.create({ name: 'Bracelets', slug: 'bracelets', sortOrder: 1 });
  const prod = await ProductModel.create({
    name: 'Zoya Cuff',
    slug: 'zoya-cuff',
    description: '18K Gold-Plated sculptural cuff',
    collectionName: '18K Gold-Plated Jewellery',
    categoryId: cat._id,
    variants: [{ sku: 'SHY-BRC-01', label: 'Adjustable', priceInr: 1499, isActive: true }],
    isPublished: true,
    isArchived: false,
  });
  productId = prod._id.toString();
  variantId = prod.variants[0]!._id.toString();

  await InventoryModel.create({
    productId: prod._id,
    variantId: prod.variants[0]!._id,
    locationType: 'studio',
    locationId: 'main-studio',
    quantity: 5,
    lowStockThreshold: 2,
  });

  const customer = await UserModel.create({
    fullName: 'Diya Kulkarni',
    phoneNumber: '+919855556666',
    dateOfBirth: '1997-07-07',
    passwordHash: await pw.hashPassword('CustPass#123'),
    isPhoneVerified: true,
    isActive: true,
  });
  customerId = customer._id.toString();

  const svc = await NailServiceModel.create({
    name: 'French Velvet Manicure',
    category: 'Manicure & Care',
    description: 'Signature sheer manicure',
    priceInr: 1600,
    durationMinutes: 60,
    isAvailable: true,
    isPublished: true,
  });
  serviceId = svc._id.toString();

  const env = loadEnv({
    NODE_ENV: 'test',
    LOG_LEVEL: 'silent',
    MONGODB_URI: mongoUri,
    MONGODB_DB_NAME: 'shyama_test',
    JWT_ACCESS_SECRET: 'test-jwt-access-secret-at-least-32-characters',
    OTP_PROVIDER: 'dev',
  });
  const app = await buildApp(env);

  const pickCookie = (raw: string | string[] | undefined, name: string): string => {
    const list = Array.isArray(raw) ? raw : raw ? [raw] : [];
    const found = list.find((c) => c.startsWith(`${name}=`));
    assert.ok(found);
    return found.split(';')[0]!;
  };

  const loginOwner = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { email: 'owner@shyamanailsandjewels.com', password: 'OwnerPass#123' },
  });
  ownerCookie = pickCookie(loginOwner.headers['set-cookie'], 'shyama_admin_sid');

  await app.inject({
    method: 'POST',
    url: '/api/v1/admin/users',
    headers: { cookie: ownerCookie },
    payload: {
      fullName: 'Desk Staff',
      email: 'desk@shyamanailsandjewels.com',
      password: 'Staff#Pass123',
      role: 'Staff',
    },
  });

  const loginStaff = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/auth/login',
    payload: { email: 'desk@shyamanailsandjewels.com', password: 'Staff#Pass123' },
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

test('Inventory adjustments enforce atomic negative-stock guards, log immutable movements, and support pop-up allocation', async () => {
  const app = await buildApp(createEnv());

  // 1. Attempting to deduct more than studio stock (5) fails with 409 INSUFFICIENT_STOCK
  const overDeduct = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/inventory/adjust',
    headers: { cookie: ownerCookie },
    payload: {
      productId,
      variantId,
      movementType: 'stock_out',
      quantityDelta: -6,
      reason: 'Exceeds available studio inventory',
    },
  });
  assert.equal(overDeduct.statusCode, 409);
  assert.equal(overDeduct.json().error.code, 'INSUFFICIENT_STOCK');

  // 2. Concurrent valid +3 and -2 adjustments succeed atomically & leave exact movement ledger
  const [inRes, outRes] = await Promise.all([
    app.inject({
      method: 'POST',
      url: '/api/v1/admin/inventory/adjust',
      headers: { cookie: ownerCookie },
      payload: {
        productId,
        variantId,
        movementType: 'stock_in',
        quantityDelta: 3,
        reason: 'New supplier batch',
      },
    }),
    app.inject({
      method: 'POST',
      url: '/api/v1/admin/inventory/adjust',
      headers: { cookie: ownerCookie },
      payload: {
        productId,
        variantId,
        movementType: 'damaged',
        quantityDelta: -2,
        reason: 'Clasp polish defect',
      },
    }),
  ]);
  assert.equal(inRes.statusCode, 200);
  assert.equal(outRes.statusCode, 200);

  // Net stock: 5 + 3 - 2 = 6
  const invDoc = await InventoryModel.findOne({ productId, variantId, locationType: 'studio' }).lean();
  assert.equal(invDoc?.quantity, 6);

  // 3. Allocate 2 pieces to a Pop-up Event
  const evtRes = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/events',
    headers: { cookie: ownerCookie },
    payload: {
      title: 'Juhu Monsoon Pop-up',
      startDate: '2027-07-10',
      endDate: '2027-07-11',
      startTime: '11:00',
      endTime: '20:00',
      venue: 'Juhu Tara Lawn',
      address: 'Juhu, Mumbai',
      googleMapsUrl: 'https://maps.google.com/?q=Juhu',
      featuredCollections: ['18K Gold-Plated Jewellery'],
      status: 'Upcoming',
      isPublished: true,
    },
  });
  assert.equal(evtRes.statusCode, 201);
  const eventId = evtRes.json().data.event.id as string;

  const allocRes = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/inventory/allocate',
    headers: { cookie: ownerCookie },
    payload: {
      productId,
      variantId,
      eventId,
      quantity: 2,
      reason: 'Stall display units',
    },
  });
  assert.equal(allocRes.statusCode, 200);
  assert.equal(allocRes.json().data.studioQuantity, 4);
  assert.equal(allocRes.json().data.eventQuantity, 2);

  // Verify 4 StockMovement audit records created (+3, -2, -2 alloc_out, +2 alloc_in)
  const movementsRes = await app.inject({
    method: 'GET',
    url: `/api/v1/admin/stock-movements?productId=${productId}`,
    headers: { cookie: ownerCookie },
  });
  assert.equal(movementsRes.statusCode, 200);
  assert.equal(movementsRes.json().data.length, 4);

  await app.close();
});

test('Appointment approval rechecks overlapping Confirmed bookings; Enquiry, Gallery, and Settings update cleanly', async () => {
  const app = await buildApp(createEnv());

  // Seed two overlapping Pending requests at 16:00-17:00 IST
  const [appt1, appt2] = await AppointmentModel.create([
    {
      customerId,
      serviceId,
      startAt: new Date('2027-06-15T16:00:00+05:30'),
      endAt: new Date('2027-06-15T17:00:00+05:30'),
      status: 'Pending',
    },
    {
      customerId,
      serviceId,
      startAt: new Date('2027-06-15T16:30:00+05:30'),
      endAt: new Date('2027-06-15T17:30:00+05:30'),
      status: 'Pending',
    },
  ]);

  // Approve first request -> Confirmed
  const approve1 = await app.inject({
    method: 'PATCH',
    url: `/api/v1/admin/appointments/${appt1!._id.toString()}/status`,
    headers: { cookie: ownerCookie },
    payload: { status: 'Confirmed', adminNotes: 'Room 1 assigned' },
  });
  assert.equal(approve1.statusCode, 200);
  assert.equal(approve1.json().data.appointment.status, 'Confirmed');

  // Approving overlapping second request must fail with 409 APPOINTMENT_CONFLICT
  const approve2 = await app.inject({
    method: 'PATCH',
    url: `/api/v1/admin/appointments/${appt2!._id.toString()}/status`,
    headers: { cookie: ownerCookie },
    payload: { status: 'Confirmed' },
  });
  assert.equal(approve2.statusCode, 409);
  assert.equal(approve2.json().error.code, 'APPOINTMENT_CONFLICT');

  // Proposing alternative slot for appt2 sets Reschedule Requested
  const propose2 = await app.inject({
    method: 'PATCH',
    url: `/api/v1/admin/appointments/${appt2!._id.toString()}/status`,
    headers: { cookie: ownerCookie },
    payload: {
      status: 'Reschedule Requested',
      proposedDate: '2027-06-15',
      proposedStartTime: '17:30',
      adminNotes: 'Moved 1 hour later',
    },
  });
  assert.equal(propose2.statusCode, 200);
  assert.equal(propose2.json().data.appointment.status, 'Reschedule Requested');

  // Enquiry status & internal notes update
  const enq = await EnquiryModel.create({
    referenceCode: 'ENQ-20270615-TEST',
    productId,
    productName: 'Zoya Cuff',
    sku: 'SHY-BRC-01',
    variantLabel: 'Adjustable',
    priceInr: 1499,
    productUrl: 'https://shyama-theta.vercel.app/jewellery/zoya-cuff',
    status: 'New',
  });
  const enqUpdate = await app.inject({
    method: 'PATCH',
    url: `/api/v1/admin/enquiries/${enq._id.toString()}`,
    headers: { cookie: staffCookie },
    payload: { status: 'Contacted', internalNotes: 'Sent live video on WhatsApp' },
  });
  assert.equal(enqUpdate.statusCode, 200);
  assert.equal(enqUpdate.json().data.enquiry.status, 'Contacted');

  // Gallery item CRUD
  const galCreate = await app.inject({
    method: 'POST',
    url: '/api/v1/admin/gallery',
    headers: { cookie: ownerCookie },
    payload: {
      title: 'Pop-up Jewellery Tray',
      category: 'Pop-up Events',
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/tray.jpg',
      isPublished: true,
    },
  });
  assert.equal(galCreate.statusCode, 201);

  // Staff cannot edit Business Settings (settings:manage denied)
  const staffSettings = await app.inject({
    method: 'PUT',
    url: '/api/v1/admin/settings',
    headers: { cookie: staffCookie },
    payload: {
      businessName: 'Hack Name',
      logoUrl: '/brand/logo-placeholder.svg',
      whatsappNumber: '+919999999999',
      studioAddress: 'Mumbai',
      contactPhone: '+919999999999',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      allowInternationalPhones: false,
      allowNegativeInventory: false,
      socialLinks: {},
    },
  });
  assert.equal(staffSettings.statusCode, 403);

  // Owner updates Business Settings cleanly
  const ownerSettings = await app.inject({
    method: 'PUT',
    url: '/api/v1/admin/settings',
    headers: { cookie: ownerCookie },
    payload: {
      businessName: 'Shyama Nails & Jewels',
      logoUrl: '/brand/logo-placeholder.svg',
      whatsappNumber: '+919820012345',
      studioAddress: 'Bandra West Studio, Mumbai',
      contactPhone: '+919820012345',
      timezone: 'Asia/Kolkata',
      currency: 'INR',
      allowInternationalPhones: true,
      allowNegativeInventory: false,
      socialLinks: { instagram: 'https://instagram.com/shyamanails' },
    },
  });
  assert.equal(ownerSettings.statusCode, 200);
  assert.equal(ownerSettings.json().data.settings.whatsappNumber, '+919820012345');

  await app.close();
});
