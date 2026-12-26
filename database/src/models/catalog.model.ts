import { model, models, Schema, type HydratedDocument, type Model, type Types } from 'mongoose';
import { JEWELLERY_COLLECTIONS, type JewelleryCollection } from '@shyama/shared';

export interface CategoryDocument {
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedCategoryDocument = HydratedDocument<CategoryDocument>;

const categorySchema = new Schema<CategoryDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    slug: { type: String, required: true, trim: true, lowercase: true, unique: true },
    description: { type: String, trim: true, maxlength: 500 },
    sortOrder: { type: Number, required: true, default: 0 },
    isActive: { type: Boolean, required: true, default: true },
  },
  {
    timestamps: true,
    collection: 'categories',
  }
);

categorySchema.index({ isActive: 1, sortOrder: 1 });

export const CategoryModel: Model<CategoryDocument> =
  (models.Category as Model<CategoryDocument> | undefined) ??
  model<CategoryDocument>('Category', categorySchema);

export interface ProductVariantSubdocument {
  _id: Types.ObjectId;
  sku: string;
  label: string;
  attributes: Map<string, string>;
  priceInr: number;
  salePriceInr?: number;
  isActive: boolean;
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
  isPublished: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedProductDocument = HydratedDocument<ProductDocument>;

const variantSchema = new Schema<ProductVariantSubdocument>({
  sku: { type: String, required: true, trim: true, uppercase: true },
  label: { type: String, required: true, trim: true, maxlength: 80 },
  attributes: { type: Map, of: String, default: {} },
  priceInr: { type: Number, required: true, min: 0 },
  salePriceInr: { type: Number, required: false, min: 0 },
  isActive: { type: Boolean, required: true, default: true },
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
      ref: 'Category',
      required: true,
    },
    images: { type: [String], required: true, default: [] },
    specifications: { type: Map, of: String, default: {} },
    variants: { type: [variantSchema], required: true, default: [] },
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
