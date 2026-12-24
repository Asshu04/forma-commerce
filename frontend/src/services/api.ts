
import axios, {
  type InternalAxiosRequestConfig,
} from "axios";

import type { AuthResponse } from "@/types/auth";

let accessToken: string | null = null;

let refreshPromise: Promise<AuthResponse> | null = null;

let sessionExpiredHandler: (() => void) | null = null;

interface RetryConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function setSessionExpiredHandler(
  handler: () => void
) {
  sessionExpiredHandler = handler;
}

const authClient = axios.create({
  baseURL: "/api",
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export const api = axios.create({
  baseURL: "/api",
  timeout: 15000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function refreshAccessToken(): Promise<AuthResponse> {
  if (!refreshPromise) {
    refreshPromise = authClient
      .post<AuthResponse>("/refresh")
      .then((response) => {
        setAccessToken(response.data.token);
        return response.data;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
}

export async function revokeCurrentSession() {
  if (refreshPromise) {
    try {
      await refreshPromise;
    } catch {
      // Continue with logout.
    }
  }

  await authClient.post("/logout");
  setAccessToken(null);
}

api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization =
      `Bearer ${accessToken}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest =
      error.config as RetryConfig | undefined;

    const status = error.response?.status;

    const authEndpoints = [
      "/login",
      "/register",
      "/refresh",
      "/logout",
    ];

    const isAuthRequest = authEndpoints.some(
      (endpoint) => originalRequest?.url === endpoint
    );

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRequest
    ) {
      originalRequest._retry = true;

      try {
        const session = await refreshAccessToken();

        originalRequest.headers.Authorization =
          `Bearer ${session.token}`;

        return api(originalRequest);
      } catch (refreshError) {
        if (
          axios.isAxiosError(refreshError) &&
          refreshError.response?.status === 401
        ) {
          setAccessToken(null);
          sessionExpiredHandler?.();
        }

        return Promise.reject(
          new Error("Unable to renew your session.")
        );
      }
    }

    const detail = error.response?.data?.detail;

    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail
              .map((item) => item.msg)
              .join(", ")
          : error.response
            ? `Request failed (${status})`
            : "Unable to connect to the server.";

    return Promise.reject(new Error(message));
  }
);
