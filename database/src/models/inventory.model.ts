import { model, models, Schema, type HydratedDocument, type Model, type Types } from 'mongoose';
import {
  INVENTORY_LOCATION_TYPES,
  STOCK_MOVEMENT_TYPES,
  type InventoryLocationType,
  type StockMovementType,
} from '@shyama/shared';

export interface InventoryDocument {
  productId: Types.ObjectId;
  variantId: Types.ObjectId;
  locationType: InventoryLocationType;
  locationId: string;
  quantity: number;
  lowStockThreshold: number;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedInventoryDocument = HydratedDocument<InventoryDocument>;

const inventorySchema = new Schema<InventoryDocument>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: Schema.Types.ObjectId, required: true },
    locationType: { type: String, required: true, enum: INVENTORY_LOCATION_TYPES, default: 'studio' },
    locationId: { type: String, required: true, trim: true, default: 'main-studio' },
    quantity: { type: Number, required: true, default: 0 },
    lowStockThreshold: { type: Number, required: true, default: 5, min: 0 },
  },
  {
    timestamps: true,
    collection: 'inventories',
  }
);

inventorySchema.index(
  { productId: 1, variantId: 1, locationType: 1, locationId: 1 },
  { unique: true }
);
inventorySchema.index({ quantity: 1, lowStockThreshold: 1 });

export const InventoryModel: Model<InventoryDocument> =
  (models.Inventory as Model<InventoryDocument> | undefined) ??
  model<InventoryDocument>('Inventory', inventorySchema);

export interface StockMovementDocument {
  productId: Types.ObjectId;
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
  updatedAt: Date;
}

export type HydratedStockMovementDocument = HydratedDocument<StockMovementDocument>;

const stockMovementSchema = new Schema<StockMovementDocument>(
  {
    productId: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    variantId: { type: Schema.Types.ObjectId, required: true },
    locationType: { type: String, required: true, enum: INVENTORY_LOCATION_TYPES },
    locationId: { type: String, required: true, trim: true },
    previousQuantity: { type: Number, required: true },
    quantityChanged: { type: Number, required: true },
    newQuantity: { type: Number, required: true },
    movementType: { type: String, required: true, enum: STOCK_MOVEMENT_TYPES },
    reason: { type: String, required: true, trim: true, maxlength: 300 },
    adminId: { type: Schema.Types.ObjectId, ref: 'Admin', required: true },
  },
  {
    timestamps: true,
    collection: 'stock_movements',
  }
);

stockMovementSchema.index({ productId: 1, variantId: 1, createdAt: -1 });
stockMovementSchema.index({ adminId: 1, createdAt: -1 });

export const StockMovementModel: Model<StockMovementDocument> =
  (models.StockMovement as Model<StockMovementDocument> | undefined) ??
  model<StockMovementDocument>('StockMovement', stockMovementSchema);
