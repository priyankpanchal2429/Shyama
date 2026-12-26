import {
  CategoryModel,
  InventoryModel,
  ProductModel,
  type HydratedProductDocument,
  type ProductVariantSubdocument,
} from '@shyama/database';
import type {
  CategoryDto,
  PaginationMeta,
  PublicProductDto,
  PublicProductVariantDto,
  PublicProductsQueryInput,
  StockAvailabilityStatus,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { buildPaginationMeta, escapeRegex } from './query-helpers';

function mapToRecord(mapLike: Map<string, string> | Record<string, string> | undefined): Record<string, string> {
  if (!mapLike) return {};
  if (mapLike instanceof Map) {
    return Object.fromEntries(mapLike.entries());
  }
  return { ...mapLike };
}

function resolveStockStatus(quantity: number, lowStockThreshold: number): StockAvailabilityStatus {
  if (quantity <= 0) return 'out_of_stock';
  if (quantity <= lowStockThreshold) return 'low_stock';
  return 'in_stock';
}

/**
 * Public read service for jewellery categories, published products, and live variant availability.
 */
export class PublicCatalogService {
  async listCategories(): Promise<CategoryDto[]> {
    const docs = await CategoryModel.find({ isActive: true })
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    return docs.map((doc) => ({
      id: doc._id.toString(),
      name: doc.name,
      slug: doc.slug,
      ...(doc.description ? { description: doc.description } : {}),
      sortOrder: doc.sortOrder,
      isActive: doc.isActive,
    }));
  }

  async listProducts(query: PublicProductsQueryInput): Promise<{
    items: PublicProductDto[];
    meta: PaginationMeta;
  }> {
    const filter: Record<string, unknown> = {
      isPublished: true,
      isArchived: false,
    };

    if (query.collection) {
      filter.collectionName = query.collection;
    }

    if (query.categoryId) {
      filter.categoryId = query.categoryId;
    } else if (query.categorySlug) {
      const cat = await CategoryModel.findOne({
        slug: query.categorySlug.toLowerCase(),
        isActive: true,
      }).lean();
      if (!cat) {
        return {
          items: [],
          meta: buildPaginationMeta(query.page, query.limit, 0),
        };
      }
      filter.categoryId = cat._id;
    }

    if (query.saleOnly) {
      filter.variants = {
        $elemMatch: {
          isActive: true,
          salePriceInr: { $gt: 0 },
        },
      };
    }

    if (query.search) {
      const safe = new RegExp(escapeRegex(query.search), 'i');
      filter.$or = [
        { name: safe },
        { description: safe },
        { 'variants.sku': safe },
      ];
    }

    const skip = (query.page - 1) * query.limit;
    const [products, total] = await Promise.all([
      ProductModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(query.limit),
      ProductModel.countDocuments(filter),
    ]);

    const items = await this.hydratePublicProducts(products);
    return {
      items,
      meta: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getProductBySlug(slug: string): Promise<PublicProductDto> {
    const product = await ProductModel.findOne({
      slug: slug.trim().toLowerCase(),
      isPublished: true,
      isArchived: false,
    });

    if (!product) {
      throw AppError.notFound('Jewellery product not found');
    }

    const hydrated = await this.hydratePublicProducts([product]);
    return hydrated[0]!;
  }

  async getProductsByIds(productIds: string[]): Promise<Map<string, PublicProductDto>> {
    if (productIds.length === 0) return new Map();
    const docs = await ProductModel.find({
      _id: { $in: productIds },
      isPublished: true,
      isArchived: false,
    });
    const hydrated = await this.hydratePublicProducts(docs);
    return new Map(hydrated.map((p) => [p.id, p]));
  }

  private async hydratePublicProducts(
    products: HydratedProductDocument[]
  ): Promise<PublicProductDto[]> {
    if (products.length === 0) return [];

    const categoryIds = Array.from(new Set(products.map((p) => p.categoryId.toString())));
    const productIds = products.map((p) => p._id);

    const [categories, studioInventories] = await Promise.all([
      CategoryModel.find({ _id: { $in: categoryIds }, isActive: true }).lean(),
      InventoryModel.find({
        productId: { $in: productIds },
        locationType: 'studio',
      }).lean(),
    ]);

    const categoryMap = new Map(
      categories.map((cat) => [
        cat._id.toString(),
        { id: cat._id.toString(), name: cat.name, slug: cat.slug },
      ])
    );

    const inventoryMap = new Map<string, { quantity: number; lowStockThreshold: number }>();
    for (const inv of studioInventories) {
      const key = `${inv.productId.toString()}:${inv.variantId.toString()}`;
      const existing = inventoryMap.get(key);
      if (existing) {
        existing.quantity += inv.quantity;
        existing.lowStockThreshold = Math.max(existing.lowStockThreshold, inv.lowStockThreshold);
      } else {
        inventoryMap.set(key, {
          quantity: inv.quantity,
          lowStockThreshold: inv.lowStockThreshold,
        });
      }
    }

    return products.map((doc) => {
      const variants: PublicProductVariantDto[] = doc.variants
        .filter((v: ProductVariantSubdocument) => v.isActive)
        .map((variant: ProductVariantSubdocument) => {
          const inv = inventoryMap.get(`${doc._id.toString()}:${variant._id.toString()}`);
          const qty = inv?.quantity ?? 0;
          const threshold = inv?.lowStockThreshold ?? 5;
          const stockStatus = resolveStockStatus(qty, threshold);

          return {
            id: variant._id.toString(),
            sku: variant.sku,
            label: variant.label,
            attributes: mapToRecord(variant.attributes),
            priceInr: variant.priceInr,
            ...(variant.salePriceInr !== undefined ? { salePriceInr: variant.salePriceInr } : {}),
            isActive: variant.isActive,
            inStock: qty > 0,
            stockStatus,
          };
        });

      const cat = categoryMap.get(doc.categoryId.toString());

      return {
        id: doc._id.toString(),
        name: doc.name,
        slug: doc.slug,
        description: doc.description,
        collection: doc.collectionName,
        categoryId: doc.categoryId.toString(),
        ...(cat ? { category: cat } : {}),
        images: [...doc.images],
        specifications: mapToRecord(doc.specifications),
        variants,
        isPublished: doc.isPublished,
        isArchived: doc.isArchived,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      };
    });
  }
}
