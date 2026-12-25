import { z } from 'zod';
import { objectIdSchema } from './common';

export const appointmentCreateSchema = z.object({
  serviceId: objectIdSchema,
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  slotStartTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be HH:mm'),
  customerNotes: z.string().trim().max(500).optional(),
});

export const enquiryCreateSchema = z.object({
  productId: objectIdSchema,
  variantId: z.string().trim().min(1, 'Variant is required').max(64),
  productUrl: z.string().trim().url('Product URL must be valid').max(500),
});

export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;
export type EnquiryCreateInput = z.infer<typeof enquiryCreateSchema>;
