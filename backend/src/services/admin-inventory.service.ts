import {
  AdminModel,
  InventoryModel,
  PopUpEventModel,
  ProductModel,
  StockMovementModel,
  withOptionalTransaction,
} from '@shyama/database';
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
 * low-stock detection, and immutable StockMovement audit records.
 */
export class AdminInventoryService {
  constructor(private readonly settingsService: SettingsService) {}

  async listInventory(params: {
    lowStockOnly?: boolean;
    locationType?: InventoryLocationType;
  }): Promise<AdminInventoryRowDto[]> {
    const filter: Record<string, unknown> = {};
    if (params.locationType) {
      filter.locationType = params.locationType;
    }
    if (params.lowStockOnly) {
      filter.$expr = { $lte: ['$quantity', '$lowStockThreshold'] };
    }

    const docs = await InventoryModel.find(filter).sort({ quantity: 1, updatedAt: -1 }).lean();
    if (docs.length === 0) return [];

    const productIds = Array.from(new Set(docs.map((d) => d.productId.toString())));
    const products = await ProductModel.find({ _id: { $in: productIds }, isArchived: false }).lean();
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const rows: AdminInventoryRowDto[] = [];
    for (const inv of docs) {
      const prod = productMap.get(inv.productId.toString());
      if (!prod) continue;
      const variant = prod.variants.find((v) => v._id.toString() === inv.variantId.toString());
      if (!variant) continue;

      rows.push({
        id: inv._id.toString(),
        productId: inv.productId.toString(),
        variantId: inv.variantId.toString(),
        locationType: inv.locationType,
        locationId: inv.locationId,
        quantity: inv.quantity,
        lowStockThreshold: inv.lowStockThreshold,
        updatedAt: inv.updatedAt.toISOString(),
        productName: prod.name,
        productSlug: prod.slug,
        sku: variant.sku,
        variantLabel: variant.label,
        priceInr: variant.salePriceInr ?? variant.priceInr,
        isLowStock: inv.quantity <= inv.lowStockThreshold,
      });
    }

    return rows;
  }

  async listStockMovements(params: {
    page: number;
    limit: number;
    productId?: string;
  }): Promise<{ items: AdminStockMovementRowDto[]; meta: PaginationMeta }> {
    const filter: Record<string, unknown> = {};
    if (params.productId) {
      filter.productId = params.productId;
    }

    const skip = (params.page - 1) * params.limit;
    const [docs, total] = await Promise.all([
      StockMovementModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(params.limit).lean(),
      StockMovementModel.countDocuments(filter),
    ]);

    const productIds = Array.from(new Set(docs.map((d) => d.productId.toString())));
    const adminIds = Array.from(new Set(docs.map((d) => d.adminId.toString())));
    const [products, admins] = await Promise.all([
      productIds.length > 0 ? ProductModel.find({ _id: { $in: productIds } }).lean() : [],
      adminIds.length > 0 ? AdminModel.find({ _id: { $in: adminIds } }).lean() : [],
    ]);

    const productMap = new Map(products.map((p) => [p._id.toString(), p]));
    const adminMap = new Map(admins.map((a) => [a._id.toString(), a.fullName]));

    return {
      items: docs.map((doc) => {
        const prod = productMap.get(doc.productId.toString());
        const variant = prod?.variants.find((v) => v._id.toString() === doc.variantId.toString());
        return {
          id: doc._id.toString(),
          productId: doc.productId.toString(),
          variantId: doc.variantId.toString(),
          locationType: doc.locationType,
          locationId: doc.locationId,
          previousQuantity: doc.previousQuantity,
          quantityChanged: doc.quantityChanged,
          newQuantity: doc.newQuantity,
          movementType: doc.movementType,
          reason: doc.reason,
          adminId: doc.adminId.toString(),
          createdAt: doc.createdAt.toISOString(),
          productName: prod?.name,
          sku: variant?.sku,
          variantLabel: variant?.label,
          adminName: adminMap.get(doc.adminId.toString()),
        };
      }),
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

    const result = await withOptionalTransaction(async (session) => {
      const baseKey = {
        productId: product._id,
        variantId: variant._id,
        locationType: input.locationType,
        locationId: input.locationId,
      };

      // Ensure baseline row exists if adjusting an uninitialized location cleanly
      if (input.quantityDelta > 0 || negativePermitted) {
        await InventoryModel.updateOne(
          baseKey,
          {
            $setOnInsert: {
              ...baseKey,
              quantity: 0,
              lowStockThreshold: input.lowStockThreshold ?? 5,
            },
          },
          { upsert: true, session: session ?? undefined }
        );
      }

      const atomicFilter: Record<string, unknown> = { ...baseKey };
      if (input.quantityDelta < 0 && !negativePermitted) {
        atomicFilter.quantity = { $gte: Math.abs(input.quantityDelta) };
      }

      const updateOps: Record<string, unknown> = {
        $inc: { quantity: input.quantityDelta },
      };
      if (input.lowStockThreshold !== undefined) {
        updateOps.$set = { lowStockThreshold: input.lowStockThreshold };
      }

      const updated = await InventoryModel.findOneAndUpdate(atomicFilter, updateOps, {
        returnDocument: 'after',
        session: session ?? undefined,
      });

      if (!updated) {
        throw new AppError({
          statusCode: 409,
          code: 'INSUFFICIENT_STOCK',
          message: 'Insufficient stock available for this adjustment (negative stock prevented)',
        });
      }

      const newQuantity = updated.quantity;
      const previousQuantity = newQuantity - input.quantityDelta;

      await StockMovementModel.create(
        [
          {
            productId: product._id,
            variantId: variant._id,
            locationType: input.locationType,
            locationId: input.locationId,
            previousQuantity,
            quantityChanged: input.quantityDelta,
            newQuantity,
            movementType: input.movementType,
            reason: input.reason,
            adminId: actingAdmin.id,
          },
        ],
        { session: session ?? undefined }
      );

      return updated;
    });

    return {
      id: result._id.toString(),
      productId: result.productId.toString(),
      variantId: result.variantId.toString(),
      locationType: result.locationType,
      locationId: result.locationId,
      quantity: result.quantity,
      lowStockThreshold: result.lowStockThreshold,
      updatedAt: result.updatedAt.toISOString(),
      productName: product.name,
      productSlug: product.slug,
      sku: variant.sku,
      variantLabel: variant.label,
      priceInr: variant.salePriceInr ?? variant.priceInr,
      isLowStock: result.quantity <= result.lowStockThreshold,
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

    return withOptionalTransaction(async (session) => {
      const studioFilter = {
        productId: product._id,
        variantId: variant._id,
        locationType: 'studio' as const,
        locationId: 'main-studio',
        quantity: { $gte: input.quantity },
      };

      const studioAfter = await InventoryModel.findOneAndUpdate(
        studioFilter,
        { $inc: { quantity: -input.quantity } },
        { returnDocument: 'after', session: session ?? undefined }
      );

      if (!studioAfter) {
        throw new AppError({
          statusCode: 409,
          code: 'INSUFFICIENT_STOCK',
          message: 'Insufficient studio stock to allocate to this pop-up event',
        });
      }

      const eventAfter = await InventoryModel.findOneAndUpdate(
        {
          productId: product._id,
          variantId: variant._id,
          locationType: 'event',
          locationId: event._id.toString(),
        },
        {
          $inc: { quantity: input.quantity },
          $setOnInsert: { lowStockThreshold: 2 },
        },
        { upsert: true, returnDocument: 'after', session: session ?? undefined }
      );

      await StockMovementModel.create(
        [
          {
            productId: product._id,
            variantId: variant._id,
            locationType: 'studio',
            locationId: 'main-studio',
            previousQuantity: studioAfter.quantity + input.quantity,
            quantityChanged: -input.quantity,
            newQuantity: studioAfter.quantity,
            movementType: 'allocation_out',
            reason: `Allocated to ${event.title}: ${input.reason}`,
            adminId,
          },
          {
            productId: product._id,
            variantId: variant._id,
            locationType: 'event',
            locationId: event._id.toString(),
            previousQuantity: eventAfter.quantity - input.quantity,
            quantityChanged: input.quantity,
            newQuantity: eventAfter.quantity,
            movementType: 'allocation_in',
            reason: `Allocated from studio: ${input.reason}`,
            adminId,
          },
        ],
        { session: session ?? undefined, ordered: true }
      );

      return {
        studioQuantity: studioAfter.quantity,
        eventQuantity: eventAfter.quantity,
      };
    });
  }
}
