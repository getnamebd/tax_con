import { API_ENDPOINTS, apiRequest } from "@/src/lib/apiConfig";
import { getStoredAccessToken } from "@/src/services/authService";
import type { MetaDataItem } from "@/src/types/metaData";

function requireToken(): string {
  const token = getStoredAccessToken();
  if (!token) throw new Error("Missing access token");
  return token;
}

export async function listPublicMetaData(): Promise<MetaDataItem[]> {
  const res = await apiRequest<{ success: boolean; data: MetaDataItem[] }>(
    API_ENDPOINTS.META_DATA.PUBLIC,
    { method: "GET" }
  );
  return res.data || [];
}

export async function listAdminMetaData(): Promise<MetaDataItem[]> {
  const token = requireToken();
  const res = await apiRequest<{ success: boolean; data: MetaDataItem[] }>(
    API_ENDPOINTS.META_DATA.LIST,
    { method: "GET", token }
  );
  return res.data || [];
}

export async function updateMetaData(
  id: number,
  meta_txt: string
): Promise<{ success: boolean; message: string; data: MetaDataItem }> {
  const token = requireToken();
  return apiRequest<{ success: boolean; message: string; data: MetaDataItem }>(
    API_ENDPOINTS.META_DATA.BY_ID(id),
    {
      method: "PUT",
      token,
      body: JSON.stringify({ meta_txt }),
    }
  );
}