import { model, models, Schema, type Model, type Types } from 'mongoose';
import {
  ENQUIRY_STATUSES,
  EVENT_STATUSES,
  JEWELLERY_COLLECTIONS,
  type EnquiryStatus,
  type EventStatus,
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
