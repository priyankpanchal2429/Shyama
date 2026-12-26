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

export const publicGalleryQuerySchema = paginationQuerySchema.extend({
  category: z.enum(GALLERY_CATEGORIES).optional(),
});

export type AvailabilitySlotsQueryInput = z.infer<typeof availabilitySlotsQuerySchema>;
export type WishlistCreateInput = z.infer<typeof wishlistCreateSchema>;
export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;
export type EnquiryCreateInput = z.infer<typeof enquiryCreateSchema>;
export type PublicProductsQueryInput = z.infer<typeof publicProductsQuerySchema>;
export type PublicNailServicesQueryInput = z.infer<typeof publicNailServicesQuerySchema>;
export type PublicPortfolioQueryInput = z.infer<typeof publicPortfolioQuerySchema>;
export type PublicEventsQueryInput = z.infer<typeof publicEventsQuerySchema>;
export type PublicGalleryQueryInput = z.infer<typeof publicGalleryQuerySchema>;
