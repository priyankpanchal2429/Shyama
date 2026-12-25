/**
 * Domain enumerations, role definitions, and system-wide defaults.
 */

export const API_V1_PREFIX = '/api/v1' as const;

export const DEFAULT_CURRENCY = 'INR' as const;
export const DEFAULT_COUNTRY_CODE = '+91' as const;
export const DEFAULT_TIMEZONE = 'Asia/Kolkata' as const;

export const APPOINTMENT_STATUSES = [
  'Pending',
  'Confirmed',
  'Reschedule Requested',
  'Cancelled',
  'Completed',
  'Rejected',
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const EVENT_STATUSES = [
  'Upcoming',
  'Live',
  'Completed',
  'Cancelled',
] as const;
export type EventStatus = (typeof EVENT_STATUSES)[number];

export const ENQUIRY_STATUSES = [
  'New',
  'Contacted',
  'Interested',
  'Converted',
  'Closed',
] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export const JEWELLERY_COLLECTIONS = [
  'Anti-Tarnish Jewellery',
  '18K Gold-Plated Jewellery',
] as const;
export type JewelleryCollection = (typeof JEWELLERY_COLLECTIONS)[number];

export const GALLERY_CATEGORIES = [
  'Nail Art',
  'Jewellery',
  'Studio',
  'Pop-up Events',
] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number];

export const STOCK_MOVEMENT_TYPES = [
  'stock_in',
  'stock_out',
  'manual_adjustment',
  'damaged',
  'return',
  'allocation_out',
  'allocation_in',
] as const;
export type StockMovementType = (typeof STOCK_MOVEMENT_TYPES)[number];

export const INVENTORY_LOCATION_TYPES = ['studio', 'event'] as const;
export type InventoryLocationType = (typeof INVENTORY_LOCATION_TYPES)[number];

export const ADMIN_ROLES = ['Owner', 'Administrator', 'Staff'] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_PERMISSIONS = [
  'dashboard:view',
  'appointments:read',
  'appointments:manage',
  'products:read',
  'products:manage',
  'categories:manage',
  'inventory:read',
  'inventory:adjust',
  'inventory:allow_negative',
  'services:read',
  'services:manage',
  'portfolio:manage',
  'events:read',
  'events:manage',
  'customers:read',
  'customers:manage',
  'enquiries:read',
  'enquiries:manage',
  'gallery:manage',
  'settings:read',
  'settings:manage',
  'admins:read',
  'admins:manage',
] as const;
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export const DEFAULT_ROLE_PERMISSIONS: Record<AdminRole, readonly AdminPermission[]> = {
  Owner: ADMIN_PERMISSIONS,
  Administrator: [
    'dashboard:view',
    'appointments:read',
    'appointments:manage',
    'products:read',
    'products:manage',
    'categories:manage',
    'inventory:read',
    'inventory:adjust',
    'services:read',
    'services:manage',
    'portfolio:manage',
    'events:read',
    'events:manage',
    'customers:read',
    'customers:manage',
    'enquiries:read',
    'enquiries:manage',
    'gallery:manage',
    'settings:read',
  ],
  Staff: [
    'dashboard:view',
    'appointments:read',
    'appointments:manage',
    'products:read',
    'inventory:read',
    'services:read',
    'events:read',
    'customers:read',
    'enquiries:read',
    'enquiries:manage',
  ],
};

export const OTP_PURPOSES = ['register', 'password_reset'] as const;
export type OtpPurpose = (typeof OTP_PURPOSES)[number];
