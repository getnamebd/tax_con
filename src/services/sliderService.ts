import { API_ENDPOINTS, apiRequest } from '@/src/lib/apiConfig';
import { getStoredAccessToken } from '@/src/services/authService';
import type { SliderFormPayload, SliderItem, SliderStatus } from '@/src/types/slider';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '';

function getAssetBaseUrl(): string {
  return API_BASE_URL.replace(/\/api\/v1\/?$/, '');
}

export function resolveSliderImageUrl(imageUrl: string): string {
  if (!imageUrl) return '';
  if (
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://') ||
    imageUrl.startsWith('data:') ||
    imageUrl.startsWith('blob:')
  ) {
    return imageUrl;
  }
  const base = getAssetBaseUrl();
  return `${base}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
}

function requireToken(): string {
  const token = getStoredAccessToken();
  if (!token) throw new Error('Missing access token');
  return token;
}

async function sendFormData(
  endpoint: string,
  method: 'POST' | 'PUT',
  payload: SliderFormPayload
): Promise<{ success: boolean; message: string; data: SliderItem }> {
  const token = requireToken();
  const formData = new FormData();

  formData.append('status', payload.status.toLowerCase());

  if (payload.imageFile) {
    formData.append('image', payload.imageFile);
  } else if (payload.image_url.trim()) {
    formData.append('image_url', payload.image_url.trim());
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
    },
    credentials: 'include',
    body: formData,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || 'Slider request failed.');
  }
  return data;
}

export async function listPublicSliders(): Promise<SliderItem[]> {
  const res = await apiRequest<{ success: boolean; data: SliderItem[] }>(
    API_ENDPOINTS.SLIDER.PUBLIC,
    { method: 'GET' }
  );
  return res.data || [];
}

export async function listAdminSliders(params?: {
  status?: 'all' | 'active' | 'inactive';
}): Promise<SliderItem[]> {
  const token = requireToken();
  const query = new URLSearchParams();

  if (params?.status && params.status !== 'all') {
    query.set('status', params.status);
  }

  const qs = query.toString();
  const endpoint = qs ? `${API_ENDPOINTS.SLIDER.LIST}?${qs}` : API_ENDPOINTS.SLIDER.LIST;

  const res = await apiRequest<{ success: boolean; data: SliderItem[] }>(
    endpoint,
    { method: 'GET', token }
  );
  return res.data || [];
}

export async function createSlider(payload: SliderFormPayload) {
  return sendFormData(API_ENDPOINTS.SLIDER.LIST, 'POST', payload);
}

export async function updateSlider(id: number, payload: SliderFormPayload) {
  return sendFormData(API_ENDPOINTS.SLIDER.BY_ID(id), 'PUT', payload);
}

export async function updateSliderStatus(
  id: number,
  status: SliderStatus
): Promise<{ success: boolean; message: string; data: SliderItem }> {
  const token = requireToken();
  return apiRequest<{ success: boolean; message: string; data: SliderItem }>(
    API_ENDPOINTS.SLIDER.UPDATE_STATUS(id),
    {
      method: 'PATCH',
      token,
      body: JSON.stringify({ status: status.toLowerCase() }),
    }
  );
}

export async function deleteSlider(
  id: number
): Promise<{ success: boolean; message: string }> {
  const token = requireToken();
  return apiRequest<{ success: boolean; message: string }>(
    API_ENDPOINTS.SLIDER.BY_ID(id),
    { method: 'DELETE', token }
  );
}