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
import {
  getShowcaseEvents,
  SHOWCASE_CATEGORIES,
  SHOWCASE_GALLERY,
  SHOWCASE_NAIL_PORTFOLIO,
  SHOWCASE_NAIL_SERVICES,
  SHOWCASE_PRODUCTS,
  SHOWCASE_SETTINGS,
} from './showcase-data';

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
  if (res?.success && res.data.length > 0) {
    return res.data;
  }
  return SHOWCASE_CATEGORIES;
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
  if (res?.success && res.data.length > 0) {
    return { items: res.data, meta: res.meta ?? DEFAULT_META };
  }

  // Fallback to cohesive studio showcase data when backend is unconfigured or unseeded
  const q = params.search?.trim().toLowerCase() ?? '';
  const filtered = SHOWCASE_PRODUCTS.filter((prod) => {
    const colOk = !params.collection || prod.collection === params.collection;
    const catOk =
      !params.categorySlug ||
      params.categorySlug === 'all' ||
      prod.category?.slug === params.categorySlug;
    const saleOk = !params.saleOnly || prod.variants.some((v) => v.salePriceInr !== undefined);
    const searchOk =
      !q ||
      prod.name.toLowerCase().includes(q) ||
      prod.description.toLowerCase().includes(q) ||
      prod.variants.some((v) => v.sku.toLowerCase().includes(q));
    return colOk && catOk && saleOk && searchOk;
  });

  return {
    items: filtered.slice(0, params.limit ?? 12),
    meta: { page: 1, limit: params.limit ?? 12, total: filtered.length, totalPages: 1 },
  };
}

export async function fetchProductBySlug(slug: string): Promise<PublicProductDto | null> {
  const res = await safeGetJson<ApiResponse<{ product: PublicProductDto }>>(
    `/api/customer/v1/products/${encodeURIComponent(slug)}`
  );
  if (res?.success) return res.data.product;
  return SHOWCASE_PRODUCTS.find((p) => p.slug === slug) ?? null;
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
  if (res?.success && res.data.length > 0) {
    return { items: res.data, meta: res.meta ?? DEFAULT_META };
  }

  const q = params.search?.trim().toLowerCase() ?? '';
  const filtered = SHOWCASE_NAIL_SERVICES.filter((svc) => {
    const catOk = !params.category || svc.category === params.category;
    const searchOk =
      !q ||
      svc.name.toLowerCase().includes(q) ||
      svc.description.toLowerCase().includes(q);
    return catOk && searchOk;
  });
  return {
    items: filtered.slice(0, params.limit ?? 24),
    meta: { page: 1, limit: params.limit ?? 24, total: filtered.length, totalPages: 1 },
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
  if (res?.success && res.data.length > 0) {
    return { items: res.data, meta: res.meta ?? DEFAULT_META };
  }

  const filtered = SHOWCASE_NAIL_PORTFOLIO.filter(
    (item) => !params.category || item.category === params.category
  );
  return {
    items: filtered.slice(0, params.limit ?? 24),
    meta: { page: 1, limit: params.limit ?? 24, total: filtered.length, totalPages: 1 },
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
  if (res?.success && res.data.length > 0) {
    return { items: res.data, meta: res.meta ?? DEFAULT_META };
  }

  const q = params.search?.trim().toLowerCase() ?? '';
  const allEvents = getShowcaseEvents();
  const filtered = allEvents.filter((ev) => {
    const bucketOk =
      !params.bucket ||
      params.bucket === 'all' ||
      (params.bucket === 'upcoming'
        ? ev.status === 'Upcoming' || ev.status === 'Live'
        : ev.status === 'Completed' || ev.status === 'Cancelled');
    const searchOk =
      !q ||
      ev.title.toLowerCase().includes(q) ||
      ev.venue.toLowerCase().includes(q) ||
      ev.address.toLowerCase().includes(q);
    return bucketOk && searchOk;
  });

  return {
    items: filtered.slice(0, params.limit ?? 20),
    meta: { page: 1, limit: params.limit ?? 20, total: filtered.length, totalPages: 1 },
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
  if (res?.success && res.data.length > 0) {
    return { items: res.data, meta: res.meta ?? DEFAULT_META };
  }

  const filtered = SHOWCASE_GALLERY.filter(
    (item) => !params.category || item.category === params.category
  );
  return {
    items: filtered.slice(0, params.limit ?? 24),
    meta: { page: 1, limit: params.limit ?? 24, total: filtered.length, totalPages: 1 },
  };
}

export async function fetchPublicSettings(): Promise<PublicBusinessSettingsDto | null> {
  const res = await safeGetJson<ApiResponse<{ settings: PublicBusinessSettingsDto }>>(
    '/api/customer/v1/settings/public'
  );
  return res?.success ? res.data.settings : SHOWCASE_SETTINGS;
}

export async function fetchCustomerSession(): Promise<UserDto | null> {
  const res = await safeGetJson<ApiResponse<{ user: UserDto }>>('/api/customer/v1/auth/me');
  return res?.success ? res.data.user : null;
}
