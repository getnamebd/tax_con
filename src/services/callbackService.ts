import { API_ENDPOINTS, apiRequest } from "@/src/lib/apiConfig";
import { getStoredAccessToken } from "@/src/services/authService";
import type {
  CallbackItem,
  CallbackPagination,
  CallbackStatus,
} from "@/src/types/callback";

export interface CallbackRequestPayload {
  fullName: string;
  phone: string;
  email?: string;
  service: string;
  preferredTime?: string;
  message?: string;
}

export interface CallbackRequestResponse {
  success: boolean;
  message: string;
  data?: CallbackItem;
}

export interface CallbackListParams {
  status?: "all" | CallbackStatus;
  search?: string;
  page?: number;
  limit?: number;
}

export interface CallbackListResponse {
  success: boolean;
  data: CallbackItem[];
  pagination: CallbackPagination;
}

function requireToken(): string {
  const token = getStoredAccessToken();
  if (!token) {
    throw new Error("Missing access token");
  }
  return token;
}

export async function submitCallbackRequest(
  payload: CallbackRequestPayload
): Promise<CallbackRequestResponse> {
  return apiRequest<CallbackRequestResponse>(API_ENDPOINTS.CALLBACK.CREATE, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function listCallbacks(
  params: CallbackListParams = {}
): Promise<CallbackListResponse> {
  const token = requireToken();
  const query = new URLSearchParams();

  if (params.status && params.status !== "all") {
    query.set("status", params.status);
  }
  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }
  if (params.page) {
    query.set("page", String(params.page));
  }
  if (params.limit) {
    query.set("limit", String(params.limit));
  }

  const qs = query.toString();
  const endpoint = qs ? `${API_ENDPOINTS.CALLBACK.LIST}?${qs}` : API_ENDPOINTS.CALLBACK.LIST;

  return apiRequest<CallbackListResponse>(endpoint, {
    method: "GET",
    token,
  });
}

export async function updateCallbackStatus(
  id: number | string,
  payload: { status: CallbackStatus; adminNote?: string }
): Promise<{ success: boolean; message: string; data: CallbackItem }> {
  const token = requireToken();

  return apiRequest<{ success: boolean; message: string; data: CallbackItem }>(
    API_ENDPOINTS.CALLBACK.UPDATE_STATUS(id),
    {
      method: "PATCH",
      token,
      body: JSON.stringify(payload),
    }
  );
}

export async function deleteCallbackRequest(
  id: number | string
): Promise<{ success: boolean; message: string }> {
  const token = requireToken();

  return apiRequest<{ success: boolean; message: string }>(
    API_ENDPOINTS.CALLBACK.BY_ID(id),
    {
      method: "DELETE",
      token,
    }
  );
}