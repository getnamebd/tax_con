import { API_ENDPOINTS, apiRequest } from "@/src/lib/apiConfig";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

export type AdminUser = AuthUser;

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: AuthUser;
    accessToken: string;
  };
}

const ACCESS_TOKEN_KEY = "fs_admin_access_token";
const USER_KEY = "fs_admin_user";

export function getStoredAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function setAuthSession(accessToken: string, user: AuthUser): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  window.localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(USER_KEY);
}


export async function loginAdmin(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await apiRequest<LoginResponse>(
    API_ENDPOINTS.AUTH.ADMIN_LOGIN,
    {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }
  );

  if (response?.success && response.data?.accessToken && response.data?.user) {
    setAuthSession(response.data.accessToken, response.data.user);
  }

  return response;
}

export async function getAdminProfile(token?: string): Promise<AuthUser> {
  const accessToken = token ?? getStoredAccessToken();
  if (!accessToken) {
    throw new Error("Missing access token");
  }

  const response = await apiRequest<{ success: boolean; data: { user: AuthUser } }>(
    API_ENDPOINTS.AUTH.ME,
    {
      method: "GET",
      token: accessToken,
    }
  );

  return response.data.user;
}


export async function getProfile(token?: string): Promise<AuthUser> {
  return getAdminProfile(token);
}

export async function logoutAdmin(): Promise<void> {
  const accessToken = getStoredAccessToken();
  try {
    await apiRequest(API_ENDPOINTS.AUTH.LOGOUT, {
      method: "POST",
      ...(accessToken ? { token: accessToken } : {}),
      body: JSON.stringify({}),
    });
  } finally {
    clearAuthSession();
  }
}

export async function logoutUser(): Promise<void> {
  return logoutAdmin();
}