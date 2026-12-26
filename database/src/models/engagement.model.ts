import { model, models, Schema, type Model, type Types } from 'mongoose';
import {
  DEFAULT_CURRENCY,
  DEFAULT_TIMEZONE,
  ENQUIRY_STATUSES,
  EVENT_STATUSES,
  GALLERY_CATEGORIES,
  JEWELLERY_COLLECTIONS,
  type EnquiryStatus,
  type EventStatus,
  type GalleryCategory,
  type JewelleryCollection,
} from '@shyama/shared';

export interface PopUpEventDocument {
  title: string;
  slug: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  address: string;
  googleMapsUrl: string;
  images: string[];
  featuredCollections: JewelleryCollection[];
  status: EventStatus;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const popUpEventSchema = new Schema<PopUpEventDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    startDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    endDate: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    venue: { type: String, required: true, trim: true, maxlength: 200 },
    address: { type: String, required: true, trim: true, maxlength: 400 },
    googleMapsUrl: { type: String, required: true, trim: true },
    images: { type: [String], required: true, default: [] },
    featuredCollections: { type: [String], enum: JEWELLERY_COLLECTIONS, default: [] },
    status: { type: String, required: true, enum: EVENT_STATUSES, default: 'Upcoming' },
    isPublished: { type: Boolean, required: true, default: false },
  },
  {
    timestamps: true,
    collection: 'popup_events',
  }
);

popUpEventSchema.index({ isPublished: 1, status: 1, startDate: 1 });

export const PopUpEventModel: Model<PopUpEventDocument> =
  (models.PopUpEvent as Model<PopUpEventDocument> | undefined) ??
  model<PopUpEventDocument>('PopUpEvent', popUpEventSchema);

export interface EnquiryDocument {
  referenceCode: string;
  customerId?: Types.ObjectId;
  customerName?: string;
  customerPhone?: string;
  productId: Types.ObjectId;
  productName: string;
  sku: string;
  variantLabel: string;
  priceInr: number;
  productUrl: string;
  status: EnquiryStatus;
  internalNotes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const enquirySchema = new Schema<EnquiryDocument>(
  {
    referenceCode: { type: String, required: true, trim: true, uppercase: true, unique: true },
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
    customerName: { type: String, trim: true, maxlength: 100 },
    customerPhone: { type: String, trim: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true, trim: true },
    sku: { type: String, required: true, trim: true, uppercase: true },
    variantLabel: { type: String, required: true, trim: true },
    priceInr: { type: Number, required: true, min: 0 },
    productUrl: { type: String, required: true, trim: true },
    status: { type: String, required: true, enum: ENQUIRY_STATUSES, default: 'New' },
    internalNotes: { type: String, trim: true, maxlength: 1000 },
  },
  {
    timestamps: true,
    collection: 'enquiries',
  }
);

enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ customerId: 1, createdAt: -1 });

export const EnquiryModel: Model<EnquiryDocument> =
  (models.Enquiry as Model<EnquiryDocument> | undefined) ??
  model<EnquiryDocument>('Enquiry', enquirySchema);

export interface WishlistDocument {
  customerId: Types.ObjectId;
  productId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const wishlistSchema = new Schema<WishlistDocument>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  },
  {
    timestamps: true,
    collection: 'wishlists',
  }
);

wishlistSchema.index({ customerId: 1, productId: 1 }, { unique: true });

export const WishlistModel: Model<WishlistDocument> =
  (models.Wishlist as Model<WishlistDocument> | undefined) ??
  model<WishlistDocument>('Wishlist', wishlistSchema);

export interface GalleryDocument {
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption?: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const gallerySchema = new Schema<GalleryDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, enum: GALLERY_CATEGORIES },
    imageUrl: { type: String, required: true, trim: true },
    caption: { type: String, trim: true, maxlength: 400 },
    sortOrder: { type: Number, required: true, default: 0 },
    isPublished: { type: Boolean, required: true, default: false },
  },
  {
    timestamps: true,
    collection: 'gallery_items',
  }
);

gallerySchema.index({ isPublished: 1, category: 1, sortOrder: 1 });

export const GalleryModel: Model<GalleryDocument> =
  (models.Gallery as Model<GalleryDocument> | undefined) ??
  model<GalleryDocument>('Gallery', gallerySchema);

export interface SettingsDocument {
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
  createdAt: Date;
  updatedAt: Date;
}

const settingsSchema = new Schema<SettingsDocument>(
  {
    singletonKey: { type: String, required: true, default: 'default', unique: true },
    businessName: { type: String, required: true, default: 'Shyama Nails & Jewels' },
    logoUrl: { type: String, required: true, default: '/brand/logo-placeholder.svg' },
    whatsappNumber: { type: String, required: true, default: '+910000000000' },
    studioAddress: { type: String, required: true, default: 'Private Studio — Address configurable in Settings' },
    contactPhone: { type: String, required: true, default: '+910000000000' },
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
  },
  {
    timestamps: true,
    collection: 'settings',
  }
);

export const SettingsModel: Model<SettingsDocument> =
  (models.Settings as Model<SettingsDocument> | undefined) ??
  model<SettingsDocument>('Settings', settingsSchema);
