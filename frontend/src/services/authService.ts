
import {
  api,
  setAccessToken,
  refreshAccessToken,
  revokeCurrentSession,
} from "@/services/api";

import type {
  LoginCredentials,
  RegisterCredentials,
  AuthResponse,
  User,
} from "@/types/auth";

export const authService = {
  async login(
    credentials: LoginCredentials
  ): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      "/login",
      credentials
    );

    setAccessToken(response.data.token);

    return response.data;
  },

  async register(
    credentials: RegisterCredentials
  ): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
      "/register",
      credentials
    );

    setAccessToken(response.data.token);

    return response.data;
  },

  async restoreSession(): Promise<AuthResponse> {
    return refreshAccessToken();
  },

  async getCurrentUser(): Promise<User> {
    const response = await api.get<User>("/me");

    return response.data;
  },

  async logout(): Promise<void> {
    await revokeCurrentSession();
  },
};
