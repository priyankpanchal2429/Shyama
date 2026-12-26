import { model, models, Schema, type HydratedDocument, type Model, type Types } from 'mongoose';
import {
  INVENTORY_LOCATION_TYPES,
  JEWELLERY_COLLECTIONS,
  STOCK_MOVEMENT_TYPES,
  type InventoryLocationType,
  type JewelleryCollection,
  type StockMovementType,
} from '@shyama/shared';

export interface VariantEventAllocationSubdocument {
  eventId: string;
  quantity: number;
  lowStockThreshold: number;
  updatedAt: Date;
}

export interface ProductVariantSubdocument {
  _id: Types.ObjectId;
  sku: string;
  label: string;
  attributes: Map<string, string>;
  priceInr: number;
  salePriceInr?: number;
  isActive: boolean;
  studioQuantity: number;
  lowStockThreshold: number;
  eventAllocations: VariantEventAllocationSubdocument[];
}

export interface ProductStockMovementSubdocument {
  _id: Types.ObjectId;
  variantId: Types.ObjectId;
  locationType: InventoryLocationType;
  locationId: string;
  previousQuantity: number;
  quantityChanged: number;
  newQuantity: number;
  movementType: StockMovementType;
  reason: string;
  adminId: Types.ObjectId;
  createdAt: Date;
}

export interface ProductDocument {
  name: string;
  slug: string;
  description: string;
  collectionName: JewelleryCollection;
  categoryId: Types.ObjectId;
  images: string[];
  specifications: Map<string, string>;
  variants: ProductVariantSubdocument[];
  stockMovements: ProductStockMovementSubdocument[];
  isPublished: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedProductDocument = HydratedDocument<ProductDocument>;

const eventAllocationSchema = new Schema<VariantEventAllocationSubdocument>(
  {
    eventId: { type: String, required: true, trim: true },
    quantity: { type: Number, required: true, default: 0 },
    lowStockThreshold: { type: Number, required: true, default: 2, min: 0 },
    updatedAt: { type: Date, required: true, default: () => new Date() },
  },
  { _id: false }
);

const variantSchema = new Schema<ProductVariantSubdocument>({
  sku: { type: String, required: true, trim: true, uppercase: true },
  label: { type: String, required: true, trim: true, maxlength: 80 },
  attributes: { type: Map, of: String, default: {} },
  priceInr: { type: Number, required: true, min: 0 },
  salePriceInr: { type: Number, required: false, min: 0 },
  isActive: { type: Boolean, required: true, default: true },
  studioQuantity: { type: Number, required: true, default: 0 },
  lowStockThreshold: { type: Number, required: true, default: 5, min: 0 },
  eventAllocations: { type: [eventAllocationSchema], required: true, default: [] },
});

const stockMovementSchema = new Schema<ProductStockMovementSubdocument>({
  variantId: { type: Schema.Types.ObjectId, required: true },
  locationType: { type: String, required: true, enum: INVENTORY_LOCATION_TYPES },
  locationId: { type: String, required: true, trim: true },
  previousQuantity: { type: Number, required: true },
  quantityChanged: { type: Number, required: true },
  newQuantity: { type: Number, required: true },
  movementType: { type: String, required: true, enum: STOCK_MOVEMENT_TYPES },
  reason: { type: String, required: true, trim: true, maxlength: 300 },
  adminId: { type: Schema.Types.ObjectId, ref: 'Admin', required: true },
  createdAt: { type: Date, required: true, default: () => new Date() },
});

const productSchema = new Schema<ProductDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    collectionName: {
      type: String,
      required: true,
      enum: JEWELLERY_COLLECTIONS,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    images: { type: [String], required: true, default: [] },
    specifications: { type: Map, of: String, default: {} },
    variants: { type: [variantSchema], required: true, default: [] },
    stockMovements: { type: [stockMovementSchema], required: true, default: [] },
    isPublished: { type: Boolean, required: true, default: false },
    isArchived: { type: Boolean, required: true, default: false },
  },
  {
    timestamps: true,
    collection: 'products',
  }
);

productSchema.index({ collectionName: 1, categoryId: 1, isPublished: 1, isArchived: 1 });
productSchema.index({ 'variants.sku': 1 }, { unique: true, sparse: true });
productSchema.index({ name: 'text', description: 'text' });

export const ProductModel: Model<ProductDocument> =
  (models.Product as Model<ProductDocument> | undefined) ??
  model<ProductDocument>('Product', productSchema);
