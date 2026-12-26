import { Types } from 'mongoose';
import {
  ProductModel,
  StoreModel,
  ensureSingletonDefaults,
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
 * Admin CRUD service for product categories (stored on Store) and multi-variant jewellery items
 * (with variant stock embedded directly on Product).
 */
export class AdminCatalogService {
  private async getOrCreateStore() {
    await ensureSingletonDefaults();
    const store = await StoreModel.findOne({ singletonKey: 'default' });
    if (!store) {
      throw AppError.notFound('Store document missing');
    }
    return store;
  }

  async listCategories(): Promise<CategoryDto[]> {
    const store = await StoreModel.findOne({ singletonKey: 'default' }).select('categories').lean();
    const cats = [...(store?.categories ?? [])].sort(
      (a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
    );
    return cats.map((doc) => ({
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

    const store = await this.getOrCreateStore();
    if (store.categories.some((c) => c.slug === slug)) {
      throw AppError.conflict('A category with this slug already exists');
    }

    const catId = new Types.ObjectId();
    store.categories.push({
      _id: catId,
      name: input.name,
      slug,
      ...(input.description ? { description: input.description } : {}),
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    });
    await store.save();

    return {
      id: catId.toString(),
      name: input.name,
      slug,
      ...(input.description ? { description: input.description } : {}),
      sortOrder: input.sortOrder,
      isActive: input.isActive,
    };
  }

  async updateCategory(id: string, input: AdminCategoryUpdateInput): Promise<CategoryDto> {
    const store = await this.getOrCreateStore();
    const cat = store.categories.find((c) => c._id.toString() === id);
    if (!cat) {
      throw AppError.notFound('Product category not found');
    }

    if (input.name !== undefined) cat.name = input.name;
    if (input.slug !== undefined) {
      const nextSlug = slugify(input.slug);
      if (store.categories.some((c) => c._id.toString() !== id && c.slug === nextSlug)) {
        throw AppError.conflict('A category with this slug already exists');
      }
      cat.slug = nextSlug;
    }
    if (input.description !== undefined) cat.description = input.description;
    if (input.sortOrder !== undefined) cat.sortOrder = input.sortOrder;
    if (input.isActive !== undefined) cat.isActive = input.isActive;

    await store.save();
    return {
      id: cat._id.toString(),
      name: cat.name,
      slug: cat.slug,
      ...(cat.description ? { description: cat.description } : {}),
      sortOrder: cat.sortOrder,
      isActive: cat.isActive,
    };
  }

  async deleteCategory(id: string): Promise<void> {
    const inUse = await ProductModel.exists({ categoryId: id, isArchived: false });
    if (inUse) {
      throw AppError.conflict('Category cannot be deleted while active products reference it');
    }

    const store = await this.getOrCreateStore();
    const beforeLen = store.categories.length;
    store.categories = store.categories.filter((c) => c._id.toString() !== id);
    if (store.categories.length === beforeLen) {
      throw AppError.notFound('Product category not found');
    }
    await store.save();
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
    const store = await StoreModel.findOne({ singletonKey: 'default' }).select('categories').lean();
    const categoryExists = store?.categories.some((c) => c._id.toString() === input.categoryId);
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
      studioQuantity: v.initialStock ?? 0,
      lowStockThreshold: 5,
      eventAllocations: [],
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
      stockMovements: [],
      isPublished: input.isPublished,
      isArchived: false,
    });

    return toProductDto(created);
  }

  async updateProduct(id: string, input: AdminProductUpdateInput): Promise<ProductDto> {
    const doc = await ProductModel.findById(id);
    if (!doc) {
      throw AppError.notFound('Jewellery product not found');
    }

    if (input.categoryId !== undefined) {
      const store = await StoreModel.findOne({ singletonKey: 'default' }).select('categories').lean();
      const catExists = store?.categories.some((c) => c._id.toString() === input.categoryId);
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
      const existingById = new Map(doc.variants.map((v) => [v._id.toString(), v]));
      const nextVariants: ProductVariantSubdocument[] = input.variants.map((v) => {
        const variantId = v.id ? new Types.ObjectId(v.id) : new Types.ObjectId();
        const prev = existingById.get(variantId.toString());
        return {
          _id: variantId,
          sku: v.sku.trim().toUpperCase(),
          label: v.label,
          attributes: new Map(Object.entries(v.attributes ?? {})),
          priceInr: v.priceInr,
          ...(v.salePriceInr !== undefined ? { salePriceInr: v.salePriceInr } : {}),
          isActive: v.isActive,
          studioQuantity: prev?.studioQuantity ?? v.initialStock ?? 0,
          lowStockThreshold: prev?.lowStockThreshold ?? 5,
          eventAllocations: prev?.eventAllocations ?? [],
        };
      });
      doc.variants = nextVariants;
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
