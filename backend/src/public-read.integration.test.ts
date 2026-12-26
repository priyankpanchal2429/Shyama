import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { Types } from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  connectDatabase,
  disconnectDatabase,
  NailModel,
  PopUpEventModel,
  ProductModel,
  seedInitialDatabase,
  StoreModel,
} from '@shyama/database';
import { buildApp } from './app';
import { loadEnv } from './config/env';
import { PasswordService } from './services/password.service';

let mongod: MongoMemoryServer;
let mongoUri = '';

before(async () => {
  mongod = await MongoMemoryServer.create();
  mongoUri = mongod.getUri();
  await connectDatabase({ uri: mongoUri, dbName: 'shyama_test' });
  await Promise.all([
    ProductModel.syncIndexes(),
    NailModel.syncIndexes(),
    PopUpEventModel.syncIndexes(),
    StoreModel.syncIndexes(),
  ]);

  const ownerHash = await new PasswordService().hashPassword('OwnerPass#123');
  await seedInitialDatabase({
    fullName: 'Shyama Owner',
    userId: 'krishna',
    passwordHash: ownerHash,
  });

  const earringsCatId = new Types.ObjectId();
  const inactiveCatId = new Types.ObjectId();

  await StoreModel.updateOne(
    { singletonKey: 'default' },
    {
      $set: {
        categories: [
          { _id: earringsCatId, name: 'Earrings', slug: 'earrings', sortOrder: 1, isActive: true },
          { _id: inactiveCatId, name: 'Hidden', slug: 'hidden', sortOrder: 2, isActive: false },
        ],
        gallery: [
          {
            _id: new Types.ObjectId(),
            title: 'Gold Leaf Close-up',
            category: 'Jewellery',
            imageUrl: 'https://res.cloudinary.com/demo/image/upload/gallery.jpg',
            sortOrder: 1,
            isPublished: true,
          },
        ],
      },
    }
  );

  await ProductModel.create({
    name: 'Kundan Dew Hoops',
    slug: 'kundan-dew-hoops',
    description: '18K Gold-Plated everyday hoops',
    collectionName: '18K Gold-Plated Jewellery',
    categoryId: earringsCatId,
    images: ['https://res.cloudinary.com/demo/image/upload/hoops.jpg'],
    specifications: new Map([['Finish', '18K Gold-Plated']]),
    variants: [
      {
        sku: 'SHY-EAR-001-S',
        label: 'Small',
        priceInr: 1299,
        salePriceInr: 999,
        isActive: true,
        studioQuantity: 3,
        lowStockThreshold: 5,
      },
      {
        sku: 'SHY-EAR-001-M',
        label: 'Medium',
        priceInr: 1499,
        isActive: true,
        studioQuantity: 0,
        lowStockThreshold: 5,
      },
      {
        sku: 'SHY-EAR-001-OFF',
        label: 'Discontinued',
        priceInr: 900,
        isActive: false,
        studioQuantity: 5,
        lowStockThreshold: 5,
      },
    ],
    isPublished: true,
    isArchived: false,
  });

  // Draft product must stay hidden from public endpoints
  await ProductModel.create({
    name: 'Draft Ring',
    slug: 'draft-ring',
    description: 'Not yet published',
    collectionName: 'Anti-Tarnish Jewellery',
    categoryId: inactiveCatId,
    images: [],
    variants: [{ sku: 'SHY-RNG-999', label: 'Size 6', priceInr: 899, isActive: true }],
    isPublished: false,
    isArchived: false,
  });

  await NailModel.create([
    {
      kind: 'service',
      name: 'Glazed Almond Gel Set',
      category: 'Gel Extensions',
      description: 'Soft sheer pink chrome gel extensions',
      priceInr: 2200,
      durationMinutes: 90,
      images: [],
      isAvailable: true,
      isPublished: true,
      sortOrder: 1,
    },
    {
      kind: 'service',
      name: 'Internal Test Service',
      category: 'Nail Art',
      description: 'Draft service',
      priceInr: 500,
      durationMinutes: 30,
      images: [],
      isAvailable: false,
      isPublished: false,
      sortOrder: 2,
    },
    {
      kind: 'portfolio',
      title: 'Botanical Gold Foil Set',
      category: 'Nail Art',
      imageUrl: 'https://res.cloudinary.com/demo/image/upload/nails.jpg',
      sortOrder: 1,
      isPublished: true,
    },
  ]);

  await PopUpEventModel.create([
    {
      title: 'Bandra Weekend Edit',
      slug: 'bandra-weekend-edit',
      startDate: '2027-02-14',
      endDate: '2027-02-15',
      startTime: '11:00',
      endTime: '20:00',
      venue: 'Pali Hill Courtyard',
      address: '14 Pali Hill, Bandra West, Mumbai',
      googleMapsUrl: 'https://maps.google.com/?q=Pali+Hill+Bandra',
      images: [],
      featuredCollections: ['Anti-Tarnish Jewellery', '18K Gold-Plated Jewellery'],
      status: 'Upcoming',
      isPublished: true,
    },
    {
      title: 'Winter Trunk Show',
      slug: 'winter-trunk-show',
      startDate: '2025-11-10',
      endDate: '2025-11-11',
      startTime: '11:00',
      endTime: '19:00',
      venue: 'Kala Ghoda Studio',
      address: 'Fort, Mumbai',
      googleMapsUrl: 'https://maps.google.com/?q=Kala+Ghoda+Mumbai',
      images: [],
      featuredCollections: ['Anti-Tarnish Jewellery'],
      status: 'Completed',
      isPublished: true,
    },
  ]);
});

after(async () => {
  await disconnectDatabase();
  if (mongod) {
    await mongod.stop();
  }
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

test('Public catalogue, stock status, nail studio, events, gallery, and settings endpoints enforce visibility and filters', async () => {
  const app = await buildApp(createEnv());

  const catRes = await app.inject({ method: 'GET', url: '/api/v1/categories' });
  assert.equal(catRes.statusCode, 200);
  const categories = catRes.json().data as Array<{ slug: string }>;
  assert.equal(categories.length, 1);
  assert.equal(categories[0]!.slug, 'earrings');

  const prodRes = await app.inject({ method: 'GET', url: '/api/v1/products?saleOnly=true' });
  assert.equal(prodRes.statusCode, 200);
  const products = prodRes.json().data as Array<{
    slug: string;
    variants: Array<{ sku: string; stockStatus: string }>;
  }>;
  assert.equal(products.length, 1);
  assert.equal(products[0]!.slug, 'kundan-dew-hoops');
  assert.equal(products[0]!.variants.length, 2); // inactive variant filtered out
  assert.equal(products[0]!.variants[0]!.stockStatus, 'low_stock');
  assert.equal(products[0]!.variants[1]!.stockStatus, 'out_of_stock');

  const servicesRes = await app.inject({ method: 'GET', url: '/api/v1/nail-services' });
  assert.equal(servicesRes.statusCode, 200);
  assert.equal(servicesRes.json().data.length, 1);

  const portfolioRes = await app.inject({ method: 'GET', url: '/api/v1/nail-portfolio' });
  assert.equal(portfolioRes.statusCode, 200);
  assert.equal(portfolioRes.json().data.length, 1);

  const upcomingRes = await app.inject({ method: 'GET', url: '/api/v1/events?bucket=upcoming' });
  assert.equal(upcomingRes.statusCode, 200);
  assert.equal(upcomingRes.json().data.length, 1);
  assert.equal(upcomingRes.json().data[0].slug, 'bandra-weekend-edit');

  const galleryRes = await app.inject({ method: 'GET', url: '/api/v1/gallery' });
  assert.equal(galleryRes.statusCode, 200);
  assert.equal(galleryRes.json().data.length, 1);

  const settingsRes = await app.inject({ method: 'GET', url: '/api/v1/settings/public' });
  assert.equal(settingsRes.statusCode, 200);
  assert.equal(settingsRes.json().data.settings.currency, 'INR');
  assert.equal('allowNegativeInventory' in settingsRes.json().data.settings, false);

  await app.close();
});
