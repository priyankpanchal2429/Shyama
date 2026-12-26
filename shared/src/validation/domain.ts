import { z } from 'zod';
import {
  ENQUIRY_STATUSES,
  EVENT_STATUSES,
  GALLERY_CATEGORIES,
  INVENTORY_LOCATION_TYPES,
  JEWELLERY_COLLECTIONS,
  STOCK_MOVEMENT_TYPES,
} from '../constants/domain';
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

const timeHhMmSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:mm');
const dateYyyyMmDdSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD');

export const adminInventoryAdjustSchema = z.object({
  productId: objectIdSchema,
  variantId: objectIdSchema,
  locationType: z.enum(INVENTORY_LOCATION_TYPES).default('studio'),
  locationId: z.string().trim().min(1).max(80).default('main-studio'),
  movementType: z.enum(STOCK_MOVEMENT_TYPES),
  quantityDelta: z.coerce
    .number()
    .int('Quantity delta must be a whole integer')
    .refine((n) => n !== 0, 'Quantity change must be non-zero'),
  reason: z.string().trim().min(2, 'Adjustment reason is required').max(300),
  lowStockThreshold: z.coerce.number().int().min(0).optional(),
});

export const adminInventoryAllocateSchema = z.object({
  productId: objectIdSchema,
  variantId: objectIdSchema,
  eventId: objectIdSchema,
  quantity: z.coerce.number().int().min(1, 'Allocation quantity must be at least 1'),
  reason: z.string().trim().min(2, 'Allocation reason is required').max(300),
});

export const adminAppointmentActionSchema = z.object({
  status: z.enum(['Confirmed', 'Rejected', 'Reschedule Requested', 'Cancelled', 'Completed']),
  adminNotes: z.string().trim().max(500).optional(),
  proposedDate: dateYyyyMmDdSchema.optional(),
  proposedStartTime: timeHhMmSchema.optional(),
});

export const adminAvailabilityUpdateSchema = z.object({
  timezone: z.string().trim().min(1).default('Asia/Kolkata'),
  weeklyHours: z
    .array(
      z.object({
        dayOfWeek: z.number().int().min(0).max(6),
        isOpen: z.boolean(),
        openTime: timeHhMmSchema,
        closeTime: timeHhMmSchema,
        breaks: z.array(
          z.object({
            startTime: timeHhMmSchema,
            endTime: timeHhMmSchema,
          })
        ),
      })
    )
    .length(7),
  unavailableDates: z.array(
    z.object({
      date: dateYyyyMmDdSchema,
      reason: z.string().trim().max(200).optional(),
    })
  ),
});

export const adminEventCreateSchema = z.object({
  title: z.string().trim().min(2, 'Event title is required').max(140),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/)
    .max(140)
    .optional(),
  startDate: dateYyyyMmDdSchema,
  endDate: dateYyyyMmDdSchema,
  startTime: timeHhMmSchema,
  endTime: timeHhMmSchema,
  venue: z.string().trim().min(2, 'Venue name is required').max(200),
  address: z.string().trim().min(4, 'Venue address is required').max(400),
  googleMapsUrl: z.string().trim().url('Enter a valid Google Maps URL'),
  images: z.array(z.string().trim().url()).default([]),
  featuredCollections: z.array(z.enum(JEWELLERY_COLLECTIONS)).default([]),
  status: z.enum(EVENT_STATUSES).default('Upcoming'),
  isPublished: z.boolean().default(false),
});

export const adminEventUpdateSchema = adminEventCreateSchema.partial();

export const adminEnquiryUpdateSchema = z.object({
  status: z.enum(ENQUIRY_STATUSES),
  internalNotes: z.string().trim().max(1000).optional(),
});

export const adminGalleryCreateSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(120),
  category: z.enum(GALLERY_CATEGORIES),
  imageUrl: z.string().trim().url('Valid image URL is required'),
  caption: z.string().trim().max(400).optional(),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isPublished: z.boolean().default(true),
});

export const adminGalleryUpdateSchema = adminGalleryCreateSchema.partial();

export const adminBusinessSettingsUpdateSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  logoUrl: z.string().trim().min(1).max(500),
  whatsappNumber: z.string().trim().min(8).max(20),
  studioAddress: z.string().trim().min(4).max(400),
  contactPhone: z.string().trim().min(8).max(20),
  contactEmail: z.string().trim().email().optional().or(z.literal('')),
  timezone: z.string().trim().min(1).default('Asia/Kolkata'),
  currency: z.string().trim().min(3).max(5).default('INR'),
  allowInternationalPhones: z.boolean(),
  allowNegativeInventory: z.boolean(),
  socialLinks: z
    .object({
      instagram: z.string().trim().url().optional().or(z.literal('')),
      facebook: z.string().trim().url().optional().or(z.literal('')),
      youtube: z.string().trim().url().optional().or(z.literal('')),
    })
    .default({}),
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
export type AdminInventoryAdjustInput = z.infer<typeof adminInventoryAdjustSchema>;
export type AdminInventoryAllocateInput = z.infer<typeof adminInventoryAllocateSchema>;
export type AdminAppointmentActionInput = z.infer<typeof adminAppointmentActionSchema>;
export type AdminAvailabilityUpdateInput = z.infer<typeof adminAvailabilityUpdateSchema>;
export type AdminEventCreateInput = z.infer<typeof adminEventCreateSchema>;
export type AdminEventUpdateInput = z.infer<typeof adminEventUpdateSchema>;
export type AdminEnquiryUpdateInput = z.infer<typeof adminEnquiryUpdateSchema>;
export type AdminGalleryCreateInput = z.infer<typeof adminGalleryCreateSchema>;
export type AdminGalleryUpdateInput = z.infer<typeof adminGalleryUpdateSchema>;
export type AdminBusinessSettingsUpdateInput = z.infer<typeof adminBusinessSettingsUpdateSchema>;
export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;
export type EnquiryCreateInput = z.infer<typeof enquiryCreateSchema>;
export type PublicProductsQueryInput = z.infer<typeof publicProductsQuerySchema>;
export type PublicNailServicesQueryInput = z.infer<typeof publicNailServicesQuerySchema>;
export type PublicPortfolioQueryInput = z.infer<typeof publicPortfolioQuerySchema>;
export type PublicEventsQueryInput = z.infer<typeof publicEventsQuerySchema>;
export type PublicGalleryQueryInput = z.infer<typeof publicGalleryQuerySchema>;
