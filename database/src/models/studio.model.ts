import { model, models, Schema, type HydratedDocument, type Model, type Types } from 'mongoose';
import { APPOINTMENT_STATUSES, type AppointmentStatus } from '@shyama/shared';

export const NAIL_ITEM_KINDS = ['service', 'portfolio'] as const;
export type NailItemKind = (typeof NAIL_ITEM_KINDS)[number];

export interface NailDocument {
  kind: NailItemKind;
  name?: string;
  title?: string;
  category: string;
  description?: string;
  priceInr?: number;
  durationMinutes?: number;
  images: string[];
  imageUrl?: string;
  caption?: string;
  isAvailable: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedNailDocument = HydratedDocument<NailDocument>;

const nailSchema = new Schema<NailDocument>(
  {
    kind: { type: String, required: true, enum: NAIL_ITEM_KINDS },
    name: { type: String, trim: true, maxlength: 120 },
    title: { type: String, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 2000 },
    priceInr: { type: Number, min: 0 },
    durationMinutes: { type: Number, min: 15, max: 480 },
    images: { type: [String], required: true, default: [] },
    imageUrl: { type: String, trim: true },
    caption: { type: String, trim: true, maxlength: 400 },
    isAvailable: { type: Boolean, required: true, default: true },
    isPublished: { type: Boolean, required: true, default: false },
    sortOrder: { type: Number, required: true, default: 0 },
  },
  {
    timestamps: true,
    collection: 'nails',
  }
);

nailSchema.index({ kind: 1, isPublished: 1, sortOrder: 1 });

export const NailModel: Model<NailDocument> =
  (models.Nail as Model<NailDocument> | undefined) ?? model<NailDocument>('Nail', nailSchema);

export interface AppointmentDocument {
  customerId: Types.ObjectId;
  serviceId: Types.ObjectId;
  startAt: Date;
  endAt: Date;
  status: AppointmentStatus;
  customerNotes?: string;
  adminNotes?: string;
  proposedStartAt?: Date;
  proposedEndAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export type HydratedAppointmentDocument = HydratedDocument<AppointmentDocument>;

const appointmentSchema = new Schema<AppointmentDocument>(
  {
    customerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    serviceId: { type: Schema.Types.ObjectId, ref: 'Nail', required: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    status: {
      type: String,
      required: true,
      enum: APPOINTMENT_STATUSES,
      default: 'Pending',
    },
    customerNotes: { type: String, trim: true, maxlength: 500 },
    adminNotes: { type: String, trim: true, maxlength: 500 },
    proposedStartAt: { type: Date },
    proposedEndAt: { type: Date },
  },
  {
    timestamps: true,
    collection: 'appointments',
  }
);

appointmentSchema.index({ status: 1, startAt: 1, endAt: 1 });
appointmentSchema.index({ customerId: 1, startAt: -1 });

export const AppointmentModel: Model<AppointmentDocument> =
  (models.Appointment as Model<AppointmentDocument> | undefined) ??
  model<AppointmentDocument>('Appointment', appointmentSchema);
