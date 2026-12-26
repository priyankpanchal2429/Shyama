import { model, models, Schema, type HydratedDocument, type Model, type Types } from 'mongoose';
import {
  APPOINTMENT_STATUSES,
  DEFAULT_TIMEZONE,
  type AppointmentStatus,
} from '@shyama/shared';

export interface NailServiceDocument {
  name: string;
  category: string;
  description: string;
  priceInr: number;
  durationMinutes: number;
  images: string[];
  isAvailable: boolean;
  isPublished: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const nailServiceSchema = new Schema<NailServiceDocument>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    priceInr: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, required: true, min: 15, max: 480 },
    images: { type: [String], required: true, default: [] },
    isAvailable: { type: Boolean, required: true, default: true },
    isPublished: { type: Boolean, required: true, default: false },
    sortOrder: { type: Number, required: true, default: 0 },
  },
  {
    timestamps: true,
    collection: 'nail_services',
  }
);

nailServiceSchema.index({ isPublished: 1, isAvailable: 1, sortOrder: 1 });

export const NailServiceModel: Model<NailServiceDocument> =
  (models.NailService as Model<NailServiceDocument> | undefined) ??
  model<NailServiceDocument>('NailService', nailServiceSchema);

export interface NailPortfolioDocument {
  title: string;
  category: string;
  imageUrl: string;
  caption?: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const nailPortfolioSchema = new Schema<NailPortfolioDocument>(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    imageUrl: { type: String, required: true, trim: true },
    caption: { type: String, trim: true, maxlength: 400 },
    sortOrder: { type: Number, required: true, default: 0 },
    isPublished: { type: Boolean, required: true, default: false },
  },
  {
    timestamps: true,
    collection: 'nail_portfolio',
  }
);

nailPortfolioSchema.index({ isPublished: 1, category: 1, sortOrder: 1 });

export const NailPortfolioModel: Model<NailPortfolioDocument> =
  (models.NailPortfolio as Model<NailPortfolioDocument> | undefined) ??
  model<NailPortfolioDocument>('NailPortfolio', nailPortfolioSchema);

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
    serviceId: { type: Schema.Types.ObjectId, ref: 'NailService', required: true },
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

export interface AvailabilityBreakSubdocument {
  startTime: string;
  endTime: string;
}

export interface AvailabilityDaySubdocument {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  breaks: AvailabilityBreakSubdocument[];
}

export interface UnavailableDateSubdocument {
  date: string;
  reason?: string;
}

export interface AvailabilityRuleDocument {
  singletonKey: string;
  timezone: string;
  weeklyHours: AvailabilityDaySubdocument[];
  unavailableDates: UnavailableDateSubdocument[];
  createdAt: Date;
  updatedAt: Date;
}

const availabilityBreakSchema = new Schema<AvailabilityBreakSubdocument>(
  {
    startTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    endTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
  },
  { _id: false }
);

const availabilityDaySchema = new Schema<AvailabilityDaySubdocument>(
  {
    dayOfWeek: { type: Number, required: true, min: 0, max: 6 },
    isOpen: { type: Boolean, required: true, default: true },
    openTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    closeTime: { type: String, required: true, match: /^([01]\d|2[0-3]):[0-5]\d$/ },
    breaks: { type: [availabilityBreakSchema], required: true, default: [] },
  },
  { _id: false }
);

const unavailableDateSchema = new Schema<UnavailableDateSubdocument>(
  {
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
    reason: { type: String, trim: true, maxlength: 200 },
  },
  { _id: false }
);

const availabilityRuleSchema = new Schema<AvailabilityRuleDocument>(
  {
    singletonKey: { type: String, required: true, default: 'default', unique: true },
    timezone: { type: String, required: true, default: DEFAULT_TIMEZONE },
    weeklyHours: { type: [availabilityDaySchema], required: true, default: [] },
    unavailableDates: { type: [unavailableDateSchema], required: true, default: [] },
  },
  {
    timestamps: true,
    collection: 'availability_rules',
  }
);

export const AvailabilityRuleModel: Model<AvailabilityRuleDocument> =
  (models.AvailabilityRule as Model<AvailabilityRuleDocument> | undefined) ??
  model<AvailabilityRuleDocument>('AvailabilityRule', availabilityRuleSchema);
