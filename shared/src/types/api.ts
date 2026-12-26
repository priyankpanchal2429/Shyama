import type {
  AdminPermission,
  AdminRole,
  AppointmentStatus,
  EnquiryStatus,
  EventStatus,
  GalleryCategory,
  InventoryLocationType,
  JewelleryCollection,
  StockMovementType,
} from '../constants/domain';

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'CSRF_REJECTED'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'OTP_INVALID'
  | 'OTP_EXPIRED'
  | 'OTP_MAX_ATTEMPTS'
  | 'ACCOUNT_DISABLED'
  | 'APPOINTMENT_CONFLICT'
  | 'INSUFFICIENT_STOCK'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR';

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: ErrorCode;
    message: string;
    details?: ApiErrorDetail[];
    requestId?: string;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface HealthStatusDto {
  status: 'ok' | 'degraded';
  service: string;
  version: string;
  timestamp: string;
  uptimeSeconds: number;
  database?: 'connected' | 'disconnected' | 'unconfigured';
}

export interface UserDto {
  id: string;
  userId?: string;
  fullName: string;
  phoneNumber: string;
  dateOfBirth: string; // YYYY-MM-DD canonical storage
  isPhoneVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminDto {
  id: string;
  fullName: string;
  userId: string;
  email?: string;
  role: AdminRole;
  permissions: AdminPermission[];
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface CategoryDto {
  id: string;
  name: string;
  slug: string;
  description?: string;
  sortOrder: number;
  isActive: boolean;
}

export type StockAvailabilityStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface ProductVariantDto {
  id: string;
  sku: string;
  label: string;
  attributes: Record<string, string>;
  priceInr: number;
  salePriceInr?: number;
  isActive: boolean;
}

export interface PublicProductVariantDto extends ProductVariantDto {
  inStock: boolean;
  stockStatus: StockAvailabilityStatus;
}

export interface ProductDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  collection: JewelleryCollection;
  categoryId: string;
  images: string[];
  specifications: Record<string, string>;
  variants: ProductVariantDto[];
  isPublished: boolean;
  isArchived: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicProductDto extends Omit<ProductDto, 'variants'> {
  category?: {
    id: string;
    name: string;
    slug: string;
  };
  variants: PublicProductVariantDto[];
}

export interface InventoryDto {
  id: string;
  productId: string;
  variantId: string;
  locationType: InventoryLocationType;
  locationId: string;
  quantity: number;
  lowStockThreshold: number;
  updatedAt: string;
}

export interface StockMovementDto {
  id: string;
  productId: string;
  variantId: string;
  locationType: InventoryLocationType;
  locationId: string;
  previousQuantity: number;
  quantityChanged: number;
  newQuantity: number;
  movementType: StockMovementType;
  reason: string;
  adminId: string;
  createdAt: string;
}

export interface NailServiceDto {
  id: string;
  name: string;
  category: string;
  description: string;
  priceInr: number;
  durationMinutes: number;
  images: string[];
  isAvailable: boolean;
  isPublished: boolean;
}

export interface NailPortfolioItemDto {
  id: string;
  title: string;
  category: string;
  imageUrl: string;
  caption?: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface AppointmentDto {
  id: string;
  customerId: string;
  serviceId: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  customerNotes?: string;
  adminNotes?: string;
  proposedStartAt?: string;
  proposedEndAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AvailableTimeSlotDto {
  startTime: string; // HH:mm (studio timezone)
  endTime: string; // HH:mm (studio timezone)
  startAt: string; // ISO UTC timestamp
  endAt: string; // ISO UTC timestamp
}

export interface CustomerAppointmentDto extends AppointmentDto {
  service?: {
    id: string;
    name: string;
    category: string;
    priceInr: number;
    durationMinutes: number;
  };
}

export interface AvailabilityRuleDto {
  id: string;
  timezone: string;
  weeklyHours: Array<{
    dayOfWeek: number; // 0 (Sunday) - 6 (Saturday)
    isOpen: boolean;
    openTime: string; // HH:mm
    closeTime: string; // HH:mm
    breaks: Array<{ startTime: string; endTime: string }>;
  }>;
  unavailableDates: Array<{
    date: string; // YYYY-MM-DD
    reason?: string;
  }>;
}

export interface PopUpEventDto {
  id: string;
  title: string;
  slug: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  venue: string;
  address: string;
  googleMapsUrl: string;
  images: string[];
  featuredCollections: JewelleryCollection[];
  status: EventStatus;
  isPublished: boolean;
}

export interface EnquiryDto {
  id: string;
  referenceCode: string;
  customerId?: string;
  customerName?: string;
  customerPhone?: string;
  productId: string;
  productName: string;
  sku: string;
  variantLabel: string;
  priceInr: number;
  productUrl: string;
  status: EnquiryStatus;
  internalNotes?: string;
  createdAt: string;
}

export interface WishlistItemDto {
  id: string;
  customerId: string;
  productId: string;
  createdAt: string;
  product?: PublicProductDto;
}

export interface GalleryItemDto {
  id: string;
  title: string;
  category: GalleryCategory;
  imageUrl: string;
  caption?: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface PublicBusinessSettingsDto {
  businessName: string;
  logoUrl: string;
  whatsappNumber: string;
  studioAddress: string;
  contactPhone: string;
  contactEmail?: string;
  timezone: string;
  currency: string;
  allowInternationalPhones: boolean;
  socialLinks: {
    instagram?: string;
    facebook?: string;
    youtube?: string;
  };
}

export interface BusinessSettingsDto extends PublicBusinessSettingsDto {
  allowNegativeInventory: boolean;
  updatedAt: string;
}

export interface AdminDashboardStatsDto {
  totalAppointmentRequests: number;
  pendingAppointments: number;
  confirmedAppointments: number;
  upcomingAppointments: number;
  totalActiveProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  recentEnquiries: EnquiryDto[];
  upcomingEvents: PopUpEventDto[];
}

export interface AdminCustomerDetailDto {
  user: UserDto;
  appointments: CustomerAppointmentDto[];
  enquiries: EnquiryDto[];
}

export interface CloudinaryUploadSignatureDto {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
}

export interface AdminInventoryRowDto extends InventoryDto {
  productName: string;
  productSlug: string;
  sku: string;
  variantLabel: string;
  priceInr: number;
  isLowStock: boolean;
}

export interface AdminStockMovementRowDto extends StockMovementDto {
  productName?: string;
  sku?: string;
  variantLabel?: string;
  adminName?: string;
}

export interface AdminAppointmentRowDto extends AppointmentDto {
  customer?: {
    id: string;
    fullName: string;
    phoneNumber: string;
  };
  service?: {
    id: string;
    name: string;
    category: string;
    priceInr: number;
    durationMinutes: number;
  };
}
