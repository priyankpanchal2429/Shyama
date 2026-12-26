import { ProductModel, UserModel } from '@shyama/database';
import type { WishlistItemDto } from '@shyama/shared';
import { AppError } from '../errors/app-error';
import type { PublicCatalogService } from './public-catalog.service';

/**
 * Manages customer-isolated jewellery wishlists stored directly on the User document.
 */
export class WishlistService {
  constructor(private readonly publicCatalogService: PublicCatalogService) {}

  async listWishlist(customerId: string): Promise<WishlistItemDto[]> {
    const user = await UserModel.findById(customerId).select('wishlistProductIds createdAt').lean();
    const productIds = (user?.wishlistProductIds ?? []).map((id) => id.toString());
    if (productIds.length === 0) return [];

    const productMap = await this.publicCatalogService.getProductsByIds(productIds);
    const createdIso = user?.createdAt ? user.createdAt.toISOString() : new Date().toISOString();

    return [...productIds]
      .reverse()
      .filter((productId) => productMap.has(productId))
      .map((productId) => ({
        id: `${customerId}:${productId}`,
        customerId,
        productId,
        createdAt: createdIso,
        product: productMap.get(productId),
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

    await UserModel.updateOne(
      { _id: customerId },
      { $addToSet: { wishlistProductIds: productId } }
    );

    const productMap = await this.publicCatalogService.getProductsByIds([productId]);
    return {
      id: `${customerId}:${productId}`,
      customerId,
      productId,
      createdAt: new Date().toISOString(),
      product: productMap.get(productId),
    };
  }

  async removeItem(customerId: string, productId: string): Promise<void> {
    await UserModel.updateOne(
      { _id: customerId },
      { $pull: { wishlistProductIds: productId } }
    );
  }
}
