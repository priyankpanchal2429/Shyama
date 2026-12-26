import { ProductModel, WishlistModel } from '@shyama/database';
import type { WishlistItemDto } from '@shyama/shared';
import { AppError } from '../errors/app-error';
import type { PublicCatalogService } from './public-catalog.service';

/**
 * Manages customer-isolated jewellery wishlists.
 */
export class WishlistService {
  constructor(private readonly publicCatalogService: PublicCatalogService) {}

  async listWishlist(customerId: string): Promise<WishlistItemDto[]> {
    const docs = await WishlistModel.find({ customerId }).sort({ createdAt: -1 }).lean();
    const productIds = docs.map((d) => d.productId.toString());
    const productMap = await this.publicCatalogService.getProductsByIds(productIds);

    return docs
      .filter((doc) => productMap.has(doc.productId.toString()))
      .map((doc) => ({
        id: doc._id.toString(),
        customerId: doc.customerId.toString(),
        productId: doc.productId.toString(),
        createdAt: doc.createdAt.toISOString(),
        product: productMap.get(doc.productId.toString()),
      }));
  }

  async addItem(customerId: string, productId: string): Promise<WishlistItemDto> {
    const exists = await ProductModel.exists({
      _id: productId,
      isPublished: true,
      isArchived: false,
    });
    if (!exists) {
      throw AppError.notFound('Jewellery product not found');
    }

    const saved = await WishlistModel.findOneAndUpdate(
      { customerId, productId },
      { $setOnInsert: { customerId, productId } },
      { upsert: true, returnDocument: 'after' }
    );

    const productMap = await this.publicCatalogService.getProductsByIds([productId]);
    return {
      id: saved._id.toString(),
      customerId: saved.customerId.toString(),
      productId: saved.productId.toString(),
      createdAt: saved.createdAt.toISOString(),
      product: productMap.get(productId),
    };
  }

  async removeItem(customerId: string, productId: string): Promise<void> {
    await WishlistModel.deleteOne({ customerId, productId });
  }
}
