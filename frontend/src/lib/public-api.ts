import type {
  ApiResponse,
  CategoryDto,
  GalleryCategory,
  GalleryItemDto,
  NailPortfolioItemDto,
  NailServiceDto,
  PaginationMeta,
  PopUpEventDto,
  PublicBusinessSettingsDto,
  PublicProductDto,
  UserDto,
} from '@shyama/shared';
import type { JewelleryCollection } from '@shyama/shared';

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 1,
};

async function safeGetJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function buildQuery(params: Record<string, string | number | boolean | undefined>): string {
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      sp.set(key, String(value));
    }
  }
  const str = sp.toString();
  return str ? `?${str}` : '';
}

/**
 * Converts a YYYY-MM-DD date + HH:mm time in IST (+05:30) into a canonical ISO timestamp.
 */
export function toIstIsoTimestamp(dateStr: string, timeStr: string): string {
  return `${dateStr}T${timeStr}:00+05:30`;
}

export async function fetchCategories(): Promise<CategoryDto[]> {
  const res = await safeGetJson<ApiResponse<CategoryDto[]>>('/api/customer/v1/categories');
  return res?.success ? res.data : [];
}

export async function fetchProducts(params: {
  page?: number;
  limit?: number;
  collection?: JewelleryCollection;
  categorySlug?: string;
  saleOnly?: boolean;
  search?: string;
} = {}): Promise<{ items: PublicProductDto[]; meta: PaginationMeta }> {
  const qs = buildQuery({
    page: params.page ?? 1,
    limit: params.limit ?? 12,
    collection: params.collection,
    categorySlug: params.categorySlug,
    saleOnly: params.saleOnly ? 'true' : undefined,
    search: params.search?.trim() || undefined,
  });
  const res = await safeGetJson<ApiResponse<PublicProductDto[]>>(
    `/api/customer/v1/products${qs}`
  );
  return {
    items: res?.success ? res.data : [],
    meta: res?.meta ?? DEFAULT_META,
  };
}

export async function fetchProductBySlug(slug: string): Promise<PublicProductDto | null> {
  const res = await safeGetJson<ApiResponse<{ product: PublicProductDto }>>(
    `/api/customer/v1/products/${encodeURIComponent(slug)}`
  );
  return res?.success ? res.data.product : null;
}

export async function fetchNailServices(params: {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
} = {}): Promise<{ items: NailServiceDto[]; meta: PaginationMeta }> {
  const qs = buildQuery({
    page: params.page ?? 1,
    limit: params.limit ?? 24,
    category: params.category,
    search: params.search?.trim() || undefined,
  });
  const res = await safeGetJson<ApiResponse<NailServiceDto[]>>(
    `/api/customer/v1/nail-services${qs}`
  );
  return {
    items: res?.success ? res.data : [],
    meta: res?.meta ?? DEFAULT_META,
  };
}

export async function fetchNailPortfolio(params: {
  page?: number;
  limit?: number;
  category?: string;
} = {}): Promise<{ items: NailPortfolioItemDto[]; meta: PaginationMeta }> {
  const qs = buildQuery({
    page: params.page ?? 1,
    limit: params.limit ?? 24,
    category: params.category,
  });
  const res = await safeGetJson<ApiResponse<NailPortfolioItemDto[]>>(
    `/api/customer/v1/nail-portfolio${qs}`
  );
  return {
    items: res?.success ? res.data : [],
    meta: res?.meta ?? DEFAULT_META,
  };
}

export async function fetchPopUpEvents(params: {
  bucket?: 'all' | 'upcoming' | 'past';
  search?: string;
  limit?: number;
} = {}): Promise<{ items: PopUpEventDto[]; meta: PaginationMeta }> {
  const qs = buildQuery({
    bucket: params.bucket ?? 'all',
    search: params.search?.trim() || undefined,
    limit: params.limit ?? 20,
  });
  const res = await safeGetJson<ApiResponse<PopUpEventDto[]>>(`/api/customer/v1/events${qs}`);
  return {
    items: res?.success ? res.data : [],
    meta: res?.meta ?? DEFAULT_META,
  };
}

export async function fetchGalleryItems(params: {
  category?: GalleryCategory;
  limit?: number;
} = {}): Promise<{ items: GalleryItemDto[]; meta: PaginationMeta }> {
  const qs = buildQuery({
    category: params.category,
    limit: params.limit ?? 24,
  });
  const res = await safeGetJson<ApiResponse<GalleryItemDto[]>>(`/api/customer/v1/gallery${qs}`);
  return {
    items: res?.success ? res.data : [],
    meta: res?.meta ?? DEFAULT_META,
  };
}

export async function fetchPublicSettings(): Promise<PublicBusinessSettingsDto | null> {
  const res = await safeGetJson<ApiResponse<{ settings: PublicBusinessSettingsDto }>>(
    '/api/customer/v1/settings/public'
  );
  return res?.success ? res.data.settings : null;
}

export async function fetchCustomerSession(): Promise<UserDto | null> {
  const res = await safeGetJson<ApiResponse<{ user: UserDto }>>('/api/customer/v1/auth/me');
  return res?.success ? res.data.user : null;
}
