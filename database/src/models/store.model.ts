import { model, models, Schema, type HydratedDocument, type Model, type Types } from 'mongoose';
import {
  DEFAULT_CURRENCY,
  DEFAULT_TIMEZONE,
  GALLERY_CATEGORIES,
  type GalleryCategory,
} from '@shyama/shared';

export interface StoreCategorySubdocument {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
}

export interface StoreGallerySubdocument {
  _id: Types.ObjectId;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption?: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AvailabilityBreakSubdocument {
  startTime: string;
  endTime: string;
}

export interface AvailabilityDaySubdocument {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  breaks: AvailabilityBreakSubdocument[];
}

export interface UnavailableDateSubdocument {
  date: string;
  reason?: string;
}

export interface StoreDocument {
  singletonKey: string;
  businessName: string;
  logoUrl: string;
  whatsappNumber: string;
  studioAddress: string;
  contactPhone: string;
  contactEmail?: string;
  timezone: string;
  currency: string;
  allowInternationalPhones: boolean;
  allowNegativeInventory: boolean;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
  updatedByAdminId?: Types.ObjectId;
  availability: {
    timezone: string;
    weeklyHours: AvailabilityDaySubdocument[];
    unavailableDates: UnavailableDateSubdocument[];
  };
  categories: StoreCategorySubdocument[];
  gallery: StoreGallerySubdocument[];
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedStoreDocument = HydratedDocument<StoreDocument>;

const categorySchema = new Schema<StoreCategorySubdocument>({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  slug: { type: String, required: true, trim: true, lowercase: true },
  description: { type: String, trim: true, maxlength: 500 },
  sortOrder: { type: Number, required: true, default: 0 },
  isActive: { type: Boolean, required: true, default: true },
});

const gallerySchema = new Schema<StoreGallerySubdocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, enum: GALLERY_CATEGORIES },
    imageUrl: { type: String, required: true, trim: true },
    caption: { type: String, trim: true, maxlength: 400 },
    sortOrder: { type: Number, required: true, default: 0 },
    isPublished: { type: Boolean, required: true, default: false },
  },
  { timestamps: true }
);

const availabilityBreakSchema = new Schema<AvailabilityBreakSubdocument>(
  {
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  },
  { _id: false }
);

const availabilityDaySchema = new Schema<AvailabilityDaySubdocument>(
  {
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    isOpen: { type: Boolean, required: true, default: true },
    openTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    closeTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    breaks: { type: [availabilityBreakSchema], required: true, default: [] },
  },
  { _id: false }
);

const unavailableDateSchema = new Schema<UnavailableDateSubdocument>(
  {
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    reason: { type: String, trim: true, maxlength: 200 },
  },
  { _id: false }
);

const storeSchema = new Schema<StoreDocument>(
  {
    singletonKey: { type: String, required: true, default: 'default', unique: true },
    businessName: { type: String, required: true, default: 'Shyama Nails & Jewels' },
    logoUrl: { type: String, required: true, default: '/brand/shyama-logo.png' },
    whatsappNumber: { type: String, required: true, default: '+919712121627' },
    studioAddress: {
      type: String,
      required: true,
      default: 'Private Studio — Address configurable in Settings',
    },
    contactPhone: { type: String, required: true, default: '+919712121627' },
    contactEmail: { type: String, trim: true, lowercase: true },
    timezone: { type: String, required: true, default: DEFAULT_TIMEZONE },
    currency: { type: String, required: true, default: DEFAULT_CURRENCY },
    allowInternationalPhones: { type: Boolean, required: true, default: false },
    allowNegativeInventory: { type: Boolean, required: true, default: false },
    socialLinks: {
      instagram: { type: String, trim: true },
      facebook: { type: String, trim: true },
      youtube: { type: String, trim: true },
    },
    updatedByAdminId: { type: Schema.Types.ObjectId, ref: 'Admin' },
    availability: {
      timezone: { type: String, required: true, default: DEFAULT_TIMEZONE },
      weeklyHours: { type: [availabilityDaySchema], required: true, default: [] },
      unavailableDates: { type: [unavailableDateSchema], required: true, default: [] },
    },
    categories: { type: [categorySchema], required: true, default: [] },
    gallery: { type: [gallerySchema], required: true, default: [] },
  },
  {
    timestamps: true,
    collection: 'store',
  }
);

export const StoreModel: Model<StoreDocument> =
  (models.Store as Model<StoreDocument> | undefined) ?? model<StoreDocument>('Store', storeSchema);
