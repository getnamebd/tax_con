import { API_ENDPOINTS, apiRequest } from "@/src/lib/apiConfig";
import { getStoredAccessToken } from "@/src/services/authService";
import type {
  AdminServiceItem,
  CategoryItem,
  SectionType,
  ServiceFormPayload,
  ServiceStatus,
  ServiceType,
} from "@/src/types/service";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "";

export function resolveServiceAssetUrl(url: string): string {
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("data:") ||
    url.startsWith("blob:")
  ) {
    return url;
  }
  const base = API_BASE_URL.replace(/\/api\/v1\/?$/, "");
  return `${base}${url.startsWith("/") ? "" : "/"}${url}`;
}

function requireToken(): string {
  const token = getStoredAccessToken();
  if (!token) throw new Error("Missing access token");
  return token;
}

/* ---------------- CATEGORIES ---------------- */

export async function listCategories(): Promise<CategoryItem[]> {
  const res = await apiRequest<{ success: boolean; data: CategoryItem[] }>(
    API_ENDPOINTS.CATEGORY.LIST,
    { method: "GET" }
  );
  return res.data || [];
}

export async function createCategory(name: string): Promise<CategoryItem> {
  const token = requireToken();
  const res = await apiRequest<{ success: boolean; data: CategoryItem }>(
    API_ENDPOINTS.CATEGORY.LIST,
    {
      method: "POST",
      token,
      body: JSON.stringify({ name }),
    }
  );
  return res.data;
}

export async function updateCategory(
  id: number,
  name: string
): Promise<CategoryItem> {
  const token = requireToken();
  const res = await apiRequest<{ success: boolean; data: CategoryItem }>(
    API_ENDPOINTS.CATEGORY.BY_ID(id),
    {
      method: "PUT",
      token,
      body: JSON.stringify({ name }),
    }
  );
  return res.data;
}

export async function deleteCategory(id: number): Promise<void> {
  const token = requireToken();
  await apiRequest(API_ENDPOINTS.CATEGORY.BY_ID(id), {
    method: "DELETE",
    token,
  });
}

/* ---------------- SERVICES ---------------- */

export interface ServiceFilterParams {
  service_type?: "all" | ServiceType;
  section_type?: "all" | SectionType;
  category_id?: "all" | number;
  status?: "all" | ServiceStatus;
  search?: string;
}

export async function listServices(
  params: ServiceFilterParams = {}
): Promise<AdminServiceItem[]> {
  const query = new URLSearchParams();
  if (params.service_type && params.service_type !== "all") {
    query.set("service_type", params.service_type);
  }
  if (params.section_type && params.section_type !== "all") {
    query.set("section_type", params.section_type);
  }
  if (params.category_id && params.category_id !== "all") {
    query.set("category_id", String(params.category_id));
  }
  if (params.status && params.status !== "all") {
    query.set("status", params.status);
  }
  if (params.search?.trim()) {
    query.set("search", params.search.trim());
  }

  const qs = query.toString();
  const endpoint = qs
    ? `${API_ENDPOINTS.SERVICE.LIST}?${qs}`
    : API_ENDPOINTS.SERVICE.LIST;

  const res = await apiRequest<{ success: boolean; data: AdminServiceItem[] }>(
    endpoint,
    { method: "GET" }
  );
  return res.data || [];
}

async function sendServiceFormData(
  endpoint: string,
  method: "POST" | "PUT",
  payload: ServiceFormPayload
): Promise<AdminServiceItem> {
  const token = requireToken();
  const fd = new FormData();

  fd.append("service_name", payload.serviceName.trim());
  fd.append("price", String(payload.price));
  fd.append(
    "compare_price",
    payload.comparePrice !== null ? String(payload.comparePrice) : ""
  );
  fd.append("currency", payload.currency);
  fd.append("description", payload.description.trim());
  fd.append("whatsapp_number", payload.whatsappNumber.trim());
  fd.append("service_type", payload.serviceType);
  fd.append("section_type", payload.sectionType);
  fd.append("category_id", String(payload.categoryId));
  fd.append("icon", payload.icon);
  fd.append("status", payload.status);

  if (payload.imageFile) {
    fd.append("image", payload.imageFile);
  } else if (payload.imageUrl.trim()) {
    fd.append("image_url", payload.imageUrl.trim());
  }

  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { Authorization: `Bearer ${token}` },
    credentials: "include",
    body: fd,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || "Failed to save service.");
  }
  return data.data;
}

export async function createService(
  payload: ServiceFormPayload
): Promise<AdminServiceItem> {
  return sendServiceFormData(API_ENDPOINTS.SERVICE.LIST, "POST", payload);
}

export async function updateService(
  id: number,
  payload: ServiceFormPayload
): Promise<AdminServiceItem> {
  return sendServiceFormData(API_ENDPOINTS.SERVICE.BY_ID(id), "PUT", payload);
}

export async function deleteService(id: number): Promise<void> {
  const token = requireToken();
  await apiRequest(API_ENDPOINTS.SERVICE.BY_ID(id), {
    method: "DELETE",
    token,
  });
}

export async function getServiceById(
  id: number | string
): Promise<AdminServiceItem> {
  const res = await apiRequest<{ success: boolean; data: AdminServiceItem }>(
    API_ENDPOINTS.SERVICE.BY_ID(id),
    { method: "GET" }
  );
  return res.data;
}