export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const EXPIRES_IN = Number(process.env.ACCESS_EXPIRES_IN ?? 15);


export const API_ENDPOINTS = {
  AUTH: {
    ADMIN_LOGIN: "/auth/admin/login",
    REFRESH: "/auth/refresh",
    LOGOUT: "/auth/logout",
    ME: "/auth/me",
  },
  CALLBACK: {
    CREATE: "/callbacks",
    LIST: "/callbacks",
    BY_ID: (id: number | string) => `/callbacks/${id}`,
    UPDATE_STATUS: (id: number | string) => `/callbacks/${id}/status`,
  },
  SLIDER: {
    PUBLIC: "/sliders/public",
    LIST: "/sliders",
    BY_ID: (id: number | string) => `/sliders/${id}`,
    UPDATE_STATUS: (id: number | string) => `/sliders/${id}/status`,
  },
  META_DATA: {
    PUBLIC: "/meta-data/public",
    LIST: "/meta-data",
    BY_ID: (id: number | string) => `/meta-data/${id}`,
  },
  CATEGORY: {
    LIST: "/categories",
    BY_ID: (id: number | string) => `/categories/${id}`,
  },
  SERVICE: {
    LIST: "/services",
    BY_ID: (id: number | string) => `/services/${id}`,
  },
} as const;

interface RequestOptions extends RequestInit {
  token?: string | null;
  _retry?: boolean;
}

let refreshPromise: Promise<string | null> | null = null;
let autoRefreshTimer: ReturnType<typeof setInterval> | null = null;

const AUTO_REFRESH_INTERVAL_MS = EXPIRES_IN * 60 * 1000;

export async function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = fetch(`${API_BASE_URL}${API_ENDPOINTS.AUTH.REFRESH}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    })
      .then(async (res) => {
        if (!res.ok) return null;
        const payload = await res.json().catch(() => ({}));
        const newToken = payload?.data?.accessToken as string | undefined;
        if (newToken && typeof window !== "undefined") {
          localStorage.setItem("accessToken", newToken);
          return newToken;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export function startAutoTokenRefresh() {
  if (typeof window === "undefined") return;
  if (autoRefreshTimer) return;

  autoRefreshTimer = setInterval(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      stopAutoTokenRefresh();
      return;
    }
    await refreshAccessToken();
  }, AUTO_REFRESH_INTERVAL_MS);
}

export function stopAutoTokenRefresh() {
  if (autoRefreshTimer) {
    clearInterval(autoRefreshTimer);
    autoRefreshTimer = null;
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { token, headers, _retry, ...rest } = options;

  const url = `${API_BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...rest,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  if (
    response.status === 401 &&
    !_retry &&
    endpoint !== API_ENDPOINTS.AUTH.ADMIN_LOGIN &&
    endpoint !== API_ENDPOINTS.AUTH.REFRESH
  ) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      return apiRequest<T>(endpoint, {
        ...options,
        token: newToken,
        _retry: true,
      });
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data?.message || `Request failed with status ${response.status}`);
  }

  return data as T;
}