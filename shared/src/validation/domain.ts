import { z } from 'zod';
import { GALLERY_CATEGORIES, JEWELLERY_COLLECTIONS } from '../constants/domain';
import { objectIdSchema, paginationQuerySchema } from './common';

export const appointmentCreateSchema = z.object({
  serviceId: objectIdSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  slotStartTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:mm'),
  customerNotes: z.string().trim().max(500).optional(),
});

export const enquiryCreateSchema = z.object({
  productId: objectIdSchema,
  variantId: z.string().trim().min(1, 'Variant is required').max(64),
  productUrl: z.string().trim().url('Product URL must be valid').max(500),
});

export const publicProductsQuerySchema = paginationQuerySchema.extend({
  collection: z.enum(JEWELLERY_COLLECTIONS).optional(),
  categoryId: objectIdSchema.optional(),
  categorySlug: z.string().trim().max(80).optional(),
  saleOnly: z.coerce.boolean().optional(),
});

export const publicNailServicesQuerySchema = paginationQuerySchema.extend({
  category: z.string().trim().max(80).optional(),
  availableOnly: z.coerce.boolean().optional(),
});

export const publicPortfolioQuerySchema = paginationQuerySchema.extend({
  category: z.string().trim().max(80).optional(),
});

export const publicEventsQuerySchema = paginationQuerySchema.extend({
  bucket: z.enum(['all', 'upcoming', 'past']).default('all'),
});

export const availabilitySlotsQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  serviceId: objectIdSchema,
});

export const wishlistCreateSchema = z.object({
  productId: objectIdSchema,
});

export const adminCategoryCreateSchema = z.object({
  name: z.string().trim().min(2, 'Category name must be at least 2 characters').max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .max(80)
    .optional(),
  description: z.string().trim().max(500).optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const adminCategoryUpdateSchema = adminCategoryCreateSchema.partial();

export const adminProductVariantSchema = z.object({
  id: objectIdSchema.optional(),
  sku: z.string().trim().toUpperCase().min(2, 'SKU is required').max(64),
  label: z.string().trim().min(1, 'Variant label is required').max(80),
  attributes: z.record(z.string().trim().max(80)).default({}),
  priceInr: z.coerce.number().min(0, 'Price must be non-negative'),
  salePriceInr: z.coerce.number().min(0).optional(),
  isActive: z.boolean().default(true),
  initialStock: z.coerce.number().int().min(0).optional(),
});

export const adminProductCreateSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required').max(140),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens')
    .max(140)
    .optional(),
  description: z.string().trim().min(5, 'Description is required').max(4000),
  collection: z.enum(JEWELLERY_COLLECTIONS),
  categoryId: objectIdSchema,
  images: z.array(z.string().trim().url('Image URL must be valid')).default([]),
  specifications: z.record(z.string().trim().max(300)).default({}),
  variants: z.array(adminProductVariantSchema).min(1, 'At least one product variant is required'),
  isPublished: z.boolean().default(false),
});

export const adminProductUpdateSchema = adminProductCreateSchema.partial();

export const adminNailServiceCreateSchema = z.object({
  name: z.string().trim().min(2, 'Service name is required').max(120),
  category: z.string().trim().min(2, 'Category is required').max(80),
  description: z.string().trim().min(4, 'Description is required').max(2000),
  priceInr: z.coerce.number().min(0),
  durationMinutes: z.coerce.number().int().min(15).max(480),
  images: z.array(z.string().trim().url('Image URL must be valid')).default([]),
  isAvailable: z.boolean().default(true),
  isPublished: z.boolean().default(false),
  sortOrder: z.coerce.number().int().min(0).default(0),
});

export const adminNailServiceUpdateSchema = adminNailServiceCreateSchema.partial();

export const adminNailPortfolioCreateSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(120),
  category: z.string().trim().min(2, 'Category is required').max(80),
  imageUrl: z.string().trim().url('Valid image URL is required'),
  caption: z.string().trim().max(400).optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const adminNailPortfolioUpdateSchema = adminNailPortfolioCreateSchema.partial();

export const adminCustomerStatusSchema = z.object({
  isActive: z.boolean(),
});

export const adminMediaSignatureSchema = z.object({
  folder: z.enum(['products', 'nail-services', 'nail-portfolio', 'events', 'gallery', 'brand']),
});

export const publicGalleryQuerySchema = paginationQuerySchema.extend({
  category: z.enum(GALLERY_CATEGORIES).optional(),
});

export type AvailabilitySlotsQueryInput = z.infer<typeof availabilitySlotsQuerySchema>;
export type WishlistCreateInput = z.infer<typeof wishlistCreateSchema>;
export type AdminCategoryCreateInput = z.infer<typeof adminCategoryCreateSchema>;
export type AdminCategoryUpdateInput = z.infer<typeof adminCategoryUpdateSchema>;
export type AdminProductCreateInput = z.infer<typeof adminProductCreateSchema>;
export type AdminProductUpdateInput = z.infer<typeof adminProductUpdateSchema>;
export type AdminNailServiceCreateInput = z.infer<typeof adminNailServiceCreateSchema>;
export type AdminNailServiceUpdateInput = z.infer<typeof adminNailServiceUpdateSchema>;
export type AdminNailPortfolioCreateInput = z.infer<typeof adminNailPortfolioCreateSchema>;
export type AdminNailPortfolioUpdateInput = z.infer<typeof adminNailPortfolioUpdateSchema>;
export type AdminCustomerStatusInput = z.infer<typeof adminCustomerStatusSchema>;
export type AdminMediaSignatureInput = z.infer<typeof adminMediaSignatureSchema>;
export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;
export type EnquiryCreateInput = z.infer<typeof enquiryCreateSchema>;
export type PublicProductsQueryInput = z.infer<typeof publicProductsQuerySchema>;
export type PublicNailServicesQueryInput = z.infer<typeof publicNailServicesQuerySchema>;
export type PublicPortfolioQueryInput = z.infer<typeof publicPortfolioQuerySchema>;
export type PublicEventsQueryInput = z.infer<typeof publicEventsQuerySchema>;
export type PublicGalleryQueryInput = z.infer<typeof publicGalleryQuerySchema>;
