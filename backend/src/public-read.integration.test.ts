import assert from 'node:assert/strict';
import test, { after, before } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import {
  CategoryModel,
  connectDatabase,
  disconnectDatabase,
  GalleryModel,
  InventoryModel,
  NailPortfolioModel,
  NailServiceModel,
  PopUpEventModel,
  ProductModel,
  seedInitialDatabase,
  SettingsModel,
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
    CategoryModel.syncIndexes(),
    ProductModel.syncIndexes(),
    InventoryModel.syncIndexes(),
    PopUpEventModel.syncIndexes(),
    SettingsModel.syncIndexes(),
  ]);

  const ownerHash = await new PasswordService().hashPassword('OwnerPass#123');
  await seedInitialDatabase({
    fullName: 'Shyama Owner',
    email: 'owner@shyamanailsandjewels.com',
    passwordHash: ownerHash,
  });

  const [earringsCat, inactiveCat] = await CategoryModel.create([
    { name: 'Earrings', slug: 'earrings', sortOrder: 1, isActive: true },
    { name: 'Hidden', slug: 'hidden', sortOrder: 2, isActive: false },
  ]);

  const publishedProduct = await ProductModel.create({
    name: 'Kundan Dew Hoops',
    slug: 'kundan-dew-hoops',
    description: '18K Gold-Plated everyday hoops',
    collectionName: '18K Gold-Plated Jewellery',
    categoryId: earringsCat!._id,
    images: ['https://res.cloudinary.com/demo/image/upload/hoops.jpg'],
    specifications: new Map([['Finish', '18K Gold-Plated']]),
    variants: [
      { sku: 'SHY-EAR-001-S', label: 'Small', priceInr: 1299, salePriceInr: 999, isActive: true },
      { sku: 'SHY-EAR-001-M', label: 'Medium', priceInr: 1499, isActive: true },
      { sku: 'SHY-EAR-001-OFF', label: 'Discontinued', priceInr: 900, isActive: false },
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
    categoryId: inactiveCat!._id,
    images: [],
    variants: [{ sku: 'SHY-RNG-999', label: 'Size 6', priceInr: 899, isActive: true }],
    isPublished: false,
    isArchived: false,
  });

  await InventoryModel.create([
    {
      productId: publishedProduct._id,
      variantId: publishedProduct.variants[0]!._id,
      locationType: 'studio',
      locationId: 'main-studio',
      quantity: 3,
      lowStockThreshold: 5,
    },
    {
      productId: publishedProduct._id,
      variantId: publishedProduct.variants[1]!._id,
      locationType: 'studio',
      locationId: 'main-studio',
      quantity: 0,
      lowStockThreshold: 5,
    },
  ]);

  await NailServiceModel.create([
    {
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
  ]);

  await NailPortfolioModel.create({
    title: 'Botanical Gold Foil Set',
    category: 'Nail Art',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/nails.jpg',
    sortOrder: 1,
    isPublished: true,
  });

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

  await GalleryModel.create({
    title: 'Gold Leaf Close-up',
    category: 'Jewellery',
    imageUrl: 'https://res.cloudinary.com/demo/image/upload/gallery.jpg',
    sortOrder: 1,
    isPublished: true,
  });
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

  // 1. Categories returns only active categories
  const catRes = await app.inject({ method: 'GET', url: '/api/v1/categories' });
  assert.equal(catRes.statusCode, 200);
  assert.equal(catRes.json().data.length, 1);
  assert.equal(catRes.json().data[0].slug, 'earrings');

  // 2. Products returns only published items, active variants, and live stock status
  const prodRes = await app.inject({
    method: 'GET',
    url: '/api/v1/products?categorySlug=earrings&saleOnly=true',
  });
  assert.equal(prodRes.statusCode, 200);
  const products = prodRes.json().data;
  assert.equal(products.length, 1);
  assert.equal(products[0].slug, 'kundan-dew-hoops');
  assert.equal(products[0].variants.length, 2); // inactive variant filtered out
  assert.equal(products[0].variants[0].stockStatus, 'low_stock');
  assert.equal(products[0].variants[0].inStock, true);
  assert.equal(products[0].variants[1].stockStatus, 'out_of_stock');
  assert.equal(products[0].variants[1].inStock, false);

  // 3. Draft product returns 404 by slug
  const draftRes = await app.inject({ method: 'GET', url: '/api/v1/products/draft-ring' });
  assert.equal(draftRes.statusCode, 404);

  // 4. Nail services & portfolio exclude unpublished entries
  const svcRes = await app.inject({ method: 'GET', url: '/api/v1/nail-services' });
  assert.equal(svcRes.statusCode, 200);
  assert.equal(svcRes.json().data.length, 1);
  assert.equal(svcRes.json().data[0].name, 'Glazed Almond Gel Set');

  const portfolioRes = await app.inject({ method: 'GET', url: '/api/v1/nail-portfolio' });
  assert.equal(portfolioRes.statusCode, 200);
  assert.equal(portfolioRes.json().data.length, 1);

  // 5. Events separate upcoming vs past cleanly
  const upcomingRes = await app.inject({ method: 'GET', url: '/api/v1/events?bucket=upcoming' });
  assert.equal(upcomingRes.statusCode, 200);
  assert.equal(upcomingRes.json().data.length, 1);
  assert.equal(upcomingRes.json().data[0].slug, 'bandra-weekend-edit');

  const pastRes = await app.inject({ method: 'GET', url: '/api/v1/events?bucket=past' });
  assert.equal(pastRes.statusCode, 200);
  assert.equal(pastRes.json().data.length, 1);
  assert.equal(pastRes.json().data[0].slug, 'winter-trunk-show');

  // 6. Gallery & Public settings
  const galleryRes = await app.inject({ method: 'GET', url: '/api/v1/gallery?category=Jewellery' });
  assert.equal(galleryRes.statusCode, 200);
  assert.equal(galleryRes.json().data.length, 1);

  const settingsRes = await app.inject({ method: 'GET', url: '/api/v1/settings/public' });
  assert.equal(settingsRes.statusCode, 200);
  assert.equal(settingsRes.json().data.settings.businessName, 'Shyama Nails & Jewels');
  assert.equal('allowNegativeInventory' in settingsRes.json().data.settings, false);

  await app.close();
});
