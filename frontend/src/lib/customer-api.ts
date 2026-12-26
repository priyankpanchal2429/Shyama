import type {
  ApiErrorResponse,
  ApiResponse,
  AppointmentCreateInput,
  AvailableTimeSlotDto,
  CustomerAppointmentDto,
  EnquiryCreateInput,
  EnquiryDto,
  UserDto,
  WishlistItemDto,
} from '@shyama/shared';
import { getShowcaseSlots } from './showcase-data';

export type ApiCallResult<T> =
  | { ok: true; data: T }
  | { ok: false; code: string; message: string; details?: Array<{ field?: string; message: string }> };

async function requestCustomerApi<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiCallResult<T>> {
  try {
    const res = await fetch(`/api/customer/v1${path}`, {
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
        message: errJson.error?.message ?? 'Request failed. Please try again.',
        details: errJson.error?.details,
      };
    }

    return { ok: true, data: json.data };
  } catch {
    return {
      ok: false,
      code: 'SERVICE_UNAVAILABLE',
      message: 'Unable to reach studio server right now. Check your connection and try again.',
    };
  }
}

export async function loginCustomer(payload: {
  phoneNumber?: string;
  userId?: string;
  password: string;
}) {
  return requestCustomerApi<{ user: UserDto }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function requestCustomerRegisterOtp(payload: {
  userId?: string;
  fullName: string;
  phoneNumber: string;
  dateOfBirth: string;
  password: string;
}) {
  return requestCustomerApi<{ message: string; expiresInSeconds: number; devOtp?: string }>(
    '/auth/register/request-otp',
    {
      method: 'POST',
      body: JSON.stringify(payload),
    }
  );
}

export async function verifyCustomerRegisterOtp(payload: {
  phoneNumber: string;
  code: string;
}) {
  return requestCustomerApi<{ user: UserDto }>('/auth/register/verify-otp', {
    method: 'POST',
    body: JSON.stringify({ ...payload, purpose: 'register' }),
  });
}

export async function requestPasswordResetOtp(phoneNumber: string) {
  return requestCustomerApi<{ message: string; expiresInSeconds: number; devOtp?: string }>(
    '/auth/forgot-password/request-otp',
    {
      method: 'POST',
      body: JSON.stringify({ phoneNumber, purpose: 'password_reset' }),
    }
  );
}

export async function resetPasswordWithOtp(payload: {
  phoneNumber: string;
  code: string;
  newPassword: string;
}) {
  return requestCustomerApi<{ message: string }>('/auth/forgot-password/reset', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function logoutCustomer() {
  return requestCustomerApi<{ loggedOut: true }>('/auth/logout', { method: 'POST' });
}

export async function updateCustomerProfile(payload: {
  userId?: string;
  fullName?: string;
  dateOfBirth?: string;
}) {
  return requestCustomerApi<{ user: UserDto }>('/users/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function changeCustomerPassword(payload: {
  currentPassword: string;
  newPassword: string;
}) {
  return requestCustomerApi<{ message: string }>('/users/me/password', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAvailableSlots(date: string, serviceId: string) {
  if (serviceId.startsWith('demo-')) {
    return { ok: true as const, data: getShowcaseSlots(date) };
  }
  const qs = new URLSearchParams({ date, serviceId }).toString();
  return requestCustomerApi<AvailableTimeSlotDto[]>(`/availability/slots?${qs}`);
}

export async function createAppointmentRequest(payload: AppointmentCreateInput) {
  return requestCustomerApi<{ appointment: CustomerAppointmentDto }>('/appointments', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchMyAppointments() {
  return requestCustomerApi<CustomerAppointmentDto[]>('/appointments/me?limit=50');
}

export async function cancelAppointment(appointmentId: string) {
  return requestCustomerApi<{ appointment: CustomerAppointmentDto }>(
    `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
    { method: 'PATCH' }
  );
}

export async function fetchMyWishlist() {
  return requestCustomerApi<WishlistItemDto[]>('/wishlist');
}

export async function addWishlistItem(productId: string) {
  return requestCustomerApi<{ item: WishlistItemDto }>('/wishlist', {
    method: 'POST',
    body: JSON.stringify({ productId }),
  });
}

export async function removeWishlistItem(productId: string) {
  return requestCustomerApi<{ removed: true }>(`/wishlist/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
}

export async function createWhatsAppEnquiry(payload: EnquiryCreateInput) {
  return requestCustomerApi<{ enquiry: EnquiryDto; whatsappUrl: string }>('/enquiries', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchMyEnquiries() {
  return requestCustomerApi<EnquiryDto[]>('/enquiries/me?limit=50');
}
