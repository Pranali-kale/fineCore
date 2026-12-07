
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export type AuthUser = {
  id: string;
  fullName?: string;
  name?: string;
  email: string;
  role?: string;
};

export type AuthResponse = {
  success?: boolean;
  message?: string;
  data?: {
    accessToken?: string;
    token?: string;
    refreshToken?: string;
    user?: AuthUser;
  };
  accessToken?: string;
  token?: string;
  refreshToken?: string;
  user?: AuthUser;
};

type AuthPayload = {
  fullName?: string;
  email: string;
  password: string;
};

type AuthErrorResponse = AuthResponse & {
  errors?: {
    fieldErrors?: Record<string, string[]>;
  };
  error?: string;
};

function getErrorMessage(result: AuthErrorResponse): string {
  const fieldErrors = result?.errors?.fieldErrors;

  if (fieldErrors && typeof fieldErrors === "object") {
    const messages = Object.entries(fieldErrors).flatMap(
      ([field, errors]) =>
        Array.isArray(errors)
          ? errors.map((message) => `${field}: ${message}`)
          : []
    );

    if (messages.length > 0) {
      return messages.join(", ");
    }
  }

  return (
    result?.message ||
    result?.error ||
    "Authentication failed. Please try again."
  );
}

// Save authentication tokens and user.
function saveAuthData(result: AuthResponse): void {
  if (typeof window === "undefined") return;

  const data = result.data ?? result;

  const accessToken = data.accessToken || data.token;
  const refreshToken = data.refreshToken;

  if (accessToken) {
    localStorage.setItem("fincore_access_token", accessToken);
  }

  if (refreshToken) {
    localStorage.setItem("fincore_refresh_token", refreshToken);
  }

  if (data.user) {
    localStorage.setItem(
      "fincore_user",
      JSON.stringify(data.user)
    );
  }
}

// Register and login.
export async function authRequest(
  endpoint: "login" | "register",
  payload: AuthPayload
): Promise<AuthResponse> {
  const requestBody =
    endpoint === "register"
      ? {
          fullName: payload.fullName?.trim(),
          email: payload.email.trim().toLowerCase(),
          password: payload.password,
        }
      : {
          email: payload.email.trim().toLowerCase(),
          password: payload.password,
        };

  const response = await fetch(`${API_URL}/api/auth/${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
    cache: "no-store",
  });

  let result: AuthErrorResponse;

  try {
    result = await response.json();
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok || result.success === false) {
    throw new Error(getErrorMessage(result));
  }

  saveAuthData(result);

  return result;
}

// Read stored user.
export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;

  const storedUser = localStorage.getItem("fincore_user");

  if (!storedUser) return null;

  try {
    return JSON.parse(storedUser) as AuthUser;
  } catch {
    localStorage.removeItem("fincore_user");
    return null;
  }
}

// Read access token.
export function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("fincore_access_token");
}

// Read refresh token.
export function getStoredRefreshToken(): string | null {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("fincore_refresh_token");
}

// Prevent multiple simultaneous refresh requests.
let refreshPromise: Promise<string | null> | null = null;

// Refresh access token using refresh token.
export async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === "undefined") return null;

  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const refreshToken = getStoredRefreshToken();

    if (!refreshToken) {
      return null;
    }

    try {
      const response = await fetch(`${API_URL}/api/auth/refresh`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      });

      if (!response.ok) {
        clearAuthData();
        return null;
      }

      const result: AuthResponse = await response.json();

      if (result.success === false) {
        clearAuthData();
        return null;
      }

      const data = result.data ?? result;

      const newAccessToken = data.accessToken || data.token;
      const newRefreshToken = data.refreshToken;

      if (!newAccessToken) {
        clearAuthData();
        return null;
      }

      localStorage.setItem(
        "fincore_access_token",
        newAccessToken
      );

      // Store rotated refresh token when backend returns one.
      if (newRefreshToken) {
        localStorage.setItem(
          "fincore_refresh_token",
          newRefreshToken
        );
      }

      return newAccessToken;
    } catch (error) {
      console.error("Token refresh failed:", error);
      return null;
    }
  })();

  try {
    return await refreshPromise;
  } finally {
    refreshPromise = null;
  }
}

// Central API request handler.
// Automatically refreshes token and retries once after 401.
export async function apiFetch(
  path: string,
  options: RequestInit = {}
): Promise<Response> {
  const makeRequest = (token: string | null) => {
    const headers = new Headers(options.headers);

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    return fetch(
      path.startsWith("http") ? path : `${API_URL}${path}`,
      {
        ...options,
        headers,
        cache: options.cache ?? "no-store",
      }
    );
  };

  const accessToken = getStoredToken();

  let response = await makeRequest(accessToken);

  // Do not retry indefinitely.
  if (response.status !== 401) {
    return response;
  }

  const newAccessToken = await refreshAccessToken();

  if (!newAccessToken) {
    return response;
  }

  // Retry original request with the new access token.
  response = await makeRequest(newAccessToken);

  return response;
}

// Clear all local authentication data.
export function clearAuthData(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem("fincore_access_token");
  localStorage.removeItem("fincore_refresh_token");
  localStorage.removeItem("fincore_user");
}
