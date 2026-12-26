import { Types } from 'mongoose';
import {
  CategoryModel,
  InventoryModel,
  ProductModel,
  type HydratedProductDocument,
  type ProductVariantSubdocument,
} from '@shyama/database';
import type {
  AdminCategoryCreateInput,
  AdminCategoryUpdateInput,
  AdminProductCreateInput,
  AdminProductUpdateInput,
  CategoryDto,
  PaginationMeta,
  ProductDto,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { buildPaginationMeta, escapeRegex, mapToRecord } from './query-helpers';

function slugify(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function toProductDto(doc: HydratedProductDocument): ProductDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    collection: doc.collectionName,
    categoryId: doc.categoryId.toString(),
    images: [...doc.images],
    specifications: mapToRecord(doc.specifications),
    variants: doc.variants.map((v: ProductVariantSubdocument) => ({
      id: v._id.toString(),
      sku: v.sku,
      label: v.label,
      attributes: mapToRecord(v.attributes),
      priceInr: v.priceInr,
      ...(v.salePriceInr !== undefined ? { salePriceInr: v.salePriceInr } : {}),
      isActive: v.isActive,
    })),
    isPublished: doc.isPublished,
    isArchived: doc.isArchived,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

/**
 * Admin CRUD service for product categories and multi-variant jewellery items.
 */
export class AdminCatalogService {
  async listCategories(): Promise<CategoryDto[]> {
    const docs = await CategoryModel.find({}).sort({ sortOrder: 1, name: 1 }).lean();
    return docs.map((doc) => ({
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      ...(doc.description ? { description: doc.description } : {}),
      sortOrder: doc.sortOrder,
      isActive: doc.isActive,
    }));
  }

  async createCategory(input: AdminCategoryCreateInput): Promise<CategoryDto> {
    const slug = input.slug ? slugify(input.slug) : slugify(input.name);
    if (!slug) {
      throw AppError.badRequest('Unable to generate valid slug from category name');
    }

    const created = await CategoryModel.create({
      name: input.name,
      slug,
      ...(input.description ? { description: input.description } : {}),
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    });

    return {
      id: created._id.toString(),
      name: created.name,
      slug: created.slug,
      ...(created.description ? { description: created.description } : {}),
      sortOrder: created.sortOrder,
      isActive: created.isActive,
    };
  }

  async updateCategory(id: string, input: AdminCategoryUpdateInput): Promise<CategoryDto> {
    const doc = await CategoryModel.findById(id);
    if (!doc) {
      throw AppError.notFound('Product category not found');
    }

    if (input.name !== undefined) doc.name = input.name;
    if (input.slug !== undefined) doc.slug = slugify(input.slug);
    if (input.description !== undefined) doc.description = input.description;
    if (input.sortOrder !== undefined) doc.sortOrder = input.sortOrder;
    if (input.isActive !== undefined) doc.isActive = input.isActive;

    await doc.save();
    return {
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      ...(doc.description ? { description: doc.description } : {}),
      sortOrder: doc.sortOrder,
      isActive: doc.isActive,
    };
  }

  async deleteCategory(id: string): Promise<void> {
    const inUse = await ProductModel.exists({ categoryId: id, isArchived: false });
    if (inUse) {
      throw AppError.conflict('Category cannot be deleted while active products reference it');
    }
    const deleted = await CategoryModel.findByIdAndDelete(id);
    if (!deleted) {
      throw AppError.notFound('Product category not found');
    }
  }

  async listProducts(params: {
    page: number;
    limit: number;
    search?: string;
    includeArchived?: boolean;
  }): Promise<{ items: ProductDto[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = {};
    if (!params.includeArchived) {
      filter.isArchived = false;
    }
    if (params.search) {
      const safe = new RegExp(escapeRegex(params.search), 'i');
      filter.$or = [{ name: safe }, { 'variants.sku': safe }];
    }

    const skip = (params.page - 1) * params.limit;
    const [docs, total] = await Promise.all([
      ProductModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(params.limit),
      ProductModel.countDocuments(filter),
    ]);

    return {
      items: docs.map(toProductDto),
      meta: buildPaginationMeta(params.page, params.limit, total),
    };
  }

  async createProduct(input: AdminProductCreateInput): Promise<ProductDto> {
    const categoryExists = await CategoryModel.exists({ _id: input.categoryId });
    if (!categoryExists) {
      throw AppError.badRequest('Selected category does not exist');
    }

    const slug = input.slug ? slugify(input.slug) : slugify(input.name);
    if (!slug) {
      throw AppError.badRequest('Unable to generate valid slug from product name');
    }

    const variantsWithIds = input.variants.map((v) => ({
      _id: v.id ? new Types.ObjectId(v.id) : new Types.ObjectId(),
      sku: v.sku.trim().toUpperCase(),
      label: v.label,
      attributes: new Map(Object.entries(v.attributes ?? {})),
      priceInr: v.priceInr,
      ...(v.salePriceInr !== undefined ? { salePriceInr: v.salePriceInr } : {}),
      isActive: v.isActive,
    }));

    const created = await ProductModel.create({
      name: input.name,
      slug,
      description: input.description,
      collectionName: input.collection,
      categoryId: input.categoryId,
      images: input.images,
      specifications: new Map(Object.entries(input.specifications ?? {})),
      variants: variantsWithIds,
      isPublished: input.isPublished,
      isArchived: false,
    });

    // Initialize studio inventory rows cleanly for each variant
    await InventoryModel.insertMany(
      created.variants.map((variant, idx) => ({
        productId: created._id,
        variantId: variant._id,
        locationType: 'studio',
        locationId: 'main-studio',
        quantity: input.variants[idx]?.initialStock ?? 0,
        lowStockThreshold: 5,
      }))
    );

    return toProductDto(created);
  }

  async updateProduct(id: string, input: AdminProductUpdateInput): Promise<ProductDto> {
    const doc = await ProductModel.findById(id);
    if (!doc) {
      throw AppError.notFound('Jewellery product not found');
    }

    if (input.categoryId !== undefined) {
      const catExists = await CategoryModel.exists({ _id: input.categoryId });
      if (!catExists) {
        throw AppError.badRequest('Selected category does not exist');
      }
      doc.categoryId = new Types.ObjectId(input.categoryId);
    }

    if (input.name !== undefined) doc.name = input.name;
    if (input.slug !== undefined) doc.slug = slugify(input.slug);
    if (input.description !== undefined) doc.description = input.description;
    if (input.collection !== undefined) doc.collectionName = input.collection;
    if (input.images !== undefined) doc.images = input.images;
    if (input.specifications !== undefined) {
      doc.specifications = new Map(Object.entries(input.specifications));
    }
    if (input.isPublished !== undefined) doc.isPublished = input.isPublished;

    if (input.variants !== undefined) {
      const existingVariantIds = new Set(doc.variants.map((v) => v._id.toString()));
      const nextVariants: ProductVariantSubdocument[] = input.variants.map((v) => ({
        _id: v.id ? new Types.ObjectId(v.id) : new Types.ObjectId(),
        sku: v.sku.trim().toUpperCase(),
        label: v.label,
        attributes: new Map(Object.entries(v.attributes ?? {})),
        priceInr: v.priceInr,
        ...(v.salePriceInr !== undefined ? { salePriceInr: v.salePriceInr } : {}),
        isActive: v.isActive,
      }));
      doc.variants = nextVariants;

      const addedVariants = nextVariants.filter(
        (v) => !existingVariantIds.has(v._id.toString())
      );
      if (addedVariants.length > 0) {
        await InventoryModel.insertMany(
          addedVariants.map((variant) => ({
            productId: doc._id,
            variantId: variant._id,
            locationType: 'studio',
            locationId: 'main-studio',
            quantity: 0,
            lowStockThreshold: 5,
          }))
        );
      }
    }

    await doc.save();
    return toProductDto(doc);
  }

  async setArchivedStatus(id: string, isArchived: boolean): Promise<ProductDto> {
    const doc = await ProductModel.findById(id);
    if (!doc) {
      throw AppError.notFound('Jewellery product not found');
    }
    doc.isArchived = isArchived;
    if (isArchived) {
      doc.isPublished = false;
    }
    await doc.save();
    return toProductDto(doc);
  }
}
