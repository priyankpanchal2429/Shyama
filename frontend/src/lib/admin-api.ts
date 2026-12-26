import type {
  AdminAppointmentActionInput,
  AdminAppointmentRowDto,
  AdminAvailabilityUpdateInput,
  AdminBusinessSettingsUpdateInput,
  AdminCategoryCreateInput,
  AdminCategoryUpdateInput,
  AdminCreateInput,
  AdminCustomerDetailDto,
  AdminDashboardStatsDto,
  AdminDto,
  AdminEnquiryUpdateInput,
  AdminEventCreateInput,
  AdminEventUpdateInput,
  AdminGalleryCreateInput,
  AdminGalleryUpdateInput,
  AdminInventoryAdjustInput,
  AdminInventoryAllocateInput,
  AdminInventoryRowDto,
  AdminNailPortfolioCreateInput,
  AdminNailPortfolioUpdateInput,
  AdminNailServiceCreateInput,
  AdminNailServiceUpdateInput,
  AdminProductCreateInput,
  AdminProductUpdateInput,
  AdminStockMovementRowDto,
  AdminUpdateInput,
  ApiErrorResponse,
  ApiResponse,
  AppointmentStatus,
  AvailabilityRuleDto,
  BusinessSettingsDto,
  CategoryDto,
  CloudinaryUploadSignatureDto,
  EnquiryDto,
  EnquiryStatus,
  GalleryItemDto,
  InventoryLocationType,
  NailPortfolioItemDto,
  NailServiceDto,
  PaginationMeta,
  PopUpEventDto,
  ProductDto,
  UserDto,
} from '@shyama/shared';
import type { ApiCallResult } from './customer-api';

async function requestAdminApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiCallResult<T> & { meta?: PaginationMeta }> {
  try {
    const res = await fetch(`/api/admin/v1${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers ?? {}),
      },
    });

    const json = (await res.json()) as ApiResponse<T> | ApiErrorResponse;
    if (!res.ok || !json.success) {
      const errJson = json as ApiErrorResponse;
      return {
        ok: false,
        code: errJson.error?.code ?? 'INTERNAL_ERROR',
        message: errJson.error?.message ?? 'Admin request failed',
        details: errJson.error?.details,
      };
    }

    return { ok: true, data: json.data, meta: json.meta };
  } catch {
    return {
      ok: false,
      code: 'SERVICE_UNAVAILABLE',
      message: 'Unable to reach admin API service right now.',
    };
  }
}

export async function loginAdmin(payload: { userId: string; password: string }) {
  return requestAdminApi<{ admin: AdminDto }>('/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logoutAdmin() {
  return requestAdminApi<{ loggedOut: true }>('/admin/auth/logout', { method: 'POST' });
}

export async function fetchAdminMe() {
  return requestAdminApi<{ admin: AdminDto }>('/admin/auth/me');
}

export async function fetchAdminDashboard() {
  return requestAdminApi<{ stats: AdminDashboardStatsDto }>('/admin/dashboard');
}

export async function fetchAdminCategories() {
  return requestAdminApi<CategoryDto[]>('/admin/categories');
}

export async function createAdminCategory(payload: AdminCategoryCreateInput) {
  return requestAdminApi<{ category: CategoryDto }>('/admin/categories', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminCategory(id: string, payload: AdminCategoryUpdateInput) {
  return requestAdminApi<{ category: CategoryDto }>(`/admin/categories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminCategory(id: string) {
  return requestAdminApi<{ deleted: true }>(`/admin/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminProducts(params: {
  page?: number;
  limit?: number;
  search?: string;
  includeArchived?: boolean;
} = {}) {
  const sp = new URLSearchParams();
  if (params.page) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.includeArchived) sp.set('includeArchived', 'true');
  const qs = sp.toString();
  return requestAdminApi<ProductDto[]>(`/admin/products${qs ? `?${qs}` : ''}`);
}

export async function createAdminProduct(payload: AdminProductCreateInput) {
  return requestAdminApi<{ product: ProductDto }>('/admin/products', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminProduct(id: string, payload: AdminProductUpdateInput) {
  return requestAdminApi<{ product: ProductDto }>(`/admin/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function archiveAdminProduct(id: string) {
  return requestAdminApi<{ product: ProductDto }>(
    `/admin/products/${encodeURIComponent(id)}/archive`,
    { method: 'PATCH' }
  );
}

export async function restoreAdminProduct(id: string) {
  return requestAdminApi<{ product: ProductDto }>(
    `/admin/products/${encodeURIComponent(id)}/restore`,
    { method: 'PATCH' }
  );
}

export async function fetchAdminNailServices() {
  return requestAdminApi<NailServiceDto[]>('/admin/nail-services');
}

export async function createAdminNailService(payload: AdminNailServiceCreateInput) {
  return requestAdminApi<{ service: NailServiceDto }>('/admin/nail-services', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminNailService(id: string, payload: AdminNailServiceUpdateInput) {
  return requestAdminApi<{ service: NailServiceDto }>(
    `/admin/nail-services/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(payload) }
  );
}

export async function deleteAdminNailService(id: string) {
  return requestAdminApi<{ deleted: true }>(`/admin/nail-services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminNailPortfolio() {
  return requestAdminApi<NailPortfolioItemDto[]>('/admin/nail-portfolio');
}

export async function createAdminNailPortfolio(payload: AdminNailPortfolioCreateInput) {
  return requestAdminApi<{ item: NailPortfolioItemDto }>('/admin/nail-portfolio', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminNailPortfolio(id: string, payload: AdminNailPortfolioUpdateInput) {
  return requestAdminApi<{ item: NailPortfolioItemDto }>(
    `/admin/nail-portfolio/${encodeURIComponent(id)}`,
    { method: 'PATCH', body: JSON.stringify(payload) }
  );
}

export async function deleteAdminNailPortfolio(id: string) {
  return requestAdminApi<{ deleted: true }>(`/admin/nail-portfolio/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminCustomers(params: {
  page?: number;
  limit?: number;
  search?: string;
} = {}) {
  const sp = new URLSearchParams();
  if (params.page) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));
  if (params.search?.trim()) sp.set('search', params.search.trim());
  const qs = sp.toString();
  return requestAdminApi<UserDto[]>(`/admin/customers${qs ? `?${qs}` : ''}`);
}

export async function fetchAdminCustomerDetail(id: string) {
  return requestAdminApi<AdminCustomerDetailDto>(`/admin/customers/${encodeURIComponent(id)}`);
}

export async function setAdminCustomerStatus(id: string, isActive: boolean) {
  return requestAdminApi<{ user: UserDto }>(
    `/admin/customers/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: JSON.stringify({ isActive }) }
  );
}

export async function fetchAdminUsers(params: { page?: number; limit?: number; search?: string } = {}) {
  const sp = new URLSearchParams();
  if (params.page) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));
  if (params.search?.trim()) sp.set('search', params.search.trim());
  const qs = sp.toString();
  return requestAdminApi<AdminDto[]>(`/admin/users${qs ? `?${qs}` : ''}`);
}

export async function createAdminUser(payload: AdminCreateInput) {
  return requestAdminApi<{ admin: AdminDto }>('/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminUser(id: string, payload: AdminUpdateInput) {
  return requestAdminApi<{ admin: AdminDto }>(`/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function uploadImageWithCloudinarySignature(
  file: File,
  folder: 'products' | 'nail-services' | 'nail-portfolio' | 'events' | 'gallery' | 'brand'
): Promise<ApiCallResult<{ url: string }>> {
  const sigRes = await requestAdminApi<{ upload: CloudinaryUploadSignatureDto }>(
    '/admin/media/signature',
    {
      method: 'POST',
      body: JSON.stringify({ folder }),
    }
  );
  if (!sigRes.ok) {
    return sigRes;
  }

  const { cloudName, apiKey, timestamp, signature, folder: signedFolder } = sigRes.data.upload;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('api_key', apiKey);
  formData.append('timestamp', String(timestamp));
  formData.append('signature', signature);
  formData.append('folder', signedFolder);

  try {
    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: 'POST', body: formData }
    );
    const data = (await uploadRes.json()) as { secure_url?: string; error?: { message?: string } };
    if (!uploadRes.ok || !data.secure_url) {
      return {
        ok: false,
        code: 'SERVICE_UNAVAILABLE',
        message: data.error?.message ?? 'Cloudinary upload failed',
      };
    }
    return { ok: true, data: { url: data.secure_url } };
  } catch {
    return {
      ok: false,
      code: 'SERVICE_UNAVAILABLE',
      message: 'Failed to reach Cloudinary upload service',
    };
  }
}

export async function fetchAdminInventory(params: {
  lowStockOnly?: boolean;
  locationType?: InventoryLocationType;
} = {}) {
  const sp = new URLSearchParams();
  if (params.lowStockOnly) sp.set('lowStockOnly', 'true');
  if (params.locationType) sp.set('locationType', params.locationType);
  const qs = sp.toString();
  return requestAdminApi<AdminInventoryRowDto[]>(`/admin/inventory${qs ? `?${qs}` : ''}`);
}

export async function adjustAdminInventory(payload: AdminInventoryAdjustInput) {
  return requestAdminApi<{ inventory: AdminInventoryRowDto }>('/admin/inventory/adjust', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function allocateAdminInventory(payload: AdminInventoryAllocateInput) {
  return requestAdminApi<{ studioQuantity: number; eventQuantity: number }>(
    '/admin/inventory/allocate',
    { method: 'POST', body: JSON.stringify(payload) }
  );
}

export async function fetchAdminStockMovements(params: { page?: number; limit?: number } = {}) {
  const sp = new URLSearchParams();
  if (params.page) sp.set('page', String(params.page));
  if (params.limit) sp.set('limit', String(params.limit));
  const qs = sp.toString();
  return requestAdminApi<AdminStockMovementRowDto[]>(
    `/admin/stock-movements${qs ? `?${qs}` : ''}`
  );
}

export async function fetchAdminAppointments(params: {
  status?: AppointmentStatus;
  date?: string;
  limit?: number;
} = {}) {
  const sp = new URLSearchParams();
  if (params.status) sp.set('status', params.status);
  if (params.date) sp.set('date', params.date);
  if (params.limit) sp.set('limit', String(params.limit));
  const qs = sp.toString();
  return requestAdminApi<AdminAppointmentRowDto[]>(`/admin/appointments${qs ? `?${qs}` : ''}`);
}

export async function updateAdminAppointmentStatus(
  id: string,
  payload: AdminAppointmentActionInput
) {
  return requestAdminApi<{ appointment: AdminAppointmentRowDto }>(
    `/admin/appointments/${encodeURIComponent(id)}/status`,
    { method: 'PATCH', body: JSON.stringify(payload) }
  );
}

export async function fetchAdminAvailabilityRules() {
  return requestAdminApi<{ availability: AvailabilityRuleDto }>('/admin/appointments/availability');
}

export async function updateAdminAvailabilityRules(payload: AdminAvailabilityUpdateInput) {
  return requestAdminApi<{ availability: AvailabilityRuleDto }>(
    '/admin/appointments/availability',
    { method: 'PUT', body: JSON.stringify(payload) }
  );
}

export async function fetchAdminEvents() {
  return requestAdminApi<PopUpEventDto[]>('/admin/events');
}

export async function createAdminEvent(payload: AdminEventCreateInput) {
  return requestAdminApi<{ event: PopUpEventDto }>('/admin/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminEvent(id: string, payload: AdminEventUpdateInput) {
  return requestAdminApi<{ event: PopUpEventDto }>(`/admin/events/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminEnquiries(params: {
  status?: EnquiryStatus;
  search?: string;
  limit?: number;
} = {}) {
  const sp = new URLSearchParams();
  if (params.status) sp.set('status', params.status);
  if (params.search?.trim()) sp.set('search', params.search.trim());
  if (params.limit) sp.set('limit', String(params.limit));
  const qs = sp.toString();
  return requestAdminApi<EnquiryDto[]>(`/admin/enquiries${qs ? `?${qs}` : ''}`);
}

export async function updateAdminEnquiry(id: string, payload: AdminEnquiryUpdateInput) {
  return requestAdminApi<{ enquiry: EnquiryDto }>(`/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAdminGallery() {
  return requestAdminApi<GalleryItemDto[]>('/admin/gallery');
}

export async function createAdminGalleryItem(payload: AdminGalleryCreateInput) {
  return requestAdminApi<{ item: GalleryItemDto }>('/admin/gallery', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateAdminGalleryItem(id: string, payload: AdminGalleryUpdateInput) {
  return requestAdminApi<{ item: GalleryItemDto }>(`/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteAdminGalleryItem(id: string) {
  return requestAdminApi<{ deleted: true }>(`/admin/gallery/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminBusinessSettings() {
  return requestAdminApi<{ settings: BusinessSettingsDto }>('/admin/settings');
}

export async function updateAdminBusinessSettings(payload: AdminBusinessSettingsUpdateInput) {
  return requestAdminApi<{ settings: BusinessSettingsDto }>('/admin/settings', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}
