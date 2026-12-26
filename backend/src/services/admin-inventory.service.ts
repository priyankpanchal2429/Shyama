import { Types } from 'mongoose';
import { AdminModel, PopUpEventModel, ProductModel } from '@shyama/database';
import type {
  AdminInventoryAdjustInput,
  AdminInventoryAllocateInput,
  AdminInventoryRowDto,
  AdminStockMovementRowDto,
  InventoryLocationType,
  PaginationMeta,
} from '@shyama/shared';
import { AppError } from '../errors/app-error';
import { buildPaginationMeta } from './query-helpers';
import type { SettingsService } from './settings.service';

/**
 * Handles concurrency-safe variant inventory adjustments, pop-up event allocations,
 * low-stock detection, and stock movement logs directly on Product documents.
 */
export class AdminInventoryService {
  constructor(private readonly settingsService: SettingsService) {}

  async listInventory(params: {
    lowStockOnly?: boolean;
    locationType?: InventoryLocationType;
  }): Promise<AdminInventoryRowDto[]> {
    const products = await ProductModel.find({ isArchived: false })
      .sort({ updatedAt: -1 })
      .lean();

    const rows: AdminInventoryRowDto[] = [];
    for (const prod of products) {
      for (const variant of prod.variants) {
        if (!params.locationType || params.locationType === 'studio') {
          const isLowStock = variant.studioQuantity <= variant.lowStockThreshold;
          if (!params.lowStockOnly || isLowStock) {
            rows.push({
              id: `${prod._id.toString()}:${variant._id.toString()}:studio:main-studio`,
              productId: prod._id.toString(),
              variantId: variant._id.toString(),
              locationType: 'studio',
              locationId: 'main-studio',
              quantity: variant.studioQuantity,
              lowStockThreshold: variant.lowStockThreshold,
              updatedAt: prod.updatedAt.toISOString(),
              productName: prod.name,
              productSlug: prod.slug,
              sku: variant.sku,
              variantLabel: variant.label,
              priceInr: variant.salePriceInr ?? variant.priceInr,
              isLowStock,
            });
          }
        }

        if (!params.locationType || params.locationType === 'event') {
          for (const alloc of variant.eventAllocations ?? []) {
            const isLowStock = alloc.quantity <= alloc.lowStockThreshold;
            if (!params.lowStockOnly || isLowStock) {
              rows.push({
                id: `${prod._id.toString()}:${variant._id.toString()}:event:${alloc.eventId}`,
                productId: prod._id.toString(),
                variantId: variant._id.toString(),
                locationType: 'event',
                locationId: alloc.eventId,
                quantity: alloc.quantity,
                lowStockThreshold: alloc.lowStockThreshold,
                updatedAt: (alloc.updatedAt ?? prod.updatedAt).toISOString(),
                productName: prod.name,
                productSlug: prod.slug,
                sku: variant.sku,
                variantLabel: variant.label,
                priceInr: variant.salePriceInr ?? variant.priceInr,
                isLowStock,
              });
            }
          }
        }
      }
    }

    rows.sort((a, b) => a.quantity - b.quantity);
    return rows;
  }

  async listStockMovements(params: {
    page: number;
    limit: number;
    productId?: string;
  }): Promise<{ items: AdminStockMovementRowDto[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = {};
    if (params.productId) {
      filter._id = params.productId;
    }

    const products = await ProductModel.find(filter)
      .select('name variants._id variants.sku variants.label stockMovements')
      .lean();

    const flattened: Array<{
      productId: string;
      productName: string;
      sku?: string;
      variantLabel?: string;
      mov: NonNullable<(typeof products)[number]['stockMovements']>[number];
    }> = [];

    for (const prod of products) {
      for (const mov of prod.stockMovements ?? []) {
        const variant = prod.variants.find(
          (v) => v._id.toString() === mov.variantId.toString()
        );
        flattened.push({
          productId: prod._id.toString(),
          productName: prod.name,
          sku: variant?.sku,
          variantLabel: variant?.label,
          mov,
        });
      }
    }

    flattened.sort(
      (a, b) => new Date(b.mov.createdAt).getTime() - new Date(a.mov.createdAt).getTime()
    );

    const total = flattened.length;
    const skip = (params.page - 1) * params.limit;
    const pageSlice = flattened.slice(skip, skip + params.limit);

    const adminIds = Array.from(new Set(pageSlice.map((entry) => entry.mov.adminId.toString())));
    const admins =
      adminIds.length > 0 ? await AdminModel.find({ _id: { $in: adminIds } }).lean() : [];
    const adminMap = new Map(admins.map((a) => [a._id.toString(), a.fullName]));

    return {
      items: pageSlice.map(({ productId, productName, sku, variantLabel, mov }) => ({
        id: mov._id.toString(),
        productId,
        variantId: mov.variantId.toString(),
        locationType: mov.locationType,
        locationId: mov.locationId,
        previousQuantity: mov.previousQuantity,
        quantityChanged: mov.quantityChanged,
        newQuantity: mov.newQuantity,
        movementType: mov.movementType,
        reason: mov.reason,
        adminId: mov.adminId.toString(),
        createdAt: new Date(mov.createdAt).toISOString(),
        productName,
        sku,
        variantLabel,
        adminName: adminMap.get(mov.adminId.toString()),
      })),
      meta: buildPaginationMeta(params.page, params.limit, total),
    };
  }

  async adjustInventory(
    input: AdminInventoryAdjustInput,
    actingAdmin: { id: string; canAllowNegative: boolean }
  ): Promise<AdminInventoryRowDto> {
    const product = await ProductModel.findOne({ _id: input.productId, isArchived: false }).lean();
    if (!product) {
      throw AppError.notFound('Product not found or archived');
    }
    const variant = product.variants.find((v) => v._id.toString() === input.variantId);
    if (!variant) {
      throw AppError.notFound('Product variant not found');
    }

    const { allowNegativeInventory } = await this.settingsService.getEffectiveSettings();
    const negativePermitted = allowNegativeInventory && actingAdmin.canAllowNegative;

    if (input.locationType === 'studio') {
      const elemMatch: Record<string, unknown> = { _id: variant._id };
      if (input.quantityDelta < 0 && !negativePermitted) {
        elemMatch.studioQuantity = { $gte: Math.abs(input.quantityDelta) };
      }

      const setFields: Record<string, unknown> = {};
      if (input.lowStockThreshold !== undefined) {
        setFields['variants.$.lowStockThreshold'] = input.lowStockThreshold;
      }

      const updatedDoc = await ProductModel.findOneAndUpdate(
        {
          _id: product._id,
          isArchived: false,
          variants: { $elemMatch: elemMatch },
        },
        {
          $inc: { 'variants.$.studioQuantity': input.quantityDelta },
          ...(Object.keys(setFields).length > 0 ? { $set: setFields } : {}),
        },
        { returnDocument: 'after' }
      );

      if (!updatedDoc) {
        throw new AppError({
          statusCode: 409,
          code: 'INSUFFICIENT_STOCK',
          message: 'Insufficient stock available for this adjustment (negative stock prevented)',
        });
      }

      const updatedVariant = updatedDoc.variants.find(
        (v) => v._id.toString() === variant._id.toString()
      )!;
      const newQuantity = updatedVariant.studioQuantity;
      const previousQuantity = newQuantity - input.quantityDelta;

      await ProductModel.updateOne(
        { _id: product._id },
        {
          $push: {
            stockMovements: {
              $each: [
                {
                  _id: new Types.ObjectId(),
                  variantId: variant._id,
                  locationType: 'studio',
                  locationId: input.locationId,
                  previousQuantity,
                  quantityChanged: input.quantityDelta,
                  newQuantity,
                  movementType: input.movementType,
                  reason: input.reason,
                  adminId: new Types.ObjectId(actingAdmin.id),
                  createdAt: new Date(),
                },
              ],
              $slice: -200,
            },
          },
        }
      );

      return {
        id: `${product._id.toString()}:${variant._id.toString()}:studio:${input.locationId}`,
        productId: product._id.toString(),
        variantId: variant._id.toString(),
        locationType: 'studio',
        locationId: input.locationId,
        quantity: newQuantity,
        lowStockThreshold: updatedVariant.lowStockThreshold,
        updatedAt: updatedDoc.updatedAt.toISOString(),
        productName: product.name,
        productSlug: product.slug,
        sku: variant.sku,
        variantLabel: variant.label,
        priceInr: variant.salePriceInr ?? variant.priceInr,
        isLowStock: newQuantity <= updatedVariant.lowStockThreshold,
      };
    }

    // Event location adjustment on embedded eventAllocations
    const prodDoc = await ProductModel.findOne({ _id: input.productId, isArchived: false });
    if (!prodDoc) throw AppError.notFound('Product not found or archived');
    const targetVariant = prodDoc.variants.find((v) => v._id.toString() === input.variantId);
    if (!targetVariant) throw AppError.notFound('Product variant not found');

    let alloc = targetVariant.eventAllocations.find((a) => a.eventId === input.locationId);
    if (!alloc) {
      if (input.quantityDelta < 0 && !negativePermitted) {
        throw new AppError({
          statusCode: 409,
          code: 'INSUFFICIENT_STOCK',
          message: 'Insufficient stock available for this adjustment (negative stock prevented)',
        });
      }
      targetVariant.eventAllocations.push({
        eventId: input.locationId,
        quantity: 0,
        lowStockThreshold: input.lowStockThreshold ?? 2,
        updatedAt: new Date(),
      });
      alloc = targetVariant.eventAllocations[targetVariant.eventAllocations.length - 1]!;
    }

    const previousQuantity = alloc.quantity;
    const newQuantity = previousQuantity + input.quantityDelta;
    if (newQuantity < 0 && !negativePermitted) {
      throw new AppError({
        statusCode: 409,
        code: 'INSUFFICIENT_STOCK',
        message: 'Insufficient stock available for this adjustment (negative stock prevented)',
      });
    }

    alloc.quantity = newQuantity;
    if (input.lowStockThreshold !== undefined) {
      alloc.lowStockThreshold = input.lowStockThreshold;
    }
    alloc.updatedAt = new Date();

    prodDoc.stockMovements.push({
      _id: new Types.ObjectId(),
      variantId: targetVariant._id,
      locationType: 'event',
      locationId: input.locationId,
      previousQuantity,
      quantityChanged: input.quantityDelta,
      newQuantity,
      movementType: input.movementType,
      reason: input.reason,
      adminId: new Types.ObjectId(actingAdmin.id),
      createdAt: new Date(),
    });
    if (prodDoc.stockMovements.length > 200) {
      prodDoc.stockMovements = prodDoc.stockMovements.slice(-200);
    }

    await prodDoc.save();

    return {
      id: `${prodDoc._id.toString()}:${targetVariant._id.toString()}:event:${input.locationId}`,
      productId: prodDoc._id.toString(),
      variantId: targetVariant._id.toString(),
      locationType: 'event',
      locationId: input.locationId,
      quantity: alloc.quantity,
      lowStockThreshold: alloc.lowStockThreshold,
      updatedAt: prodDoc.updatedAt.toISOString(),
      productName: prodDoc.name,
      productSlug: prodDoc.slug,
      sku: targetVariant.sku,
      variantLabel: targetVariant.label,
      priceInr: targetVariant.salePriceInr ?? targetVariant.priceInr,
      isLowStock: alloc.quantity <= alloc.lowStockThreshold,
    };
  }

  async allocateToEvent(
    input: AdminInventoryAllocateInput,
    adminId: string
  ): Promise<{ studioQuantity: number; eventQuantity: number }> {
    const [product, event] = await Promise.all([
      ProductModel.findOne({ _id: input.productId, isArchived: false }).lean(),
      PopUpEventModel.findById(input.eventId).lean(),
    ]);

    if (!product) throw AppError.notFound('Product not found or archived');
    if (!event) throw AppError.notFound('Pop-up event not found');
    const variant = product.variants.find((v) => v._id.toString() === input.variantId);
    if (!variant) throw AppError.notFound('Product variant not found');

    const studioAfterDoc = await ProductModel.findOneAndUpdate(
      {
        _id: product._id,
        isArchived: false,
        variants: {
          $elemMatch: {
            _id: variant._id,
            studioQuantity: { $gte: input.quantity },
          },
        },
      },
      { $inc: { 'variants.$.studioQuantity': -input.quantity } },
      { returnDocument: 'after' }
    );

    if (!studioAfterDoc) {
      throw new AppError({
        statusCode: 409,
        code: 'INSUFFICIENT_STOCK',
        message: 'Insufficient studio stock to allocate to this pop-up event',
      });
    }

    const updatedVariant = studioAfterDoc.variants.find(
      (v) => v._id.toString() === variant._id.toString()
    )!;
    let eventAlloc = updatedVariant.eventAllocations.find(
      (a) => a.eventId === event._id.toString()
    );
    const prevEventQty = eventAlloc?.quantity ?? 0;

    if (!eventAlloc) {
      updatedVariant.eventAllocations.push({
        eventId: event._id.toString(),
        quantity: input.quantity,
        lowStockThreshold: 2,
        updatedAt: new Date(),
      });
      eventAlloc = updatedVariant.eventAllocations[updatedVariant.eventAllocations.length - 1]!;
    } else {
      eventAlloc.quantity += input.quantity;
      eventAlloc.updatedAt = new Date();
    }

    const now = new Date();
    studioAfterDoc.stockMovements.push(
      {
        _id: new Types.ObjectId(),
        variantId: variant._id,
        locationType: 'studio',
        locationId: 'main-studio',
        previousQuantity: updatedVariant.studioQuantity + input.quantity,
        quantityChanged: -input.quantity,
        newQuantity: updatedVariant.studioQuantity,
        movementType: 'allocation_out',
        reason: `Allocated to ${event.title}: ${input.reason}`,
        adminId: new Types.ObjectId(adminId),
        createdAt: now,
      },
      {
        _id: new Types.ObjectId(),
        variantId: variant._id,
        locationType: 'event',
        locationId: event._id.toString(),
        previousQuantity: prevEventQty,
        quantityChanged: input.quantity,
        newQuantity: eventAlloc.quantity,
        movementType: 'allocation_in',
        reason: `Allocated from studio: ${input.reason}`,
        adminId: new Types.ObjectId(adminId),
        createdAt: now,
      }
    );
    if (studioAfterDoc.stockMovements.length > 200) {
      studioAfterDoc.stockMovements = studioAfterDoc.stockMovements.slice(-200);
    }

    await studioAfterDoc.save();

    return {
      studioQuantity: updatedVariant.studioQuantity,
      eventQuantity: eventAlloc.quantity,
    };
  }
}
